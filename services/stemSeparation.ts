import axios from 'axios';
import { v2 as cloudinary } from 'cloudinary';
import { Stem, StemLabel } from '@/types';

// Configure Cloudinary
if (process.env.CLOUDINARY_URL) {
  const cloudinaryUrl = new URL(process.env.CLOUDINARY_URL);
  cloudinary.config({
    cloud_name: cloudinaryUrl.hostname,
    api_key: cloudinaryUrl.username,
    api_secret: cloudinaryUrl.password,
  });
}

const SPLEETER_API_URL = process.env.SPLEETER_API_URL;

export class StemSeparationService {
  /**
   * Separate audio file into stems using Spleeter
   */
  async separateStems(audioBuffer: Buffer, filename: string): Promise<Stem[]> {
    if (!SPLEETER_API_URL) {
      throw new Error('SPLEETER_API_URL is not configured');
    }

    try {
      // Send audio to Spleeter API
      const formData = new FormData();
      const blob = new Blob([audioBuffer], { type: 'audio/mpeg' });
      formData.append('audio', blob, filename);
      formData.append('stems', '4'); // 4-stem separation

      const response = await axios.post(`${SPLEETER_API_URL}/separate`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 120000, // 2 minutes
      });

      const { stems: stemData, jobId } = response.data;

      // If processing is async, poll for completion
      if (jobId) {
        return await this.pollForCompletion(jobId);
      }

      // Process stems and upload to Cloudinary
      const stems = await this.processStems(stemData, filename);
      return stems;
    } catch (error: any) {
      console.error('Stem separation failed:', error.message);
      throw new Error('Failed to separate audio stems. Please try again later.');
    }
  }

  /**
   * Poll Spleeter API for job completion
   */
  private async pollForCompletion(jobId: string): Promise<Stem[]> {
    const maxAttempts = 30; // 30 attempts * 4 seconds = 2 minutes max
    let attempts = 0;

    while (attempts < maxAttempts) {
      try {
        const response = await axios.get(`${SPLEETER_API_URL}/status/${jobId}`);
        const { status, stems } = response.data;

        if (status === 'complete') {
          return await this.processStems(stems, jobId);
        } else if (status === 'failed') {
          throw new Error('Stem separation failed');
        }

        // Wait 4 seconds before next poll
        await new Promise(resolve => setTimeout(resolve, 4000));
        attempts++;
      } catch (error) {
        console.error('Polling error:', error);
        throw error;
      }
    }

    throw new Error('Stem separation timed out');
  }

  /**
   * Process stems: upload to Cloudinary and generate annotations
   */
  private async processStems(stemData: any, baseFilename: string): Promise<Stem[]> {
    const stemLabels: StemLabel[] = ['drums', 'bass', 'melody', 'vocals'];
    const stems: Stem[] = [];

    for (const label of stemLabels) {
      const stemAudioData = stemData[label];
      
      if (!stemAudioData) continue;

      try {
        // Upload to Cloudinary
        const uploadResult = await this.uploadToCloudinary(
          stemAudioData,
          `${baseFilename}_${label}`
        );

        // Generate educational annotation
        const annotation = this.generateAnnotation(label, stemAudioData);

        stems.push({
          label,
          url: uploadResult.secure_url,
          annotation,
          duration: uploadResult.duration || 0,
        });
      } catch (error) {
        console.error(`Failed to process ${label} stem:`, error);
      }
    }

    return stems;
  }

  /**
   * Upload audio stem to Cloudinary
   */
  private async uploadToCloudinary(audioData: string | Buffer, filename: string) {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          resource_type: 'video', // Cloudinary treats audio as video
          folder: 'ai-edm-hacker/stems',
          public_id: filename,
          overwrite: true,
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );

      // Handle different data types
      if (typeof audioData === 'string') {
        // Base64 string
        const buffer = Buffer.from(audioData, 'base64');
        uploadStream.end(buffer);
      } else {
        // Buffer
        uploadStream.end(audioData);
      }
    });
  }

  /**
   * Generate educational annotation for stem
   */
  private generateAnnotation(label: StemLabel, audioData: any): string {
    const annotations = {
      drums: [
        "Four-on-the-floor kick pattern typical of house music",
        "Syncopated hi-hats with offbeat emphasis",
        "Layered percussion with snare and clap elements",
        "Tight, punchy drum programming with sidechain compression",
      ],
      bass: [
        "Deep sub-bass frequencies creating low-end foundation",
        "Bass line with sidechain compression ducking to kick",
        "Rolling bass pattern common in drum and bass",
        "Synthesized bass with filter modulation",
      ],
      melody: [
        "Synth lead with arpeggio patterns",
        "Layered pads creating atmospheric texture",
        "Chord progressions with sustained notes",
        "Melodic sequences with rhythmic variation",
      ],
      vocals: [
        "Chopped vocal samples with pitch manipulation",
        "Processed vocals with heavy reverb and delay",
        "Vocal hooks creating memorable phrases",
        "Atmospheric vocal textures and harmonies",
      ],
      other: [
        "FX and ambient elements",
        "Transitional sounds and risers",
        "Background atmospheric layers",
      ],
    };

    const options = annotations[label] || annotations.other;
    return options[Math.floor(Math.random() * options.length)];
  }
}

export default new StemSeparationService();

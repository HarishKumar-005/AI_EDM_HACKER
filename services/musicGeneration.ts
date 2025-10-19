import axios from 'axios';
import { AudioClip, GenerateRequest } from '@/types';

const HUGGINGFACE_API_URL = 'https://api-inference.huggingface.co/models/facebook/musicgen-small';
const HUGGINGFACE_TOKEN = process.env.HUGGINGFACE_TOKEN;

if (!HUGGINGFACE_TOKEN) {
  console.warn('HUGGINGFACE_TOKEN is not set in environment variables');
}

export class MusicGenerationService {
  /**
   * Generate multiple EDM audio clips from text prompt
   */
  async generateClips(request: GenerateRequest): Promise<AudioClip[]> {
    const { prompt, bpm, energy, artistStyle } = request;
    
    // Construct enhanced prompt with BPM and energy context
    const enhancedPrompt = this.enhancePrompt(prompt, bpm, energy, artistStyle);
    
    try {
      // Generate 3-5 variations with different seeds
      const clipPromises = [3, 4, 5].slice(0, 3).map((seed) => 
        this.generateSingleClip(enhancedPrompt, bpm, energy, seed)
      );
      
      const clips = await Promise.all(clipPromises);
      return clips.filter(clip => clip !== null) as AudioClip[];
    } catch (error) {
      console.error('Music generation failed:', error);
      throw new Error('Failed to generate audio clips. Please try again later.');
    }
  }

  /**
   * Generate a single audio clip
   */
  private async generateSingleClip(
    prompt: string, 
    bpm: number, 
    energy: number, 
    seed: number
  ): Promise<AudioClip | null> {
    try {
      const response = await axios.post(
        HUGGINGFACE_API_URL,
        {
          inputs: prompt,
          parameters: {
            max_length: 1024,
            temperature: this.mapEnergyToTemperature(energy),
            seed: seed,
          },
        },
        {
          headers: {
            'Authorization': `Bearer ${HUGGINGFACE_TOKEN}`,
            'Content-Type': 'application/json',
          },
          responseType: 'arraybuffer',
          timeout: 60000, // 60 seconds timeout
        }
      );

      // Convert response to base64
      const audioData = Buffer.from(response.data).toString('base64');
      
      return {
        id: `clip-${Date.now()}-${seed}`,
        audioData: audioData,
        format: 'wav',
        duration: this.estimateDuration(bpm), // Approximate duration
        metadata: {
          bpm,
          energy,
          promptUsed: prompt,
        },
      };
    } catch (error: any) {
      console.error(`Failed to generate clip with seed ${seed}:`, error.message);
      
      // Handle model loading
      if (error.response?.status === 503) {
        console.warn('Model is loading, will retry...');
        await new Promise(resolve => setTimeout(resolve, 5000));
        return this.generateSingleClip(prompt, bpm, energy, seed);
      }
      
      return null;
    }
  }

  /**
   * Enhance prompt with BPM, energy, and style context
   */
  private enhancePrompt(
    prompt: string, 
    bpm: number, 
    energy: number, 
    artistStyle?: string
  ): string {
    let enhanced = prompt;
    
    // Add artist style if provided
    if (artistStyle) {
      enhanced = `${artistStyle} style: ${enhanced}`;
    }
    
    // Add BPM context
    enhanced += ` at ${bpm} BPM`;
    
    // Add energy descriptor
    const energyDescriptor = this.getEnergyDescriptor(energy);
    enhanced += `, ${energyDescriptor} energy`;
    
    // Add EDM genre tag if not already present
    if (!enhanced.toLowerCase().includes('edm') && 
        !enhanced.toLowerCase().includes('electronic')) {
      enhanced += ', electronic dance music';
    }
    
    return enhanced;
  }

  /**
   * Map energy level to temperature parameter
   */
  private mapEnergyToTemperature(energy: number): number {
    // Energy 0-100 maps to temperature 0.7-1.1
    return 0.7 + (energy / 100) * 0.4;
  }

  /**
   * Get energy level descriptor
   */
  private getEnergyDescriptor(energy: number): string {
    if (energy < 30) return 'low';
    if (energy < 60) return 'moderate';
    if (energy < 80) return 'high';
    return 'very high';
  }

  /**
   * Estimate audio duration based on BPM (rough approximation)
   */
  private estimateDuration(bpm: number): number {
    // Most generated clips are around 10-15 seconds
    return 12;
  }
}

export default new MusicGenerationService();

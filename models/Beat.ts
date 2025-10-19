import mongoose, { Schema, Model, models } from 'mongoose';
import { Genre } from '@/types';

export interface IBeat {
  name: string;
  genre: Genre;
  bpm: number;
  energy: number;
  tags: string[];
  audioURL: string;
  previewDuration: number;
  waveformData?: string;
  createdAt: Date;
  updatedAt: Date;
}

const BeatSchema = new Schema<IBeat>(
  {
    name: {
      type: String,
      required: [true, 'Beat name is required'],
      maxlength: [100, 'Beat name cannot exceed 100 characters'],
      trim: true,
    },
    genre: {
      type: String,
      required: [true, 'Genre is required'],
      enum: {
        values: ['House', 'Techno', 'Trap', 'Dubstep', 'Progressive', 'Trance'],
        message: '{VALUE} is not a valid genre',
      },
    },
    bpm: {
      type: Number,
      required: [true, 'BPM is required'],
      min: [60, 'BPM must be at least 60'],
      max: [180, 'BPM cannot exceed 180'],
    },
    energy: {
      type: Number,
      required: [true, 'Energy level is required'],
      min: [0, 'Energy must be at least 0'],
      max: [100, 'Energy cannot exceed 100'],
    },
    tags: {
      type: [String],
      validate: {
        validator: function(v: string[]) {
          return v.length <= 10 && v.every(tag => tag.length <= 30);
        },
        message: 'Maximum 10 tags, each with max 30 characters',
      },
      default: [],
    },
    audioURL: {
      type: String,
      required: [true, 'Audio URL is required'],
      validate: {
        validator: function(v: string) {
          return /^https?:\/\/.+/.test(v);
        },
        message: 'Audio URL must be a valid URL',
      },
    },
    previewDuration: {
      type: Number,
      required: [true, 'Preview duration is required'],
      min: [1, 'Preview duration must be at least 1 second'],
    },
    waveformData: {
      type: String,
      required: false,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for optimized querying
BeatSchema.index({ genre: 1 });
BeatSchema.index({ bpm: 1, energy: 1 });
BeatSchema.index({ name: 'text', tags: 'text' });

const Beat: Model<IBeat> = models.Beat || mongoose.model<IBeat>('Beat', BeatSchema);

export default Beat;

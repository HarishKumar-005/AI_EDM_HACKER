// Audio Clip Types
export interface AudioClip {
  id: string;
  audioData: string; // base64-encoded or URL
  format: 'wav' | 'mp3';
  duration: number;
  metadata: {
    bpm: number;
    energy: number;
    promptUsed: string;
  };
}

// Stem Types
export type StemLabel = 'drums' | 'bass' | 'melody' | 'vocals' | 'other';

export interface Stem {
  label: StemLabel;
  url: string;
  annotation: string;
  duration: number;
}

// Beat Types
export type Genre = 'House' | 'Techno' | 'Trap' | 'Dubstep' | 'Progressive' | 'Trance';

export interface Beat {
  id: string;
  name: string;
  genre: Genre;
  bpm: number;
  energy: number;
  tags: string[];
  audioURL: string;
  previewDuration: number;
  waveformData?: string;
  createdAt: string;
  updatedAt: string;
}

// API Request/Response Types
export interface GenerateRequest {
  prompt: string;
  bpm: number;
  energy: number;
  artistStyle?: string;
}

export interface GenerateResponse {
  success: boolean;
  clips?: AudioClip[];
  remainingQuota?: number;
  error?: string;
  errorCode?: string;
}

export interface DeconstructResponse {
  success: boolean;
  stems?: Stem[];
  originalDuration?: number;
  processingTime?: number;
  error?: string;
  errorCode?: string;
}

export interface LibraryResponse {
  success: boolean;
  beats?: Beat[];
  total?: number;
  hasMore?: boolean;
  error?: string;
}

// Filter Types
export interface FilterCriteria {
  genre?: string[];
  minBpm?: number;
  maxBpm?: number;
  minEnergy?: number;
  maxEnergy?: number;
  search?: string;
}

// User Preferences
export interface UserPreferences {
  defaultBpm: number;
  defaultEnergy: number;
  theme?: 'dark' | 'light';
}

// Error Codes
export type ErrorCode = 
  | 'RATE_LIMIT_EXCEEDED'
  | 'INVALID_PARAMS'
  | 'API_UNAVAILABLE'
  | 'INVALID_FILE_TYPE'
  | 'FILE_TOO_LARGE'
  | 'PROCESSING_FAILED';

import sanitizeHtml from 'sanitize-html';

export interface ValidationResult {
  valid: boolean;
  error?: string;
  field?: string;
}

// Text prompt validation
export function validatePrompt(prompt: string): ValidationResult {
  if (!prompt || typeof prompt !== 'string') {
    return { valid: false, error: 'Prompt is required', field: 'prompt' };
  }

  const trimmed = prompt.trim();
  
  if (trimmed.length === 0) {
    return { valid: false, error: 'Prompt cannot be empty', field: 'prompt' };
  }

  if (trimmed.length > 500) {
    return { valid: false, error: 'Prompt cannot exceed 500 characters', field: 'prompt' };
  }

  return { valid: true };
}

// BPM validation
export function validateBPM(bpm: number): ValidationResult {
  if (typeof bpm !== 'number' || isNaN(bpm)) {
    return { valid: false, error: 'BPM must be a number', field: 'bpm' };
  }

  if (bpm < 60 || bpm > 180) {
    return { valid: false, error: 'BPM must be between 60 and 180', field: 'bpm' };
  }

  return { valid: true };
}

// Energy validation
export function validateEnergy(energy: number): ValidationResult {
  if (typeof energy !== 'number' || isNaN(energy)) {
    return { valid: false, error: 'Energy must be a number', field: 'energy' };
  }

  if (energy < 0 || energy > 100) {
    return { valid: false, error: 'Energy must be between 0 and 100', field: 'energy' };
  }

  return { valid: true };
}

// File validation
export function validateAudioFile(file: {
  size: number;
  mimetype?: string;
  type?: string;
}): ValidationResult {
  const MAX_SIZE = 50 * 1024 * 1024; // 50 MB
  const mimeType = file.mimetype || file.type || '';

  if (file.size > MAX_SIZE) {
    return { valid: false, error: 'File size cannot exceed 50 MB', field: 'audioFile' };
  }

  const validTypes = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/wave', 'audio/x-wav'];
  
  if (!validTypes.includes(mimeType.toLowerCase())) {
    return { valid: false, error: 'Only MP3 and WAV files are allowed', field: 'audioFile' };
  }

  return { valid: true };
}

// Sanitize text input
export function sanitizeInput(input: string): string {
  return sanitizeHtml(input, {
    allowedTags: [],
    allowedAttributes: {},
  }).trim();
}

// Validate generate request
export function validateGenerateRequest(data: any): ValidationResult {
  const promptCheck = validatePrompt(data.prompt);
  if (!promptCheck.valid) return promptCheck;

  const bpmCheck = validateBPM(data.bpm);
  if (!bpmCheck.valid) return bpmCheck;

  const energyCheck = validateEnergy(data.energy);
  if (!energyCheck.valid) return energyCheck;

  return { valid: true };
}

// Get client IP from request headers
export function getClientIP(headers: Headers): string {
  const forwarded = headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  
  return headers.get('x-real-ip') || 'unknown';
}

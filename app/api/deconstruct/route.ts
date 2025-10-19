import { NextRequest, NextResponse } from 'next/server';
import { IncomingForm, File as FormidableFile } from 'formidable';
import { promises as fs } from 'fs';
import rateLimiter, { getRateLimitHeaders } from '@/lib/rateLimiter';
import { validateAudioFile, getClientIP } from '@/lib/validation';
import stemSeparationService from '@/services/stemSeparation';
import { DeconstructResponse } from '@/types';

const RATE_LIMIT = parseInt(process.env.RATE_LIMIT_DECONSTRUCT || '5');

export const config = {
  api: {
    bodyParser: false, // Disable body parsing for multipart form
  },
};

export async function POST(request: NextRequest) {
  try {
    // Get client IP for rate limiting
    const clientIP = getClientIP(request.headers);

    // Check rate limit
    const rateLimitResult = rateLimiter.check(`deconstruct:${clientIP}`, RATE_LIMIT);
    
    if (!rateLimitResult.allowed) {
      const headers = getRateLimitHeaders(
        rateLimitResult.resetTime,
        rateLimitResult.remaining,
        RATE_LIMIT
      );
      
      return NextResponse.json(
        {
          success: false,
          error: 'Rate limit exceeded. Please try again later.',
          errorCode: 'RATE_LIMIT_EXCEEDED',
        } as DeconstructResponse,
        { status: 429, headers }
      );
    }

    // Parse multipart form data
    const formData = await request.formData();
    const audioFile = formData.get('audioFile') as File;

    if (!audioFile) {
      return NextResponse.json(
        {
          success: false,
          error: 'No audio file provided',
          errorCode: 'INVALID_PARAMS',
        } as DeconstructResponse,
        { status: 400 }
      );
    }

    // Validate file
    const validation = validateAudioFile({
      size: audioFile.size,
      type: audioFile.type,
    });

    if (!validation.valid) {
      return NextResponse.json(
        {
          success: false,
          error: validation.error,
          errorCode: 'INVALID_FILE_TYPE',
        } as DeconstructResponse,
        { status: 400 }
      );
    }

    // Convert file to buffer
    const arrayBuffer = await audioFile.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Track processing start time
    const startTime = Date.now();

    // Separate stems
    const stems = await stemSeparationService.separateStems(buffer, audioFile.name);

    // Calculate processing time
    const processingTime = (Date.now() - startTime) / 1000;

    // Get original duration (estimate from file size)
    const originalDuration = buffer.length / (44100 * 2 * 2); // Rough estimate

    // Build response headers
    const headers = getRateLimitHeaders(
      rateLimitResult.resetTime,
      rateLimitResult.remaining - 1,
      RATE_LIMIT
    );

    return NextResponse.json(
      {
        success: true,
        stems,
        originalDuration,
        processingTime,
      } as DeconstructResponse,
      { status: 200, headers }
    );

  } catch (error: any) {
    console.error('Deconstruction endpoint error:', error);

    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to deconstruct audio file',
        errorCode: 'PROCESSING_FAILED',
      } as DeconstructResponse,
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json(
    { error: 'Method not allowed' },
    { status: 405 }
  );
}

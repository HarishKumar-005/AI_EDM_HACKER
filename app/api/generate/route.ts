import { NextRequest, NextResponse } from 'next/server';
import rateLimiter, { getRateLimitHeaders } from '@/lib/rateLimiter';
import { validateGenerateRequest, getClientIP, sanitizeInput } from '@/lib/validation';
import musicGenerationService from '@/services/musicGeneration';
import { GenerateRequest, GenerateResponse } from '@/types';

const RATE_LIMIT = parseInt(process.env.RATE_LIMIT_GENERATE || '10');

export async function POST(request: NextRequest) {
  try {
    // Get client IP for rate limiting
    const clientIP = getClientIP(request.headers);

    // Check rate limit
    const rateLimitResult = rateLimiter.check(`generate:${clientIP}`, RATE_LIMIT);
    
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
        } as GenerateResponse,
        { status: 429, headers }
      );
    }

    // Parse request body
    const body = await request.json();

    // Sanitize inputs
    const sanitizedPrompt = sanitizeInput(body.prompt || '');
    const requestData: GenerateRequest = {
      prompt: sanitizedPrompt,
      bpm: parseInt(body.bpm),
      energy: parseInt(body.energy),
      artistStyle: body.artistStyle ? sanitizeInput(body.artistStyle) : undefined,
    };

    // Validate request
    const validation = validateGenerateRequest(requestData);
    if (!validation.valid) {
      return NextResponse.json(
        {
          success: false,
          error: validation.error,
          errorCode: 'INVALID_PARAMS',
        } as GenerateResponse,
        { status: 400 }
      );
    }

    // Generate clips
    const clips = await musicGenerationService.generateClips(requestData);

    // Build response headers
    const headers = getRateLimitHeaders(
      rateLimitResult.resetTime,
      rateLimitResult.remaining - 1,
      RATE_LIMIT
    );

    return NextResponse.json(
      {
        success: true,
        clips,
        remainingQuota: rateLimitResult.remaining - 1,
      } as GenerateResponse,
      { status: 200, headers }
    );

  } catch (error: any) {
    console.error('Generation endpoint error:', error);

    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to generate audio clips',
        errorCode: 'API_UNAVAILABLE',
      } as GenerateResponse,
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

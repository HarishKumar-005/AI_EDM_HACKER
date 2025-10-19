import { NextRequest, NextResponse } from 'next/server';
import beatLibraryService from '@/services/beatLibrary';
import { LibraryResponse, FilterCriteria } from '@/types';

export async function GET(request: NextRequest) {
  try {
    // Parse query parameters
    const { searchParams } = new URL(request.url);
    
    // Build filter criteria
    const filters: FilterCriteria = {};
    
    // Genre filter (comma-separated)
    const genreParam = searchParams.get('genre');
    if (genreParam) {
      filters.genre = genreParam.split(',').map(g => g.trim());
    }
    
    // BPM range filters
    const minBpm = searchParams.get('minBpm');
    if (minBpm) {
      filters.minBpm = parseInt(minBpm);
    }
    
    const maxBpm = searchParams.get('maxBpm');
    if (maxBpm) {
      filters.maxBpm = parseInt(maxBpm);
    }
    
    // Energy range filters
    const minEnergy = searchParams.get('minEnergy');
    if (minEnergy) {
      filters.minEnergy = parseInt(minEnergy);
    }
    
    const maxEnergy = searchParams.get('maxEnergy');
    if (maxEnergy) {
      filters.maxEnergy = parseInt(maxEnergy);
    }
    
    // Text search
    const search = searchParams.get('search');
    if (search) {
      filters.search = search.trim();
    }
    
    // Pagination
    const limit = parseInt(searchParams.get('limit') || '30');
    const offset = parseInt(searchParams.get('offset') || '0');
    
    // Validate pagination parameters
    if (limit < 1 || limit > 100) {
      return NextResponse.json(
        {
          success: false,
          error: 'Limit must be between 1 and 100',
        } as LibraryResponse,
        { status: 400 }
      );
    }
    
    if (offset < 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'Offset must be non-negative',
        } as LibraryResponse,
        { status: 400 }
      );
    }
    
    // Query database
    const result = await beatLibraryService.searchBeats(filters, limit, offset);
    
    return NextResponse.json(
      {
        success: true,
        beats: result.beats,
        total: result.total,
        hasMore: result.hasMore,
      } as LibraryResponse,
      { status: 200 }
    );
    
  } catch (error: any) {
    console.error('Library endpoint error:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to fetch beat library',
      } as LibraryResponse,
      { status: 500 }
    );
  }
}

export async function POST() {
  return NextResponse.json(
    { error: 'Method not allowed' },
    { status: 405 }
  );
}

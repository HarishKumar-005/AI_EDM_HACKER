import connectDB from '@/lib/mongodb';
import Beat, { IBeat } from '@/models/Beat';
import { Beat as BeatType, FilterCriteria } from '@/types';

interface BeatCacheEntry {
  data: BeatType[];
  timestamp: number;
  total: number;
}

class BeatLibraryService {
  private cache: Map<string, BeatCacheEntry> = new Map();
  private readonly CACHE_TTL = 5 * 60 * 1000; // 5 minutes

  /**
   * Search and filter beats from database
   */
  async searchBeats(
    filters: FilterCriteria = {},
    limit: number = 30,
    offset: number = 0
  ): Promise<{ beats: BeatType[]; total: number; hasMore: boolean }> {
    const cacheKey = this.getCacheKey(filters, limit, offset);
    const cached = this.getFromCache(cacheKey);

    if (cached) {
      return {
        beats: cached.data,
        total: cached.total,
        hasMore: offset + limit < cached.total,
      };
    }

    await connectDB();

    const query = this.buildQuery(filters);
    
    const [beats, total] = await Promise.all([
      Beat.find(query)
        .sort({ createdAt: -1 })
        .limit(limit)
        .skip(offset)
        .lean()
        .exec(),
      Beat.countDocuments(query).exec(),
    ]);

    const formattedBeats = beats.map(this.formatBeat);

    // Cache results
    this.setCache(cacheKey, formattedBeats, total);

    return {
      beats: formattedBeats,
      total,
      hasMore: offset + limit < total,
    };
  }

  /**
   * Get a single beat by ID
   */
  async getBeatById(id: string): Promise<BeatType | null> {
    await connectDB();

    const beat = await Beat.findById(id).lean().exec();
    
    if (!beat) return null;

    return this.formatBeat(beat);
  }

  /**
   * Build MongoDB query from filter criteria
   */
  private buildQuery(filters: FilterCriteria): any {
    const query: any = {};

    // Genre filter
    if (filters.genre && filters.genre.length > 0) {
      query.genre = { $in: filters.genre };
    }

    // BPM range filter
    if (filters.minBpm !== undefined || filters.maxBpm !== undefined) {
      query.bpm = {};
      if (filters.minBpm !== undefined) {
        query.bpm.$gte = filters.minBpm;
      }
      if (filters.maxBpm !== undefined) {
        query.bpm.$lte = filters.maxBpm;
      }
    }

    // Energy range filter
    if (filters.minEnergy !== undefined || filters.maxEnergy !== undefined) {
      query.energy = {};
      if (filters.minEnergy !== undefined) {
        query.energy.$gte = filters.minEnergy;
      }
      if (filters.maxEnergy !== undefined) {
        query.energy.$lte = filters.maxEnergy;
      }
    }

    // Text search filter
    if (filters.search && filters.search.trim().length > 0) {
      query.$text = { $search: filters.search.trim() };
    }

    return query;
  }

  /**
   * Format beat from database to API response
   */
  private formatBeat(beat: any): BeatType {
    return {
      id: beat._id.toString(),
      name: beat.name,
      genre: beat.genre,
      bpm: beat.bpm,
      energy: beat.energy,
      tags: beat.tags || [],
      audioURL: beat.audioURL,
      previewDuration: beat.previewDuration,
      waveformData: beat.waveformData,
      createdAt: beat.createdAt.toISOString(),
      updatedAt: beat.updatedAt.toISOString(),
    };
  }

  /**
   * Generate cache key from filters
   */
  private getCacheKey(filters: FilterCriteria, limit: number, offset: number): string {
    return JSON.stringify({ filters, limit, offset });
  }

  /**
   * Get data from cache if valid
   */
  private getFromCache(key: string): BeatCacheEntry | null {
    const entry = this.cache.get(key);
    
    if (!entry) return null;

    const now = Date.now();
    if (now - entry.timestamp > this.CACHE_TTL) {
      this.cache.delete(key);
      return null;
    }

    return entry;
  }

  /**
   * Set data in cache
   */
  private setCache(key: string, data: BeatType[], total: number): void {
    this.cache.set(key, {
      data,
      total,
      timestamp: Date.now(),
    });

    // Limit cache size (keep last 50 entries)
    if (this.cache.size > 50) {
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }
  }

  /**
   * Clear all cache
   */
  clearCache(): void {
    this.cache.clear();
  }
}

export default new BeatLibraryService();

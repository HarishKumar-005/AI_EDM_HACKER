# API Documentation

## Overview

AI-EDM Hacker provides three main API endpoints for music generation, track deconstruction, and beat library access. All endpoints return JSON responses with a consistent structure.

## Base URL

- **Development**: `http://localhost:3000/api`
- **Production**: `https://ai-edm-hacker.vercel.app/api`

## Authentication

Currently, all endpoints are public with IP-based rate limiting. No authentication required for MVP.

---

## Endpoints

### 1. Generate EDM Clips

**POST** `/api/generate`

Generate 3-5 unique EDM audio clips from a text prompt using AI.

#### Request

**Headers:**
```
Content-Type: application/json
```

**Body:**
```json
{
  "prompt": "Energetic house music with uplifting melodies",
  "bpm": 128,
  "energy": 80,
  "artistStyle": "Deadmau5"  // Optional
}
```

**Parameters:**

| Parameter | Type | Required | Constraints | Description |
|-----------|------|----------|-------------|-------------|
| `prompt` | string | Yes | 1-500 chars | Text description of desired EDM style |
| `bpm` | number | Yes | 60-180 | Beats per minute (tempo) |
| `energy` | number | Yes | 0-100 | Intensity level (0=low, 100=high) |
| `artistStyle` | string | No | - | Artist template to apply |

#### Response

**Success (200):**
```json
{
  "success": true,
  "clips": [
    {
      "id": "clip-1234567890-3",
      "audioData": "base64_encoded_audio_data...",
      "format": "wav",
      "duration": 12,
      "metadata": {
        "bpm": 128,
        "energy": 80,
        "promptUsed": "Deadmau5 style: Energetic house music..."
      }
    }
  ],
  "remainingQuota": 9
}
```

**Error (400 - Invalid Parameters):**
```json
{
  "success": false,
  "error": "BPM must be between 60 and 180",
  "errorCode": "INVALID_PARAMS"
}
```

**Error (429 - Rate Limit):**
```json
{
  "success": false,
  "error": "Rate limit exceeded. Please try again in 45 minutes.",
  "errorCode": "RATE_LIMIT_EXCEEDED"
}
```

**Error (500 - Server Error):**
```json
{
  "success": false,
  "error": "Failed to generate audio clips",
  "errorCode": "API_UNAVAILABLE"
}
```

#### Rate Limits
- **Limit**: 10 requests per hour per IP
- **Headers**: 
  - `X-RateLimit-Limit`: Total requests allowed
  - `X-RateLimit-Remaining`: Requests remaining
  - `X-RateLimit-Reset`: Reset time (ISO 8601)
  - `Retry-After`: Seconds until reset

---

### 2. Deconstruct Track into Stems

**POST** `/api/deconstruct`

Separate an uploaded audio track into component stems (drums, bass, melody, vocals).

#### Request

**Headers:**
```
Content-Type: multipart/form-data
```

**Body:**
```
audioFile: [File] (MP3 or WAV, max 50 MB)
```

**Parameters:**

| Parameter | Type | Required | Constraints | Description |
|-----------|------|----------|-------------|-------------|
| `audioFile` | File | Yes | MP3/WAV, ≤50MB | Audio track to separate |

#### Response

**Success (200):**
```json
{
  "success": true,
  "stems": [
    {
      "label": "drums",
      "url": "https://res.cloudinary.com/...",
      "annotation": "Four-on-the-floor kick pattern typical of house music",
      "duration": 180
    },
    {
      "label": "bass",
      "url": "https://res.cloudinary.com/...",
      "annotation": "Deep sub-bass with sidechain compression ducking to kick",
      "duration": 180
    },
    {
      "label": "melody",
      "url": "https://res.cloudinary.com/...",
      "annotation": "Synth lead with arpeggio patterns",
      "duration": 180
    },
    {
      "label": "vocals",
      "url": "https://res.cloudinary.com/...",
      "annotation": "Chopped vocal samples with heavy reverb",
      "duration": 180
    }
  ],
  "originalDuration": 180,
  "processingTime": 45.2
}
```

**Error (400 - Invalid File):**
```json
{
  "success": false,
  "error": "Only MP3 and WAV files are allowed",
  "errorCode": "INVALID_FILE_TYPE"
}
```

**Error (400 - File Too Large):**
```json
{
  "success": false,
  "error": "File size cannot exceed 50 MB",
  "errorCode": "FILE_TOO_LARGE"
}
```

**Error (429 - Rate Limit):**
```json
{
  "success": false,
  "error": "Rate limit exceeded. Please try again later.",
  "errorCode": "RATE_LIMIT_EXCEEDED"
}
```

**Error (500 - Processing Failed):**
```json
{
  "success": false,
  "error": "Failed to deconstruct audio file",
  "errorCode": "PROCESSING_FAILED"
}
```

#### Rate Limits
- **Limit**: 5 requests per hour per IP
- Processing time: 20-90 seconds depending on file length

---

### 3. Query Beat Library

**GET** `/api/library`

Search and filter the beat library with multiple criteria.

#### Request

**Query Parameters:**

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `genre` | string | No | Comma-separated genres | `House,Techno` |
| `minBpm` | number | No | Minimum BPM (60-180) | `120` |
| `maxBpm` | number | No | Maximum BPM (60-180) | `140` |
| `minEnergy` | number | No | Minimum energy (0-100) | `50` |
| `maxEnergy` | number | No | Maximum energy (0-100) | `90` |
| `search` | string | No | Text search (name, tags) | `progressive` |
| `limit` | number | No | Results per page (1-100, default: 30) | `20` |
| `offset` | number | No | Pagination offset (default: 0) | `40` |

#### Response

**Success (200):**
```json
{
  "success": true,
  "beats": [
    {
      "id": "507f1f77bcf86cd799439011",
      "name": "Progressive House Anthem",
      "genre": "Progressive",
      "bpm": 128,
      "energy": 85,
      "tags": ["melodic", "uplifting", "festival"],
      "audioURL": "https://res.cloudinary.com/...",
      "previewDuration": 30,
      "waveformData": "[0.2, 0.5, 0.8, ...]",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  ],
  "total": 127,
  "hasMore": true
}
```

**Error (400 - Invalid Parameters):**
```json
{
  "success": false,
  "error": "Limit must be between 1 and 100"
}
```

**Error (500 - Server Error):**
```json
{
  "success": false,
  "error": "Failed to fetch beat library"
}
```

#### Response Fields

**Beat Object:**

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Unique beat identifier (MongoDB ObjectId) |
| `name` | string | Display name of beat |
| `genre` | string | Primary genre (House, Techno, Trap, Dubstep, Progressive, Trance) |
| `bpm` | number | Tempo in beats per minute |
| `energy` | number | Intensity level (0-100) |
| `tags` | string[] | Searchable keywords (max 10) |
| `audioURL` | string | Cloudinary URL for preview audio |
| `previewDuration` | number | Length of preview in seconds (typically 30s) |
| `waveformData` | string | Optional JSON-encoded waveform visualization data |
| `createdAt` | string | ISO 8601 creation timestamp |
| `updatedAt` | string | ISO 8601 last update timestamp |

#### Notes
- Results are cached for 5 minutes
- No rate limiting (read-only operation)
- Default sort: Most recent first
- Text search uses MongoDB full-text index

---

## Error Codes

| Code | HTTP Status | Description | User Action |
|------|-------------|-------------|-------------|
| `RATE_LIMIT_EXCEEDED` | 429 | Too many requests | Wait until reset time |
| `INVALID_PARAMS` | 400 | Invalid request parameters | Check parameter constraints |
| `INVALID_FILE_TYPE` | 400 | Unsupported file format | Use MP3 or WAV |
| `FILE_TOO_LARGE` | 400 | File exceeds size limit | Reduce file size to <50MB |
| `API_UNAVAILABLE` | 500 | External service unavailable | Retry after a few minutes |
| `PROCESSING_FAILED` | 500 | Stem separation failed | Try different audio file |

---

## Examples

### cURL Examples

**Generate Clips:**
```bash
curl -X POST https://ai-edm-hacker.vercel.app/api/generate \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Uplifting trance melody",
    "bpm": 138,
    "energy": 90
  }'
```

**Deconstruct Track:**
```bash
curl -X POST https://ai-edm-hacker.vercel.app/api/deconstruct \
  -F "audioFile=@/path/to/track.mp3"
```

**Query Library:**
```bash
curl "https://ai-edm-hacker.vercel.app/api/library?genre=House&minBpm=120&maxBpm=130&limit=10"
```

### JavaScript (Fetch) Examples

**Generate Clips:**
```javascript
const response = await fetch('/api/generate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    prompt: 'Dark techno with industrial sounds',
    bpm: 135,
    energy: 70
  })
});

const data = await response.json();
if (data.success) {
  console.log(`Generated ${data.clips.length} clips`);
  console.log(`Remaining quota: ${data.remainingQuota}`);
}
```

**Deconstruct Track:**
```javascript
const formData = new FormData();
formData.append('audioFile', fileInput.files[0]);

const response = await fetch('/api/deconstruct', {
  method: 'POST',
  body: formData
});

const data = await response.json();
if (data.success) {
  data.stems.forEach(stem => {
    console.log(`${stem.label}: ${stem.url}`);
    console.log(`Annotation: ${stem.annotation}`);
  });
}
```

**Query Library:**
```javascript
const params = new URLSearchParams({
  genre: 'Trap,Dubstep',
  minBpm: '140',
  maxBpm: '160',
  minEnergy: '80'
});

const response = await fetch(`/api/library?${params}`);
const data = await response.json();

if (data.success) {
  console.log(`Found ${data.total} beats, showing ${data.beats.length}`);
  console.log(`Has more: ${data.hasMore}`);
}
```

---

## Rate Limiting Details

### Generation Endpoint
- **Window**: 1 hour (rolling)
- **Limit**: 10 requests per IP
- **Reset**: Automatic after 1 hour from first request
- **Headers**: Rate limit info in response headers

### Deconstruct Endpoint
- **Window**: 1 hour (rolling)
- **Limit**: 5 requests per IP
- **Reset**: Automatic after 1 hour from first request
- **Processing**: May take 20-90 seconds per request

### Library Endpoint
- **No Rate Limiting**: Read-only operation
- **Caching**: Results cached for 5 minutes server-side

---

## Best Practices

1. **Handle Rate Limits**: Always check `remainingQuota` and `X-RateLimit-Remaining` headers
2. **Implement Retry Logic**: Use exponential backoff for failed requests
3. **Cache Responses**: Cache library results client-side to reduce API calls
4. **Show Progress**: Display loading indicators for deconstruction (can take 60+ seconds)
5. **Validate Input**: Validate parameters client-side before API calls
6. **Handle Errors Gracefully**: Display user-friendly error messages
7. **Use Appropriate Timeouts**: Set request timeouts to at least 60 seconds for generation/deconstruction

---

## Support

For issues or questions about the API:
- GitHub Issues: [Create an issue](https://github.com/yourusername/ai-edm-hacker/issues)
- Documentation: See README.md for setup and troubleshooting

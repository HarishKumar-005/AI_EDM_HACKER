# AI-EDM Hacker

> **Democratize electronic music production through AI-powered generation and educational track deconstruction**

AI-EDM Hacker is a full-stack web application that combines AI music generation with stem separation to help aspiring EDM producers learn and create. Generate original loops from text prompts or upload existing tracks to analyze their component stems with educational annotations.

## 🎵 Features

### 🎹 AI Music Generation
- Generate 3–5 unique EDM loops from text descriptions
- Customize BPM (60-180) and energy levels (0-100)
- Quick-start templates based on popular EDM artists
- Instant playback and download

### 🔍 Track Deconstruction
- Upload MP3/WAV files (up to 50MB)
- Separate tracks into stems (drums, bass, melody, vocals)
- Educational annotations explaining each component
- Synchronized playback with solo/mute controls

### 📚 Beat Library
- Browse 20-30 curated preset beats
- Filter by genre, BPM range, energy level
- Text search across beat names and tags
- "Use This Beat" feature to auto-fill generation prompts

## 🛠️ Tech Stack

### Frontend
- **Framework**: Next.js 14+ with TypeScript
- **Styling**: Tailwind CSS with custom neon-themed design system
- **Audio**: Wavesurfer.js for waveform visualization
- **State**: React Context API

### Backend
- **Runtime**: Node.js (Next.js API Routes)
- **Database**: MongoDB Atlas (free M0 tier)
- **Storage**: Cloudinary (25GB free tier)
- **AI**: Hugging Face MusicGen API
- **Stem Separation**: Self-hosted Spleeter API

### Deployment
- **Platform**: Vercel (free tier)
- **CI/CD**: Automatic deployment via GitHub integration

## 📦 Installation

### Prerequisites
- Node.js 18+ and npm/yarn
- MongoDB Atlas account
- Cloudinary account
- Hugging Face API token
- Spleeter API endpoint

### Setup

1. **Clone the repository**
```bash
git clone <repository-url>
cd AI_EDM_HACKER
```

2. **Install dependencies**
```bash
npm install
# or
yarn install
```

3. **Configure environment variables**

Create a `.env.local` file in the root directory:

```bash
# Hugging Face API Configuration
HUGGINGFACE_TOKEN=your_huggingface_api_token_here

# MongoDB Configuration
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/ai_edm_hacker

# Cloudinary Configuration
CLOUDINARY_URL=cloudinary://api_key:api_secret@cloud_name

# Spleeter API Configuration
SPLEETER_API_URL=http://your-spleeter-api-url:port

# Rate Limiting Configuration
RATE_LIMIT_GENERATE=10
RATE_LIMIT_DECONSTRUCT=5

# Next.js Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

4. **Seed the database** (optional)
```bash
npm run seed
```

5. **Run development server**
```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to see the application.

## 🌐 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `HUGGINGFACE_TOKEN` | API token from Hugging Face for MusicGen | Yes |
| `MONGODB_URI` | MongoDB connection string | Yes |
| `CLOUDINARY_URL` | Cloudinary credentials URL | Yes |
| `SPLEETER_API_URL` | Endpoint for self-hosted Spleeter | Yes |
| `RATE_LIMIT_GENERATE` | Max generations per hour per IP | No (default: 10) |
| `RATE_LIMIT_DECONSTRUCT` | Max deconstructions per hour per IP | No (default: 5) |

## 📁 Project Structure

```
AI_EDM_HACKER/
├── app/                      # Next.js app directory
│   ├── layout.tsx           # Root layout with fonts
│   ├── page.tsx             # Home page with tabs
│   ├── globals.css          # Global styles
│   └── api/                 # API routes
│       ├── generate/        # Music generation endpoint
│       ├── deconstruct/     # Stem separation endpoint
│       └── library/         # Beat library endpoint
├── components/              # React components
│   ├── generate/            # Generation tab components
│   ├── deconstruct/         # Deconstruction tab components
│   ├── library/             # Library tab components
│   └── shared/              # Shared components
├── contexts/                # React contexts
│   └── AppContext.tsx       # Global state management
├── lib/                     # Utility libraries
│   ├── mongodb.ts           # Database connection
│   ├── rateLimiter.ts       # Rate limiting
│   └── validation.ts        # Input validation
├── models/                  # Database models
│   └── Beat.ts              # Beat schema
├── services/                # Business logic
│   ├── musicGeneration.ts   # MusicGen integration
│   ├── stemSeparation.ts    # Spleeter integration
│   └── beatLibrary.ts       # Beat querying
├── types/                   # TypeScript types
│   └── index.ts             # Shared type definitions
└── public/                  # Static assets
```

## 🚀 API Endpoints

### POST /api/generate
Generate EDM audio clips from text prompt.

**Request:**
```json
{
  "prompt": "Energetic house music",
  "bpm": 128,
  "energy": 80,
  "artistStyle": "Deadmau5"
}
```

**Response:**
```json
{
  "success": true,
  "clips": [
    {
      "id": "clip-1",
      "audioData": "base64...",
      "format": "wav",
      "duration": 12,
      "metadata": { "bpm": 128, "energy": 80 }
    }
  ],
  "remainingQuota": 9
}
```

### POST /api/deconstruct
Separate audio file into stems.

**Request:** Multipart form with `audioFile` field

**Response:**
```json
{
  "success": true,
  "stems": [
    {
      "label": "drums",
      "url": "https://cloudinary.com/...",
      "annotation": "Four-on-the-floor kick pattern...",
      "duration": 180
    }
  ]
}
```

### GET /api/library
Query beat library with filters.

**Query Parameters:**
- `genre`: Comma-separated genres
- `minBpm`, `maxBpm`: BPM range
- `minEnergy`, `maxEnergy`: Energy range
- `search`: Text search
- `limit`, `offset`: Pagination

## 🎨 Design System

### Color Palette
- **Primary**: Neon Cyan (`#00FFFF`)
- **Secondary**: Electric Purple (`#9D00FF`)
- **Background**: Dark Navy (`#0A0E27`)
- **Surface**: Charcoal (`#1A1F3A`)

### Typography
- **Headings**: Inter Bold
- **Body**: Inter Regular
- **Code**: JetBrains Mono

### Components
- Glassmorphism cards with backdrop blur
- Neon glow effects on interactive elements
- Smooth 200ms transitions

## ♿ Accessibility

- Full keyboard navigation support
- ARIA labels on all interactive elements
- Screen reader announcements for loading states
- WCAG AA contrast ratios (4.5:1 minimum)
- Focus indicators with high contrast

## 🧪 Testing

```bash
# Run unit tests
npm test

# Run tests in watch mode
npm run test:watch

# Run Cypress integration tests
npm run cypress

# Run Cypress in headless mode
npm run cypress:headless
```

## 📊 Rate Limits

- **Generation**: 10 requests per hour per IP
- **Deconstruction**: 5 requests per hour per IP
- **Library**: Unlimited (cached)

## 🤝 Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for development workflow and coding standards.

## 📝 License

This project is built for educational purposes using free-tier services.

## 🙏 Acknowledgments

- **MusicGen**: Facebook Research (Hugging Face)
- **Spleeter**: Deezer Research
- **Wavesurfer.js**: katspaugh
- **Design Inspiration**: Modern EDM production tools

## 🆘 Troubleshooting

### Common Issues

**Problem**: MusicGen API returns 503
- **Solution**: Model is loading (cold start). Wait 10-20 seconds and retry.

**Problem**: Spleeter processing fails
- **Solution**: Ensure audio file is valid MP3/WAV under 50MB.

**Problem**: MongoDB connection timeout
- **Solution**: Check if IP is whitelisted in MongoDB Atlas Network Access.

**Problem**: Cloudinary upload fails
- **Solution**: Verify CLOUDINARY_URL format and account limits.

## 📧 Support

For issues and questions, please open a GitHub issue.

---

**Built with ❤️ for the EDM community**

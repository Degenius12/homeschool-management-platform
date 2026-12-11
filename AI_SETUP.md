# AI Features Setup Guide

This guide explains how to set up and use the AI-powered features in your homeschool platform.

## Overview

The platform includes AI-powered student progress insights using **Llama 3.1 8B** via **Ollama**. The AI analyzes student data (lessons, attendance, progress) and generates actionable insights, recommendations, and compliance tracking.

## Features

- 📊 **Automated Progress Reports**: AI-generated insights from student data
- 🎯 **Smart Recommendations**: Personalized suggestions based on learning patterns
- 📈 **Trend Analysis**: Subject-by-subject performance tracking
- ✅ **Compliance Insights**: Tennessee homeschool requirement tracking
- 💾 **Smart Caching**: 7-day cache to reduce latency and costs
- 🔄 **Rate Limiting**: 50 requests/day per user, 50K tokens/day

## Prerequisites

You need **either**:
- **Option A**: A local GPU (12GB+ VRAM, e.g., RTX 3060 Ti or better) for development
- **Option B**: A cloud GPU server (RunPod, Vast.ai) for production

## Installation Steps

### 1. Install Ollama

#### On Windows:
1. Download Ollama from https://ollama.com/download/windows
2. Run the installer
3. Open PowerShell and verify installation:
   ```powershell
   ollama --version
   ```

#### On Linux/Mac:
```bash
curl -fsSL https://ollama.com/install.sh | sh
```

### 2. Pull the AI Model

```bash
ollama pull llama3.1:8b-instruct-q4_K_M
```

This downloads the quantized 8B parameter model (~4.7GB).

### 3. Start Ollama Server

```bash
ollama serve
```

The server will start on `http://localhost:11434`

### 4. Verify Connection

Create a test file `test-ollama.js`:

```javascript
const ollama = require('ollama').default

async function test() {
  try {
    const response = await ollama.chat({
      model: 'llama3.1:8b-instruct-q4_K_M',
      messages: [{ role: 'user', content: 'Say hello' }],
    })
    console.log('✓ Ollama is working!')
    console.log('Response:', response.message.content)
  } catch (error) {
    console.error('✗ Ollama connection failed:', error.message)
  }
}

test()
```

Run it:
```bash
node test-ollama.js
```

## Cloud GPU Setup (Production)

### Option 1: RunPod (Recommended)

1. Sign up at https://runpod.io
2. Add payment method ($10-20 initial credit)
3. Deploy a GPU pod:
   - **Template**: "RunPod Pytorch" or "Ubuntu + CUDA"
   - **GPU**: A40 (48GB) or RTX A4000 (16GB)
   - **Storage**: 50GB minimum
   - **Network**: Enable HTTP/HTTPS ports (11434)

4. SSH into the server:
   ```bash
   ssh root@your-server-ip
   ```

5. Install Ollama:
   ```bash
   curl -fsSL https://ollama.com/install.sh | sh
   ollama pull llama3.1:8b-instruct-q4_K_M
   ollama serve --host 0.0.0.0
   ```

6. Update `.env.local`:
   ```bash
   OLLAMA_CLOUD_URL="http://your-server-ip:11434"
   ```

### Option 2: Vast.ai (Budget Alternative)

1. Sign up at https://vast.ai
2. Search for GPU: RTX 3090/4090 (cheaper than RunPod)
3. Follow similar setup as RunPod above

## Cost Estimates

### Local Development
- **Cost**: $0/month (uses your own GPU)
- **Requirements**: 12GB+ VRAM GPU

### Cloud GPU (Production)
- **RunPod A40**: $0.79/hour
  - Part-time (8hr/day, weekdays): ~$126/month
  - On-demand (spin up as needed): $20-60/month
  - 24/7 uptime: $189/month

### Future Hybrid Approach
- 80% cloud GPU + 20% external APIs (GPT-4o-mini): $65-80/month

## Using AI Features

### In the Application

1. Navigate to any student detail page
2. Go to the "Overview" tab
3. Scroll down to the "AI Progress Insights" panel
4. Click "Generate Insights"
5. Wait 10-15 seconds for AI analysis
6. Review the generated insights

### What the AI Analyzes

The AI examines:
- ✅ Recent lessons (last 20)
- ✅ Subject-by-subject progress
- ✅ Attendance patterns
- ✅ Compliance status (Tennessee requirements)
- ✅ Learning trends over time

### What You Get

- **Summary**: 2-3 sentence overview of overall progress
- **Strengths**: Areas where student excels
- **Growth Opportunities**: Areas needing attention
- **Subject Trends**: Improving/stable/declining by subject
- **Recommendations**: Specific actionable next steps
- **Compliance Insights**: Attendance and requirement tracking

## Architecture

```
User Request → API Endpoint → Rate Limiter → Check Cache
                                               ↓ (cache miss)
                                           AI Service
                                               ↓
                                   Ollama (Local or Cloud GPU)
                                               ↓
                                    Parse & Validate Response
                                               ↓
                                    Store in Cache (7 days)
                                               ↓
                                    Track Usage Stats
                                               ↓
                                    Return to User
```

## Files Created

### AI Infrastructure
- `/src/lib/ai/client.ts` - AI service with provider fallback
- `/src/lib/ai/cache.ts` - SQLite caching layer
- `/src/lib/ai/usage.ts` - Usage tracking and rate limiting
- `/src/lib/ai/prompts/insights.ts` - Prompt templates

### API & UI
- `/pages/api/ai/insights.ts` - Insights API endpoint
- `/components/ai/insights-panel.tsx` - UI component

### Database
- `AICache` model - Cached responses
- `AIUsage` model - Usage tracking
- `AIConfiguration` model - User preferences

## Monitoring

### Check Cache Stats

You can monitor cache performance in the database:

```sql
SELECT
  COUNT(*) as total_entries,
  SUM(hitCount) as total_hits,
  AVG(hitCount) as avg_hits_per_entry
FROM ai_cache;
```

### Check Usage Stats

```sql
SELECT
  feature,
  COUNT(*) as requests,
  SUM(tokensIn + tokensOut) as total_tokens,
  AVG(latencyMs) as avg_latency
FROM ai_usage
WHERE createdAt >= date('now', '-7 days')
GROUP BY feature;
```

## Troubleshooting

### "AI service unavailable"
- ✓ Check if Ollama is running: `ollama list`
- ✓ Verify OLLAMA_URL in `.env.local`
- ✓ Test connection with `curl http://localhost:11434/api/tags`

### "Rate limit exceeded"
- Default: 50 requests/day per user
- Adjust in database: `AIConfiguration.maxTokensPerDay`

### Slow responses
- First request: 10-15 seconds (no cache)
- Cached requests: <3 seconds
- Check GPU usage: `nvidia-smi` (if local)

### Out of memory
- Model too large for GPU
- Solution: Use cloud GPU or smaller model variant

## Next Steps

Once this is working, you can:
1. Add hybrid approach (external APIs for complex tasks)
2. Implement streaming responses for real-time feel
3. Add more AI features (lesson recommendations, content generation)
4. Deploy to production with cloud GPU

## Support

For issues:
- Check Ollama docs: https://ollama.com/docs
- Model info: https://ollama.com/library/llama3.1
- GitHub issues: Create an issue with logs

## Credits

- **AI Model**: Meta Llama 3.1 8B Instruct
- **Inference**: Ollama
- **Frontend**: Next.js + React
- **Database**: Prisma + SQLite

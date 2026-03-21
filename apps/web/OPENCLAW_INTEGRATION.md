# OpenClaw Integration Setup

## Overview

Digital Pantheon now integrates with your local OpenClaw gateway to display real agent data, sessions, and tasks.

## Prerequisites

1. **OpenClaw Gateway Running**
   ```bash
   openclaw gateway status
   ```
   Should show gateway running on port 52341.

2. **Gateway Token**
   Get your token from:
   ```bash
   pass show openclaw-gateway-token
   # or
   openclaw config get openclaw-gateway-token
   ```

## Configuration

1. Copy the environment template:
   ```bash
   cp .env.local.template .env.local
   ```

2. Edit `.env.local` and add your gateway token:
   ```
   NEXT_PUBLIC_OPENCLAW_GATEWAY_TOKEN=your_actual_token_here
   ```

## How It Works

### Server-Side Data Fetching
The `/app/api/openclaw/route.ts` API route executes OpenClaw CLI commands server-side:
- `openclaw status --json` → Agent list with heartbeat info
- `openclaw logs --json` → Session activity
- `openclaw cron list --json` → Scheduled tasks

### Real-Time Updates
Two mechanisms provide live data:

1. **WebSocket** (primary): Connects directly to OpenClaw gateway
   - Instant updates when agents change status
   - Falls back to polling if WebSocket unavailable

2. **Polling** (fallback): 10-15 second refresh interval
   - Ensures data stays current even without WebSocket

### Client Hook
The `useOpenClawRealtime()` hook provides:
```typescript
const { 
  agents,      // Array of OpenClawAgent
  sessions,    // Array of OpenClawSession  
  tasks,       // Array of OpenClawTask
  loading,     // boolean
  error,       // string | null
  wsConnected, // boolean
  refresh,     // () => void - manual refresh
  spawnAgent   // (agentId, prompt) => Promise
} = useOpenClawRealtime(pollIntervalMs);
```

## Data Flow

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│   Dashboard     │────▶│  /api/openclaw   │────▶│  OpenClaw CLI   │
│   (Browser)     │     │  (Next.js API)   │     │  (Server-side)  │
└─────────────────┘     └──────────────────┘     └─────────────────┘
         │                                               │
         │◀──────────────────────────────────────────────┘
         │         JSON Response (agents/sessions/tasks)
         │
         ▼
┌─────────────────┐
│  WebSocket/WSS  │◀──── Optional real-time updates
│  (Fallback poll)│
└─────────────────┘
```

## Agent Mapping

OpenClaw agents are automatically mapped to Pantheon personas:

| OpenClaw Agent | Emoji | Role          |
|----------------|-------|---------------|
| main           | ⏳     | Orchestrator  |
| zeus           | ⚡     | Orchestrator  |
| aphrodite      | 🌸     | Design        |
| argus          | 👁️     | Monitoring    |
| athena         | 🛡️     | Security      |
| aura           | ✨     | Assistant     |
| daedalus       | 🏗️     | Architecture  |
| dante          | 🔥     | Analysis      |
| fortuna        | 🎲     | Chance        |
| heimdall       | 🌉     | Gateway       |
| helios         | ☀️     | Vision        |
| hephaestus     | 🔨     | Infrastructure|
| heracles       | 💪     | Strength      |
| hermes         | 🛰️     | Integration   |
| kronos         | ⏰     | Scheduler     |
| thoth          | 📚     | Documentation |

## Troubleshooting

### "Failed to connect to OpenClaw gateway"
- Verify gateway is running: `openclaw gateway status`
- Check token in `.env.local` matches `pass show openclaw-gateway-token`
- Ensure gateway port 52341 is accessible

### No agents showing
- Check CLI works: `openclaw status --json`
- Review server logs: `npm run dev` output
- Verify API route responds: `curl http://localhost:3000/api/openclaw?resource=agents`

### WebSocket not connecting
- Gateway WebSocket runs on ws://127.0.0.1:52341
- Browser must be able to reach this (localhost only)
- Polling fallback ensures data still updates

## Security Notes

- Gateway token is stored in `.env.local` (never commit this file)
- For production, set token in Vercel environment variables
- API routes run server-side, keeping token secure
- Client-side only receives processed data, not raw CLI output

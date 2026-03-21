# Feature: Real-Time Fleet Status Dashboard

**Status:** SPECIFIED  
**Priority:** P1  
**Assignee:** Helios (Dashboard) + Kronos (Backend)  
**Branch:** `feature/helios-fleet-status-dashboard`

---

## Problem Statement

Currently, fleet status is **manual** — I (Kronos) create markdown tables in responses. Users want:
- **Live status** of all spawned agents
- **Real-time updates** when agents complete/fail
- **Hover details** showing mission details
- **Historical view** of past missions

---

## Current State (Manual)

```markdown
| Agent | Mission | Status |
|-------|---------|--------|
| Zeus  | Design fixes | 🟡 In progress |
| TALOS | QA standby | ✅ Ready |
```

**Problems:**
- Manual updates
- No real-time visibility
- Lost when session compacts
- Can't see history

---

## Target State (Real-Time)

```
┌──────────────────────────────────────────────────────────┐
│  ⚡ FLEET COMMAND CENTER                                  │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  ACTIVE MISSIONS                    [3 active, 1 ready] │
│  ┌─────────┬────────────┬──────────┬─────────────────┐  │
│  │ Agent   │ Mission    │ Status   │ Progress        │  │
│  ├─────────┼────────────┼──────────┼─────────────────┤  │
│  │ ⚡ Zeus │ Design     │ 🟡 67%   │ ██████░░░░      │  │
│  │         │ Fixes      │          │ 4/7 tasks       │  │
│  ├─────────┼────────────┼──────────┼─────────────────┤  │
│  │ 👁 Argus│ Health     │ 🟡 45%   │ ████░░░░░░      │  │
│  │         │ Check      │          │ 11/25 agents    │  │
│  └─────────┴────────────┴──────────┴─────────────────┘  │
│                                                          │
│  [Hover for details] [Click to expand] [Live updates ▣] │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

---

## Data Model

### FleetMission (New Type)

```typescript
interface FleetMission {
  id: string;                    // mission-uuid
  name: string;                  // "Design Implementation Sprint"
  description: string;           // "Apply Aphrodite's 7 enhancements"
  
  // Status
  status: 'planning' | 'active' | 'paused' | 'completed' | 'failed';
  progress: number;              // 0-100
  
  // Agents involved
  leadAgent: string;             // "zeus"
  supportAgents: string[];       // ["talos", "argus"]
  
  // Timeline
  startedAt: Date;
  estimatedEnd?: Date;
  completedAt?: Date;
  
  // Tasks breakdown
  totalTasks: number;
  completedTasks: number;
  failedTasks: number;
  
  // Branches
  featureBranch: string;         // "feature/zeus-design-implementation"
  qaBranch?: string;             // "qa/talos-design-review"
  
  // Live data
  agents: SpawnedAgent[];        // Real-time agent statuses
  logs: MissionLog[];            // Event stream
}

interface SpawnedAgent {
  sessionKey: string;            // "agent:zeus:subagent:abc123"
  agentId: string;               // "zeus"
  task: string;                  // Mission description
  status: 'spawning' | 'running' | 'completed' | 'failed' | 'timeout';
  startedAt: Date;
  runtime: number;               // seconds
  tokens: { in: number; out: number; };
  checkpoint?: string;           // Path to checkpoint if resumable
  output?: string;               // Task result
}

interface MissionLog {
  timestamp: Date;
  level: 'info' | 'warning' | 'error' | 'success';
  agent: string;
  message: string;
  metadata?: Record<string, unknown>;
}
```

---

## API Design

### GET /api/fleet/missions
```json
{
  "missions": [
    {
      "id": "mission-001",
      "name": "Design Implementation",
      "status": "active",
      "progress": 67,
      "agents": [
        {
          "sessionKey": "agent:zeus:subagent:abc123",
          "agentId": "zeus",
          "status": "running",
          "runtime": 245,
          "tokens": { "in": 8500, "out": 1200 }
        }
      ]
    }
  ]
}
```

### WebSocket: /ws/fleet
Real-time events:
- `mission_started`
- `agent_spawned`
- `agent_status_update`
- `agent_completed`
- `agent_failed`
- `mission_completed`

---

## UI Components

### 1. FleetStatusWidget (Sidebar)
```tsx
// Compact view for main dashboard
<FleetStatusWidget 
  showActive={true}
  showRecent={3}
  onMissionClick={handleMissionClick}
/>
```

### 2. FleetCommandCenter (Full Page)
```tsx
// Full fleet overview
<FleetCommandCenter 
  missions={missions}
  viewMode="grid" | "list" | "timeline"
  filter={{ status: ['active', 'completed'] }}
/>
```

### 3. MissionDetailCard
```tsx
// Expandable mission card
<MissionDetailCard 
  mission={mission}
  showAgents={true}
  showLogs={true}
  showBranches={true}
/>
```

### 4. AgentStatusBadge
```tsx
// Real-time status indicator
<AgentStatusBadge 
  agent={agent}
  pulse={agent.status === 'running'}
  showRuntime={true}
/>
```

---

## Hover Details (Tooltip)

When hovering over an active agent:

```
┌──────────────────────────────────────┐
│  ⚡ Zeus                              │
│  Design Implementation               │
│  ─────────────────────────────────── │
│  Status: 🟡 Running (4m 12s)         │
│  Progress: 4/7 tasks completed       │
│  Tokens: 9,700 (8.5k in / 1.2k out)  │
│  Branch: feature/zeus-design-impl    │
│  ─────────────────────────────────── │
│  [View Logs] [Cancel Mission]        │
└──────────────────────────────────────┘
```

---

## Backend Implementation

### Kronos (Main Session) Responsibilities

1. **Track all spawns:**
```typescript
// When spawning agent
const mission = await createMission({
  name: 'Design Implementation',
  leadAgent: 'zeus',
  featureBranch: 'feature/zeus-design-impl'
});

const agent = await spawnAgent({
  agentId: 'zeus',
  task: 'Implement 7 design fixes',
  missionId: mission.id
});

// Store in memory + supabase
await saveMissionState(mission);
```

2. **Listen for events:**
```typescript
// On agent completion event
onAgentComplete((event) => {
  updateMissionProgress(event.missionId, {
    agentStatus: 'completed',
    output: event.result,
    tokens: event.tokens
  });
  
  // Broadcast to dashboard
  broadcastFleetUpdate(event.missionId);
});
```

3. **Expose API:**
```typescript
// API route: /api/fleet/missions
export async function GET() {
  const missions = await getActiveMissions();
  return Response.json({ missions });
}
```

### Supabase Schema

```sql
-- Fleet missions table
CREATE TABLE fleet_missions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  status TEXT CHECK (status IN ('planning', 'active', 'paused', 'completed', 'failed')),
  progress INTEGER DEFAULT 0,
  lead_agent TEXT NOT NULL,
  support_agents TEXT[],
  feature_branch TEXT,
  qa_branch TEXT,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  estimated_end TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  total_tasks INTEGER DEFAULT 0,
  completed_tasks INTEGER DEFAULT 0,
  failed_tasks INTEGER DEFAULT 0,
  created_by TEXT DEFAULT 'kronos',
  metadata JSONB DEFAULT '{}'
);

-- Spawned agents table
CREATE TABLE spawned_agents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mission_id UUID REFERENCES fleet_missions(id) ON DELETE CASCADE,
  session_key TEXT UNIQUE NOT NULL,
  agent_id TEXT NOT NULL,
  task TEXT NOT NULL,
  status TEXT CHECK (status IN ('spawning', 'running', 'completed', 'failed', 'timeout')),
  started_at TIMESTAMPTZ DEFAULT NOW(),
  runtime INTEGER, -- seconds
  tokens_in INTEGER DEFAULT 0,
  tokens_out INTEGER DEFAULT 0,
  checkpoint_path TEXT,
  output TEXT,
  error_message TEXT
);

-- Mission logs table
CREATE TABLE mission_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mission_id UUID REFERENCES fleet_missions(id) ON DELETE CASCADE,
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  level TEXT CHECK (level IN ('info', 'warning', 'error', 'success')),
  agent TEXT NOT NULL,
  message TEXT NOT NULL,
  metadata JSONB DEFAULT '{}'
);

-- Enable realtime
ALTER TABLE fleet_missions REPLICA IDENTITY FULL;
ALTER TABLE spawned_agents REPLICA IDENTITY FULL;
ALTER TABLE mission_logs REPLICA IDENTITY FULL;

CREATE PUBLICATION fleet_publication 
  FOR TABLE fleet_missions, spawned_agents, mission_logs;
```

---

## Integration Points

### 1. When Kronos Spawns Agent
```typescript
// Automatic tracking
const mission = await fleet.trackSpawn({
  agentId: 'zeus',
  task: 'Design implementation',
  timeout: 600,
  checkpoint: true
});

// Returns mission ID for dashboard
```

### 2. When Agent Completes
```typescript
// Auto-update via webhook/event
fleet.onAgentComplete((sessionKey, result) => {
  dashboard.notify({
    type: 'agent_completed',
    missionId: getMissionForAgent(sessionKey),
    result
  });
});
```

### 3. Dashboard Real-Time Updates
```typescript
// Supabase realtime subscription
const subscription = supabase
  .channel('fleet_updates')
  .on('postgres_changes', {
    event: '*',
    schema: 'public',
    table: 'spawned_agents'
  }, (payload) => {
    updateDashboard(payload.new);
  })
  .subscribe();
```

---

## UI Mockup

### Fleet Command Center Page

```
┌─────────────────────────────────────────────────────────────────┐
│  ⚡ FLEET COMMAND CENTER                              [Refresh] │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  FILTERS: [All ▾] [Status: Active ▾] [Agent: Any ▾]  [Search]  │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  🚀 Design Implementation                           67%  │  │
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │  │
│  │                                                          │  │
│  │  Agents: ⚡ Zeus 🟡 running (4m)                        │  │
│  │          👁 Argus 🟡 running (2m)                       │  │
│  │          ☀️ Helios 🟡 running (2m)                      │  │
│  │                                                          │  │
│  │  Progress: ████████████░░░░░░░░  4/7 tasks              │  │
│  │                                                          │  │
│  │  [View Details] [Logs] [Cancel]                    Active │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  🛡️ Fleet Health Check                              45%  │  │
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │  │
│  │                                                          │  │
│  │  Agents: 👁 Argus 🟡 running (11/25 agents checked)     │  │
│  │                                                          │  │
│  │  Progress: ████████░░░░░░░░░░░░  11/25 agents           │  │
│  │                                                          │  │
│  │  [View Details] [Logs]                           Active  │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
│  COMPLETED TODAY                                                │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  ✅ QA Standby                                      100% │  │
│  │  Agents: 🛡️ TALOS ✅ completed (7s)                    │  │
│  │  [View Report]                                    09:02  │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## Implementation Phases

### Phase 1: Basic Tracking (MVP)
- [ ] Supabase schema
- [ ] Kronos tracks spawns automatically
- [ ] Simple API endpoint
- [ ] Basic widget in sidebar

### Phase 2: Real-Time Updates
- [ ] Supabase realtime subscriptions
- [ ] WebSocket fallback
- [ ] Live progress bars
- [ ] Agent status badges

### Phase 3: Full Command Center
- [ ] Dedicated fleet page
- [ ] Mission detail cards
- [ ] Hover tooltips
- [ ] Historical view
- [ ] Export reports

### Phase 4: Advanced Features
- [ ] Mission templates
- [ ] Auto-retry on failure
- [ ] Performance analytics
- [ ] Cost tracking per mission

---

## Acceptance Criteria

- [ ] User can see all active missions in real-time
- [ ] Agent status updates without page refresh
- [ ] Hover shows mission details
- [ ] Click expands full mission view
- [ ] History of completed missions available
- [ ] Integration with existing agent spawn workflow

---

## Notes

- **Backward compatible:** Existing spawns work without mission tracking
- **Opt-in:** Agents can be spawned "silently" (no tracking)
- **Performance:** Use Supabase realtime for efficiency
- **Security:** Only Kronos (main) can create/modify missions

---

*Feature specified by Kronos. Ready for Helios implementation.*

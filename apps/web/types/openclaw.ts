/** OpenClaw Types */

export interface OpenClawAgent {
  id: string;
  name: string;
  emoji: string;
  role: string;
  status: 'working' | 'standby' | 'offline' | 'error';
  enabled: boolean;
  model?: string;
  workspace?: string;
  load?: number;
  currentTask?: string;
  lastActivity?: string;
  heartbeatInterval?: string;
  heartbeatIntervalMs?: number | null;
}

export interface OpenClawSession {
  id: string;
  agentId: string;
  channel: string;
  status: 'active' | 'idle' | 'completed' | 'error';
  startedAt: string;
  lastActivity?: string;
  messageCount?: number;
  context?: Record<string, unknown>;
}

export interface OpenClawTask {
  id: string;
  title: string;
  description?: string;
  status: 'inbox' | 'assigned' | 'in_progress' | 'testing' | 'review' | 'done';
  assignee?: string;
  priority: 'urgent' | 'high' | 'medium' | 'low';
  createdAt: string;
  updatedAt?: string;
  completedAt?: string;
  metadata?: Record<string, unknown>;
}

export interface GatewayStatus {
  runtimeVersion: string;
  agents: Array<{
    agentId: string;
    enabled: boolean;
    every: string;
    everyMs: number | null;
  }>;
}

export interface OpenClawEvent {
  type: 'agent_status' | 'session_update' | 'task_complete' | 'heartbeat';
  timestamp: string;
  data: unknown;
}

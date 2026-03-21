import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

import { OpenClawAgent, OpenClawSession, OpenClawTask } from '@/types/openclaw';

const execFileAsync = promisify(execFile);

const OPENCLAW_HTTP_URL = 'http://localhost:52341';
const OPENCLAW_WS_URL = 'ws://127.0.0.1:52341';
const OPENCLAW_GATEWAY_TOKEN = process.env.OPENCLAW_GATEWAY_TOKEN || '';
const RECENT_ACTIVITY_MS = 15 * 60 * 1000;

type GatewayStatusResponse = {
  runtimeVersion?: string;
  heartbeat?: {
    defaultAgentId?: string;
    agents?: Array<{
      agentId: string;
      enabled: boolean;
      every: string;
      everyMs: number | null;
    }>;
  };
};

type GatewaySessionsResponse = {
  sessions?: GatewaySession[];
};

type GatewaySession = {
  key: string;
  sessionId?: string;
  displayName?: string;
  channel?: string;
  lastChannel?: string;
  updatedAt?: number;
  totalTokens?: number;
  totalTokensFresh?: boolean;
  percentUsed?: number | null;
  abortedLastRun?: boolean;
  systemSent?: boolean;
  model?: string;
  contextTokens?: number;
  deliveryContext?: {
    channel?: string;
  };
};

type GatewayCronResponse = {
  jobs?: GatewayCronJob[];
};

type GatewayCronJob = {
  id?: string;
  name?: string;
  description?: string;
  enabled?: boolean;
  agentId?: string;
  updatedAtMs?: number;
  state?: {
    lastStatus?: 'ok' | 'error' | 'skipped';
    lastRunAtMs?: number;
    nextRunAtMs?: number;
  };
  schedule?: {
    kind?: string;
    at?: string;
    every?: number;
    unit?: string;
    cron?: string;
  };
  payload?: {
    kind?: string;
    text?: string;
  };
};

function getAgentIdFromSessionKey(key: string): string | null {
  const match = /^agent:([^:]+):/.exec(key);
  return match?.[1] ?? null;
}

function formatAgentName(agentId: string): string {
  return agentId
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function toIsoDate(timestampMs?: number): string {
  return new Date(timestampMs ?? Date.now()).toISOString();
}

function inferSessionStatus(session: GatewaySession): OpenClawSession['status'] {
  if (session.abortedLastRun) return 'error';
  if (!session.updatedAt) return 'idle';
  return Date.now() - session.updatedAt <= RECENT_ACTIVITY_MS ? 'active' : 'idle';
}

function buildAuthHeaders(): HeadersInit {
  const headers: HeadersInit = {
    Accept: 'application/json',
  };

  if (OPENCLAW_GATEWAY_TOKEN) {
    headers.Authorization = `Bearer ${OPENCLAW_GATEWAY_TOKEN}`;
  }

  return headers;
}

async function assertGatewayReachable(): Promise<void> {
  const response = await fetch(`${OPENCLAW_HTTP_URL}/health`, {
    headers: buildAuthHeaders(),
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`OpenClaw health check failed with ${response.status}`);
  }
}

async function gatewayCall<T>(method: string, params: Record<string, unknown> = {}): Promise<T> {
  await assertGatewayReachable();

  const args = ['gateway', 'call', method, '--json', '--url', OPENCLAW_WS_URL];
  if (OPENCLAW_GATEWAY_TOKEN) {
    args.push('--token', OPENCLAW_GATEWAY_TOKEN);
  }
  if (Object.keys(params).length > 0) {
    args.push('--params', JSON.stringify(params));
  }

  const { stdout } = await execFileAsync('openclaw', args, {
    env: { ...process.env, FORCE_COLOR: '0' },
    timeout: 15000,
  });

  return JSON.parse(stdout) as T;
}

function pickLatestSessionByAgent(sessions: OpenClawSession[]): Map<string, OpenClawSession> {
  return sessions.reduce((map, session) => {
    const existing = map.get(session.agentId);
    if (!existing) {
      map.set(session.agentId, session);
      return map;
    }

    const existingTs = new Date(existing.lastActivity || existing.startedAt).getTime();
    const nextTs = new Date(session.lastActivity || session.startedAt).getTime();
    if (nextTs > existingTs) {
      map.set(session.agentId, session);
    }
    return map;
  }, new Map<string, OpenClawSession>());
}

export async function getSessions(): Promise<OpenClawSession[]> {
  try {
    const response = await gatewayCall<GatewaySessionsResponse>('sessions.list', {
      includeGlobal: true,
      includeUnknown: true,
      limit: 100,
    });

    const sessions = response.sessions ?? [];
    const mappedSessions = sessions
      .map((session): OpenClawSession | null => {
        const agentId = getAgentIdFromSessionKey(session.key);
        if (!agentId) return null;

        const activityAt = toIsoDate(session.updatedAt);
        return {
          id: session.sessionId || session.key,
          agentId,
          channel: session.lastChannel || session.channel || session.deliveryContext?.channel || 'webchat',
          status: inferSessionStatus(session),
          startedAt: activityAt,
          lastActivity: activityAt,
          messageCount: undefined,
          context: {
            key: session.key,
            displayName: session.displayName,
            model: session.model,
            totalTokens: session.totalTokens,
            totalTokensFresh: session.totalTokensFresh,
          },
        } satisfies OpenClawSession;
      });

    return mappedSessions.filter(Boolean) as OpenClawSession[];
  } catch (error) {
    console.error('Failed to fetch OpenClaw sessions:', error);
    return [];
  }
}

export async function getAgents(): Promise<OpenClawAgent[]> {
  try {
    const [status, sessions] = await Promise.all([
      gatewayCall<GatewayStatusResponse>('status'),
      getSessions(),
    ]);

    const latestSessions = pickLatestSessionByAgent(sessions);
    const heartbeatAgents = status.heartbeat?.agents ?? [];

    return heartbeatAgents.map((agent) => {
      const latestSession = latestSessions.get(agent.agentId);
      const lastActivity = latestSession?.lastActivity;
      const hasRecentActivity = lastActivity
        ? Date.now() - new Date(lastActivity).getTime() <= RECENT_ACTIVITY_MS
        : false;

      return {
        id: agent.agentId,
        name: formatAgentName(agent.agentId),
        emoji: '🤖',
        role: agent.agentId,
        status: agent.enabled && hasRecentActivity ? 'working' : 'standby',
        enabled: agent.enabled,
        model: latestSession?.context?.model as string | undefined,
        currentTask: latestSession?.context?.displayName as string | undefined,
        lastActivity,
        heartbeatInterval: agent.every,
        heartbeatIntervalMs: agent.everyMs,
      };
    });
  } catch (error) {
    console.error('Failed to fetch OpenClaw agents:', error);
    return [];
  }
}

export async function getTasks(): Promise<OpenClawTask[]> {
  try {
    const [sessions, cron] = await Promise.all([
      getSessions(),
      gatewayCall<GatewayCronResponse>('cron.list', { all: true }).catch(() => ({ jobs: [] })),
    ]);

    const sessionTasks: OpenClawTask[] = sessions.map((session) => ({
      id: session.id,
      title: session.context?.displayName
        ? String(session.context.displayName)
        : `${formatAgentName(session.agentId)} session`,
      description: `Channel: ${session.channel}`,
      status:
        session.status === 'active'
          ? 'in_progress'
          : session.status === 'error'
            ? 'review'
            : 'done',
      assignee: session.agentId,
      priority: session.status === 'error' ? 'high' : 'medium',
      createdAt: session.startedAt,
      updatedAt: session.lastActivity,
      metadata: session.context,
    }));

    const cronTasks: OpenClawTask[] = (cron.jobs ?? []).map((job) => ({
      id: job.id || `cron-${job.name || 'job'}`,
      title: job.name || 'Scheduled job',
      description: job.description || job.payload?.text || 'OpenClaw scheduled task',
      status: job.state?.lastStatus === 'error' ? 'review' : job.enabled ? 'assigned' : 'inbox',
      assignee: job.agentId,
      priority: job.state?.lastStatus === 'error' ? 'high' : 'low',
      createdAt: toIsoDate(job.updatedAtMs || job.state?.lastRunAtMs || job.state?.nextRunAtMs),
      updatedAt: toIsoDate(job.updatedAtMs || job.state?.lastRunAtMs || job.state?.nextRunAtMs),
      metadata: {
        schedule: job.schedule,
        state: job.state,
      },
    }));

    return [...sessionTasks, ...cronTasks];
  } catch (error) {
    console.error('Failed to fetch OpenClaw tasks:', error);
    return [];
  }
}

export async function spawnAgent(agentId: string, prompt: string): Promise<{ success: boolean; message: string }> {
  try {
    const args = ['agent', '--agent', agentId, '--message', prompt, '--json'];
    const { stdout } = await execFileAsync('openclaw', args, {
      env: { ...process.env, FORCE_COLOR: '0' },
      timeout: 30000,
    });

    return {
      success: true,
      message: stdout.trim() || `Spawned ${agentId}`,
    };
  } catch (error) {
    console.error('Failed to spawn agent:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Failed to spawn agent',
    };
  }
}

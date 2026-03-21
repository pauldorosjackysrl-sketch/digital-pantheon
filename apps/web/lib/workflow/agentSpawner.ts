// @ts-nocheck
// ============================================================================
// Agent Spawner - Spawns agents for tasks and manages their lifecycle
// ============================================================================

import { supabase, type UpdateFactoryTask } from '@/lib/supabase';
import type { Database } from '@/lib/database.types';
import {
  type FactoryTask,
  type FactoryAgentWorkload,
  type AgentSession,
  type AgentSpawnResult,
  WorkflowEngineError,
} from './types';

// Map of agent types to their configurations
interface AgentConfig {
  type: string;
  image: string;
  resources: {
    cpu: string;
    memory: string;
  };
  timeout: number;
  maxRetries: number;
}

const AGENT_CONFIGS: Record<string, AgentConfig> = {
  'frontend': {
    type: 'frontend',
    image: 'pantheon/agent-frontend:latest',
    resources: { cpu: '1', memory: '2Gi' },
    timeout: 1800, // 30 minutes
    maxRetries: 2,
  },
  'backend': {
    type: 'backend',
    image: 'pantheon/agent-backend:latest',
    resources: { cpu: '1', memory: '2Gi' },
    timeout: 1800,
    maxRetries: 2,
  },
  'fullstack': {
    type: 'fullstack',
    image: 'pantheon/agent-fullstack:latest',
    resources: { cpu: '2', memory: '4Gi' },
    timeout: 3600, // 60 minutes
    maxRetries: 2,
  },
  'designer': {
    type: 'designer',
    image: 'pantheon/agent-designer:latest',
    resources: { cpu: '0.5', memory: '1Gi' },
    timeout: 1800,
    maxRetries: 1,
  },
  'qa': {
    type: 'qa',
    image: 'pantheon/agent-qa:latest',
    resources: { cpu: '0.5', memory: '1Gi' },
    timeout: 1800,
    maxRetries: 2,
  },
  'devops': {
    type: 'devops',
    image: 'pantheon/agent-devops:latest',
    resources: { cpu: '0.5', memory: '1Gi' },
    timeout: 3600,
    maxRetries: 3,
  },
  'default': {
    type: 'default',
    image: 'pantheon/agent-default:latest',
    resources: { cpu: '1', memory: '2Gi' },
    timeout: 1800,
    maxRetries: 2,
  },
};

// In-memory session store (should be moved to Redis in production)
const activeSessions: Map<string, AgentSession> = new Map();

/**
 * Determine agent type from task metadata
 * @param task - The factory task
 * @returns The agent type string
 */
function determineAgentType(task: FactoryTask): string {
  // Check task's explicit agent_type
  if (task.agent_type && AGENT_CONFIGS[task.agent_type]) {
    return task.agent_type;
  }

  // Infer from task title/description
  const text = `${task.title} ${task.description || ''}`.toLowerCase();

  if (text.includes('design') || text.includes('ui') || text.includes('ux') || text.includes('css')) {
    return 'designer';
  }
  if (text.includes('test') || text.includes('qa') || text.includes('quality')) {
    return 'qa';
  }
  if (text.includes('deploy') || text.includes('ci/cd') || text.includes('pipeline') || text.includes('infrastructure')) {
    return 'devops';
  }
  if (text.includes('api') || text.includes('server') || text.includes('database') || text.includes('backend')) {
    return 'backend';
  }
  if (text.includes('frontend') || text.includes('react') || text.includes('vue') || text.includes('angular')) {
    return 'frontend';
  }
  if (text.includes('fullstack') || text.includes('end-to-end') || text.includes('feature')) {
    return 'fullstack';
  }

  return 'default';
}

/**
 * Spawn an agent for a specific task
 * @param taskId - The ID of the task
 * @returns AgentSpawnResult with session details
 */
export async function spawnAgentForTask(taskId: string): Promise<AgentSpawnResult> {
  try {
    // Fetch task details
    const { data: task, error: taskError } = await supabase
      .from('factory_tasks')
      .select('*')
      .eq('id', taskId)
      .single();

    if (taskError || !task) {
      throw new WorkflowEngineError(
        `Task not found: ${taskError?.message || 'Unknown error'}`,
        'TASK_NOT_FOUND',
        { taskId, error: taskError }
      );
    }

    const factoryTask = task as FactoryTask;

    // Check if task is already being processed
    if (factoryTask.status === 'in_progress') {
      // Check if there's an existing session
      const existingSession = Array.from(activeSessions.values()).find(
        (s) => s.taskId === taskId && s.status === 'running'
      );

      if (existingSession) {
        return {
          success: true,
          sessionId: existingSession.sessionId,
          taskId,
          agentId: existingSession.agentId,
        };
      }
    }

    // Check if task has an assigned agent
    if (!factoryTask.assigned_agent_id) {
      throw new WorkflowEngineError(
        'Task has no assigned agent',
        'NO_ASSIGNED_AGENT',
        { taskId }
      );
    }

    // Determine agent configuration
    const agentType = determineAgentType(factoryTask);
    const agentConfig = AGENT_CONFIGS[agentType] || AGENT_CONFIGS['default'];

    // Fetch agent workload info
    const { data: agentWorkload, error: agentError } = await supabase
      .from('factory_agent_workload')
      .select('*')
      .eq('agent_id', factoryTask.assigned_agent_id)
      .single();

    if (agentError || !agentWorkload) {
      throw new WorkflowEngineError(
        `Agent workload not found: ${agentError?.message || 'Unknown error'}`,
        'AGENT_NOT_FOUND',
        { taskId, agentId: factoryTask.assigned_agent_id, error: agentError }
      );
    }

    // Update task status to in_progress
    const { error: updateError } = await supabase
      .from('factory_tasks')
      //@ts-ignore
    .update({
        status: 'in_progress' as unknown as never,
        started_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      } as never)
      .eq('id', taskId);

    if (updateError) {
      throw new WorkflowEngineError(
        `Failed to update task status: ${updateError.message}`,
        'TASK_UPDATE_ERROR',
        { taskId, error: updateError }
      );
    }

    // Create session
    const sessionId = `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const session: AgentSession = {
      sessionId,
      taskId,
      agentId: factoryTask.assigned_agent_id,
      agentType,
      status: 'running',
      startedAt: new Date().toISOString(),
      completedAt: null,
      logs: [`[${new Date().toISOString()}] Agent session started for task ${taskId}`],
    };

    activeSessions.set(sessionId, session);

    // Start the agent execution (simulated - replace with actual OpenClaw integration)
    executeAgentSession(session, factoryTask, agentConfig).catch((error) => {
      console.error(`Agent execution error for session ${sessionId}:`, error);
      handleSessionFailure(sessionId, error.message);
    });

    return {
      success: true,
      sessionId,
      taskId,
      agentId: factoryTask.assigned_agent_id,
    };

  } catch (error) {
    if (error instanceof WorkflowEngineError) {
      return {
        success: false,
        taskId,
        error: error.message,
      };
    }

    return {
      success: false,
      taskId,
      error: error instanceof Error ? error.message : 'Unknown error during agent spawn',
    };
  }
}

/**
 * Execute an agent session (simulated - replace with actual OpenClaw integration)
 * @param session - The agent session
 * @param task - The factory task
 * @param config - The agent configuration
 */
async function executeAgentSession(
  session: AgentSession,
  task: FactoryTask,
  config: AgentConfig
): Promise<void> {
  try {
    // TODO: Replace with actual OpenClaw agent spawning
    // This is a simulation of agent execution
    
    session.logs.push(`[${new Date().toISOString()}] Initializing ${config.type} agent...`);
    session.logs.push(`[${new Date().toISOString()}] Task: ${task.title}`);
    
    // Simulate work being done
    await simulateAgentWork(session, config.timeout);

    // Mark as completed
    await handleSessionCompletion(session.sessionId);

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    await handleSessionFailure(session.sessionId, errorMessage);
  }
}

/**
 * Simulate agent work (replace with actual implementation)
 * @param session - The agent session
 * @param timeout - Maximum execution time
 */
async function simulateAgentWork(session: AgentSession, timeout: number): Promise<void> {
  // This is a placeholder - actual implementation would:
  // 1. Call OpenClaw to spawn the actual agent
  // 2. Stream logs back
  // 3. Monitor execution
  // 4. Handle completion/failure
  
  return new Promise((resolve, reject) => {
    const timeoutId = setTimeout(() => {
      reject(new Error('Agent execution timeout'));
    }, timeout * 1000);

    // Simulate progress updates
    const progressInterval = setInterval(() => {
      const activeSession = activeSessions.get(session.sessionId);
      if (!activeSession || activeSession.status !== 'running') {
        clearInterval(progressInterval);
        clearTimeout(timeoutId);
        reject(new Error('Session cancelled'));
        return;
      }
      
      activeSession.logs.push(`[${new Date().toISOString()}] Working...`);
    }, 5000);

    // Simulate completion after random time (5-15 seconds for demo)
    setTimeout(() => {
      clearInterval(progressInterval);
      clearTimeout(timeoutId);
      resolve();
    }, 5000 + Math.random() * 10000);
  });
}

/**
 * Handle successful session completion
 * @param sessionId - The session ID
 */
async function handleSessionCompletion(sessionId: string): Promise<void> {
  const session = activeSessions.get(sessionId);
  if (!session) return;

  session.status = 'completed';
  session.completedAt = new Date().toISOString();
  session.logs.push(`[${new Date().toISOString()}] Session completed successfully`);

  // Update task status
  await (supabase
    .from('factory_tasks')
    //@ts-ignore
    .update({
      status: 'completed',
      completed_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq('id', session.taskId) as any);

  // Update agent workload
  await supabase
    .from('factory_agent_workload')
    //@ts-ignore
    .update({
      current_task_id: null,
      status: 'available',
      total_tasks_completed: supabase.rpc('increment', { x: 1 }),
      updated_at: new Date().toISOString(),
    })
    .eq('agent_id', session.agentId);

  // Clean up session after some time
  setTimeout(() => {
    activeSessions.delete(sessionId);
  }, 3600000); // Keep for 1 hour
}

/**
 * Handle session failure
 * @param sessionId - The session ID
 * @param errorMessage - The error message
 */
async function handleSessionFailure(sessionId: string, errorMessage: string): Promise<void> {
  const session = activeSessions.get(sessionId);
  if (!session) return;

  session.status = 'failed';
  session.completedAt = new Date().toISOString();
  session.logs.push(`[${new Date().toISOString()}] Session failed: ${errorMessage}`);

  // Update task status
  await supabase
    .from('factory_tasks')
    //@ts-ignore
    .update({
      status: 'failed',
      updated_at: new Date().toISOString(),
      error_message: errorMessage,
    })
    .eq('id', session.taskId);

  // Update agent workload
  await supabase
    .from('factory_agent_workload')
    //@ts-ignore
    .update({
      current_task_id: null,
      status: 'available',
      total_tasks_failed: supabase.rpc('increment', { x: 1 }),
      updated_at: new Date().toISOString(),
    })
    .eq('agent_id', session.agentId);

  // Clean up session after some time
  setTimeout(() => {
    activeSessions.delete(sessionId);
  }, 3600000);
}

/**
 * Get the status of an agent session
 * @param sessionId - The session ID
 * @returns The session or null if not found
 */
export function getSessionStatus(sessionId: string): AgentSession | null {
  return activeSessions.get(sessionId) || null;
}

/**
 * Cancel a running agent session
 * @param sessionId - The session ID
 * @returns True if successfully cancelled
 */
export async function cancelSession(sessionId: string): Promise<boolean> {
  const session = activeSessions.get(sessionId);
  if (!session) return false;

  if (session.status !== 'running') {
    return false;
  }

  session.status = 'cancelled';
  session.completedAt = new Date().toISOString();
  session.logs.push(`[${new Date().toISOString()}] Session cancelled by user`);

  // Update task status
  await supabase
    .from('factory_tasks')
    //@ts-ignore
    .update({
      status: 'cancelled',
      updated_at: new Date().toISOString(),
    })
    .eq('id', session.taskId);

  // Update agent workload
  await supabase
    .from('factory_agent_workload')
    //@ts-ignore
    .update({
      current_task_id: null,
      status: 'available',
      updated_at: new Date().toISOString(),
    })
    .eq('agent_id', session.agentId);

  return true;
}

/**
 * Get logs for a session
 * @param sessionId - The session ID
 * @returns Array of log messages
 */
export function getSessionLogs(sessionId: string): string[] {
  const session = activeSessions.get(sessionId);
  return session?.logs || [];
}

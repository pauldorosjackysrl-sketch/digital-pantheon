// @ts-nocheck
// ============================================================================
// Workflow Engine - Types
// ============================================================================

import type { Database } from '@/lib/database.types';

// Factory Task Types
export type FactoryTaskStatus = 'pending' | 'ready' | 'in_progress' | 'completed' | 'failed' | 'cancelled';
export type FactoryTaskPriority = 'low' | 'medium' | 'high' | 'critical';

export interface FactoryTask {
  id: string;
  project_id: string | null;
  title: string;
  description: string | null;
  agent_type: string;
  status: FactoryTaskStatus;
  priority: FactoryTaskPriority;
  dependencies: string[];
  file_scope: string[];
  assigned_agent_id: string | null;
  parent_task_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
  started_at: string | null;
  completed_at: string | null;
  error_message: string | null;
}

export type InsertFactoryTask = Omit<FactoryTask, 'id' | 'created_at' | 'updated_at'> & {
  id?: string;
  created_at?: string;
  updated_at?: string;
};

export type UpdateFactoryTask = Partial<Omit<FactoryTask, 'id' | 'created_at'>>;

// Factory Agent Workload Types
export type AgentAvailabilityStatus = 'available' | 'busy' | 'offline' | 'error';

export interface FactoryAgentWorkload {
  id: string;
  agent_id: string;
  agent_type: string;
  capabilities: string[];
  status: AgentAvailabilityStatus;
  current_task_id: string | null;
  active_tasks_count: number;
  max_concurrent_tasks: number;
  total_tasks_completed: number;
  total_tasks_failed: number;
  last_heartbeat: string | null;
  created_at: string;
  updated_at: string;
}

export type InsertFactoryAgentWorkload = Omit<FactoryAgentWorkload, 'id' | 'created_at' | 'updated_at'> & {
  id?: string;
  created_at?: string;
  updated_at?: string;
};

export type UpdateFactoryAgentWorkload = Partial<Omit<FactoryAgentWorkload, 'id' | 'created_at'>>;

// File Lock Types
export type FileLockStatus = 'locked' | 'expired' | 'released';

export interface FactoryFileLock {
  id: string;
  file_path: string;
  task_id: string;
  agent_id: string;
  status: FileLockStatus;
  acquired_at: string;
  expires_at: string;
  released_at: string | null;
  created_at: string;
}

export type InsertFactoryFileLock = Omit<FactoryFileLock, 'id' | 'created_at'> & {
  id?: string;
  created_at?: string;
};

export type UpdateFactoryFileLock = Partial<Omit<FactoryFileLock, 'id' | 'created_at'>>;

// Template Types
export interface TemplateConfig {
  id: string;
  name: string;
  project_type: string;
  description: string;
  requirements_pattern: Record<string, unknown>;
  template_config: {
    structure: Record<string, unknown>;
    dependencies: string[];
    scripts: Record<string, string>;
    env_vars: Record<string, string>;
  };
  priority_score: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type InsertTemplateConfig = Omit<TemplateConfig, 'id' | 'created_at' | 'updated_at'> & {
  id?: string;
  created_at?: string;
  updated_at?: string;
};

// Agent Session Types
export interface AgentSession {
  sessionId: string;
  taskId: string;
  agentId: string;
  agentType: string;
  status: 'running' | 'completed' | 'failed' | 'cancelled';
  startedAt: string;
  completedAt: string | null;
  logs: string[];
}

// Result Types
export interface TaskAssignmentResult {
  success: boolean;
  taskId: string;
  agentId?: string;
  error?: string;
}

export interface FileLockResult {
  success: boolean;
  lockId?: string;
  filePath: string;
  error?: string;
  conflictingTaskId?: string;
  conflictingAgentId?: string;
}

export interface AgentSpawnResult {
  success: boolean;
  sessionId?: string;
  taskId: string;
  agentId?: string;
  error?: string;
}

export interface TemplateSelectionResult {
  success: boolean;
  template?: TemplateConfig;
  error?: string;
  alternatives?: TemplateConfig[];
}

// Workflow Engine Error
export class WorkflowEngineError extends Error {
  constructor(
    message: string,
    public code: string,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'WorkflowEngineError';
  }
}

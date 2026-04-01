/** Task Types */

export interface Subtask {
  id: string;
  title: string;
  description: string;
  assignee: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  priority: 'urgent' | 'high' | 'medium' | 'low';
  parentTaskId: string;
  createdAt: string;
  updatedAt?: string;
  metadata?: {
    spawnedAgentId?: string;
    spawnedSessionId?: string;
    keyword?: string;
    // Orchestration metadata
    orchestrated?: boolean;
    orchestrationType?: 'zeus' | 'auto';
    reason?: string;
  };
}

export interface Task {
  id: string;
  title: string;
  description: string;
  assignee: string;
  priority: 'urgent' | 'high' | 'medium' | 'low';
  status: 'inbox' | 'assigned' | 'in_progress' | 'testing' | 'review' | 'done';
  createdAt: string;
  updatedAt?: string;
  completedAt?: string;
  subtasks?: Subtask[];
  metadata?: {
    orchestrated?: boolean;
    orchestrationType?: 'zeus';
    keywords?: string[];
    project?: string;
    // Assignment/Orchestration metadata
    assignedAt?: string;
    assignedBy?: string;
    spawnedSessionId?: string;
    spawnedAgentId?: string;
    // Conflict/Lock metadata
    lockedFiles?: string[];
    lockAcquiredAt?: string;
    lockExpiresAt?: string;
    conflictingTaskIds?: string[];
    // Lifecycle tracking
    startedAt?: string;
    completedAt?: string;
    lastTransitionAt?: string;
    transitionHistory?: Array<{
      from: string;
      to: string;
      at: string;
      by: string;
    }>;
    // Execution tracking
    executionAttempts?: number;
    lastExecutionAt?: string;
    lastExecutionError?: string;
    // Orchestration metadata
    subtaskCount?: number;
    spawnedAgents?: string[];
    avgConfidence?: number;
    zeusAnalyzed?: boolean;
    autoSpawned?: boolean;
    keyword?: string;
    reassignReason?: string;
    reassignedFrom?: string;
  };
}

// Valid status transitions for workflow enforcement
// Key: current status, Value: array of allowed next statuses
export const validStatusTransitions: Record<Task['status'], Task['status'][]> = {
  inbox: ['assigned', 'in_progress'],           // Can bless or start directly
  assigned: ['in_progress', 'inbox'],           // Can forge or return to offerings
  in_progress: ['testing', 'assigned'],         // Can send to trials or back to blessed
  testing: ['review', 'in_progress'],           // Can pass to judgment or back to forging
  review: ['done', 'testing', 'in_progress'],   // Can ascend, return to trials, or back to forging
  done: ['review'],                             // Can return to judgment if issues found
};

export interface CreateTaskRequest {
  title: string;
  description: string;
  assignee: string;
  priority: 'urgent' | 'high' | 'medium' | 'low';
  project?: string;
}

export interface CreateTaskResponse {
  success: boolean;
  task?: Task;
  subtasks?: Subtask[];
  message: string;
}

export interface ListTasksResponse {
  tasks: Task[];
  subtasks: Record<string, Subtask[]>;
}

// Keyword to agent mapping for Zeus orchestration
export const keywordAgentMap: Record<string, { agent: string; icon: string; description: string }> = {
  design: { agent: 'aphrodite', icon: '🌸', description: 'Design and UI/UX work' },
  ui: { agent: 'aphrodite', icon: '🌸', description: 'User interface design' },
  ux: { agent: 'aphrodite', icon: '🌸', description: 'User experience work' },
  code: { agent: 'apollo', icon: '☀️', description: 'Code implementation' },
  build: { agent: 'apollo', icon: '☀️', description: 'Build and development' },
  develop: { agent: 'apollo', icon: '☀️', description: 'Development work' },
  implement: { agent: 'apollo', icon: '☀️', description: 'Implementation' },
  research: { agent: 'hermes', icon: '📡', description: 'Research and discovery' },
  investigate: { agent: 'hermes', icon: '📡', description: 'Investigation' },
  analyze: { agent: 'hermes', icon: '📡', description: 'Analysis' },
  security: { agent: 'athena', icon: '🛡️', description: 'Security audit' },
  secure: { agent: 'athena', icon: '🛡️', description: 'Security work' },
  audit: { agent: 'athena', icon: '🛡️', description: 'Security audit' },
  test: { agent: 'athena', icon: '🛡️', description: 'Testing' },
  migrate: { agent: 'heracles', icon: '💪', description: 'Migration work' },
  refactor: { agent: 'heracles', icon: '💪', description: 'Refactoring' },
  documentation: { agent: 'thoth', icon: '📚', description: 'Documentation' },
  document: { agent: 'thoth', icon: '📚', description: 'Documentation' },
  infrastructure: { agent: 'hephaestus', icon: '🔨', description: 'Infrastructure' },
  backend: { agent: 'hephaestus', icon: '🔨', description: 'Backend work' },
  database: { agent: 'hephaestus', icon: '🔨', description: 'Database work' },
};

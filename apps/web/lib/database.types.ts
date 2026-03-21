// ============================================================================
// Pantheon - Supabase Database Types
// ============================================================================

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type FactoryProjectType = 'webapp' | 'mobile' | 'api' | 'library' | 'cli' | 'microservice' | 'other';
export type FactoryProjectStatus = 'draft' | 'planning' | 'active' | 'paused' | 'completed' | 'archived';
export type FactoryTaskType = 'analysis' | 'design' | 'implementation' | 'testing' | 'documentation' | 'review' | 'deployment' | 'research' | 'refactor';
export type FactoryTaskStatus = 'pending' | 'ready' | 'in_progress' | 'blocked' | 'review' | 'completed' | 'failed' | 'cancelled';
export type FactoryTaskPriority = 'low' | 'medium' | 'high' | 'critical';
export type FactoryExecutionStatus = 'running' | 'completed' | 'failed' | 'cancelled' | 'timeout';

export interface Database {
  public: {
    Tables: {
      agents: {
        Row: {
          id: string;
          name: string;
          emoji: string;
          role: string;
          capabilities: string[];
          status: 'active' | 'busy' | 'offline';
          current_task_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          emoji?: string;
          role: string;
          capabilities?: string[];
          status?: 'active' | 'busy' | 'offline';
          current_task_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          emoji?: string;
          role?: string;
          capabilities?: string[];
          status?: 'active' | 'busy' | 'offline';
          current_task_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      projects: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          status: 'active' | 'archived';
          metadata: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          status?: 'active' | 'archived';
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string | null;
          status?: 'active' | 'archived';
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
      };
      tasks: {
        Row: {
          id: string;
          project_id: string | null;
          title: string;
          description: string | null;
          status: 'backlog' | 'todo' | 'in_progress' | 'review' | 'done';
          assignee: string | null;
          priority: 'low' | 'medium' | 'high' | 'critical';
          created_by: string;
          created_at: string;
          updated_at: string;
          due_date: string | null;
          estimated_hours: number | null;
          parent_task_id: string | null;
          metadata: Json;
        };
        Insert: {
          id?: string;
          project_id?: string | null;
          title: string;
          description?: string | null;
          status?: 'backlog' | 'todo' | 'in_progress' | 'review' | 'done';
          assignee?: string | null;
          priority?: 'low' | 'medium' | 'high' | 'critical';
          created_by?: string;
          created_at?: string;
          updated_at?: string;
          due_date?: string | null;
          estimated_hours?: number | null;
          parent_task_id?: string | null;
          metadata?: Json;
        };
        Update: {
          id?: string;
          project_id?: string | null;
          title?: string;
          description?: string | null;
          status?: 'backlog' | 'todo' | 'in_progress' | 'review' | 'done';
          assignee?: string | null;
          priority?: 'low' | 'medium' | 'high' | 'critical';
          created_by?: string;
          created_at?: string;
          updated_at?: string;
          due_date?: string | null;
          estimated_hours?: number | null;
          parent_task_id?: string | null;
          metadata?: Json;
        };
      };
      task_activities: {
        Row: {
          id: string;
          task_id: string;
          agent_id: string | null;
          action: 'created' | 'updated' | 'commented' | 'status_changed' | 'assigned' | 'completed';
          message: string;
          metadata: Json;
          timestamp: string;
        };
        Insert: {
          id?: string;
          task_id: string;
          agent_id?: string | null;
          action: 'created' | 'updated' | 'commented' | 'status_changed' | 'assigned' | 'completed';
          message: string;
          metadata?: Json;
          timestamp?: string;
        };
        Update: {
          id?: string;
          task_id?: string;
          agent_id?: string | null;
          action?: 'created' | 'updated' | 'commented' | 'status_changed' | 'assigned' | 'completed';
          message?: string;
          metadata?: Json;
          timestamp?: string;
        };
      };
      // ============================================
      // Factory Tables
      // ============================================
      factory_projects: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          type: FactoryProjectType;
          status: FactoryProjectStatus;
          location: string;
          stack: Json;
          config: Json;
          created_by: string;
          created_at: string;
          updated_at: string;
          started_at: string | null;
          completed_at: string | null;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description?: string | null;
          type?: FactoryProjectType;
          status?: FactoryProjectStatus;
          location?: string;
          stack?: Json;
          config?: Json;
          created_by?: string;
          created_at?: string;
          updated_at?: string;
          started_at?: string | null;
          completed_at?: string | null;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          description?: string | null;
          type?: FactoryProjectType;
          status?: FactoryProjectStatus;
          location?: string;
          stack?: Json;
          config?: Json;
          created_by?: string;
          created_at?: string;
          updated_at?: string;
          started_at?: string | null;
          completed_at?: string | null;
        };
      };
      factory_templates: {
        Row: {
          id: string;
          name: string;
          slug: string;
          category: string;
          description: string | null;
          stack: Json;
          structure: Json;
          dependencies: Json;
          agent_allocation_rules: Json;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          category?: string;
          description?: string | null;
          stack?: Json;
          structure?: Json;
          dependencies?: Json;
          agent_allocation_rules?: Json;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          category?: string;
          description?: string | null;
          stack?: Json;
          structure?: Json;
          dependencies?: Json;
          agent_allocation_rules?: Json;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      factory_tasks: {
        Row: {
          id: string;
          project_id: string;
          parent_task_id: string | null;
          title: string;
          description: string | null;
          type: FactoryTaskType;
          status: FactoryTaskStatus;
          priority: FactoryTaskPriority;
          assigned_agent: string | null;
          estimated_duration: number | null;
          dependencies: string[];
          file_paths: string[];
          acceptance_criteria: Json;
          risks: Json;
          verification_checklist: Json;
          metadata: Json;
          created_at: string;
          updated_at: string;
          started_at: string | null;
          completed_at: string | null;
          due_date: string | null;
        };
        Insert: {
          id?: string;
          project_id: string;
          parent_task_id?: string | null;
          title: string;
          description?: string | null;
          type?: FactoryTaskType;
          status?: FactoryTaskStatus;
          priority?: FactoryTaskPriority;
          assigned_agent?: string | null;
          estimated_duration?: number | null;
          dependencies?: string[];
          file_paths?: string[];
          acceptance_criteria?: Json;
          risks?: Json;
          verification_checklist?: Json;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
          started_at?: string | null;
          completed_at?: string | null;
          due_date?: string | null;
        };
        Update: {
          id?: string;
          project_id?: string;
          parent_task_id?: string | null;
          title?: string;
          description?: string | null;
          type?: FactoryTaskType;
          status?: FactoryTaskStatus;
          priority?: FactoryTaskPriority;
          assigned_agent?: string | null;
          estimated_duration?: number | null;
          dependencies?: string[];
          file_paths?: string[];
          acceptance_criteria?: Json;
          risks?: Json;
          verification_checklist?: Json;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
          started_at?: string | null;
          completed_at?: string | null;
          due_date?: string | null;
        };
      };
      factory_task_executions: {
        Row: {
          id: string;
          task_id: string;
          agent_id: string;
          session_key: string | null;
          status: FactoryExecutionStatus;
          output: string | null;
          error_message: string | null;
          tokens_used: number;
          metadata: Json;
          created_at: string;
          updated_at: string;
          started_at: string;
          completed_at: string | null;
        };
        Insert: {
          id?: string;
          task_id: string;
          agent_id: string;
          session_key?: string | null;
          status?: FactoryExecutionStatus;
          output?: string | null;
          error_message?: string | null;
          tokens_used?: number;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
          started_at?: string;
          completed_at?: string | null;
        };
        Update: {
          id?: string;
          task_id?: string;
          agent_id?: string;
          session_key?: string | null;
          status?: FactoryExecutionStatus;
          output?: string | null;
          error_message?: string | null;
          tokens_used?: number;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
          started_at?: string;
          completed_at?: string | null;
        };
      };
      factory_agent_workload: {
        Row: {
          agent_id: string;
          current_tasks: number;
          max_parallel_tasks: number;
          current_load: number;
          last_assigned_at: string | null;
          status: 'available' | 'busy' | 'at_capacity' | 'offline' | 'maintenance';
          capabilities_load: Json;
          updated_at: string;
        };
        Insert: {
          agent_id: string;
          current_tasks?: number;
          max_parallel_tasks?: number;
          current_load?: number;
          last_assigned_at?: string | null;
          status?: 'available' | 'busy' | 'at_capacity' | 'offline' | 'maintenance';
          capabilities_load?: Json;
          updated_at?: string;
        };
        Update: {
          agent_id?: string;
          current_tasks?: number;
          max_parallel_tasks?: number;
          current_load?: number;
          last_assigned_at?: string | null;
          status?: 'available' | 'busy' | 'at_capacity' | 'offline' | 'maintenance';
          capabilities_load?: Json;
          updated_at?: string;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}

// ============================================================================
// Convenience Types for Frontend Use
// ============================================================================

export type TaskWithProject = Database['public']['Tables']['tasks']['Row'] & {
  project: Database['public']['Tables']['projects']['Row'] | null;
};

export type TaskWithActivities = Database['public']['Tables']['tasks']['Row'] & {
  activities: Database['public']['Tables']['task_activities']['Row'][];
};

export type TaskWithAssignee = Database['public']['Tables']['tasks']['Row'] & {
  agent: Database['public']['Tables']['agents']['Row'] | null;
};

export type TaskFull = Database['public']['Tables']['tasks']['Row'] & {
  project: Database['public']['Tables']['projects']['Row'] | null;
  agent: Database['public']['Tables']['agents']['Row'] | null;
  activities: Database['public']['Tables']['task_activities']['Row'][];
  subtasks: Database['public']['Tables']['tasks']['Row'][];
};

export type AgentWithTask = Database['public']['Tables']['agents']['Row'] & {
  current_task: Database['public']['Tables']['tasks']['Row'] | null;
};

// ============================================================================
// Frontend Status Mappings
// ============================================================================

export const TaskStatusLabels: Record<
  Database['public']['Tables']['tasks']['Row']['status'],
  string
> = {
  backlog: 'Backlog',
  todo: 'To Do',
  in_progress: 'In Progress',
  review: 'Review',
  done: 'Done',
};

export const TaskPriorityLabels: Record<
  Database['public']['Tables']['tasks']['Row']['priority'],
  string
> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  critical: 'Critical',
};

export const AgentStatusLabels: Record<
  Database['public']['Tables']['agents']['Row']['status'],
  string
> = {
  active: 'Active',
  busy: 'Busy',
  offline: 'Offline',
};

export const ProjectStatusLabels: Record<
  Database['public']['Tables']['projects']['Row']['status'],
  string
> = {
  active: 'Active',
  archived: 'Archived',
};

// ============================================================================
// Factory Types and Labels
// ============================================================================

export type FactoryProject = Database['public']['Tables']['factory_projects']['Row'];
export type InsertFactoryProject = Database['public']['Tables']['factory_projects']['Insert'];
export type UpdateFactoryProject = Database['public']['Tables']['factory_projects']['Update'];
export type FactoryTask = Database['public']['Tables']['factory_tasks']['Row'];
export type InsertFactoryTask = Database['public']['Tables']['factory_tasks']['Insert'];
export type UpdateFactoryTask = Database['public']['Tables']['factory_tasks']['Update'];
export type FactoryTemplate = Database['public']['Tables']['factory_templates']['Row'];
export type FactoryTaskExecution = Database['public']['Tables']['factory_task_executions']['Row'];
export type InsertFactoryTaskExecution = Database['public']['Tables']['factory_task_executions']['Insert'];

export type FactoryTaskWithExecutions = FactoryTask & {
  executions: FactoryTaskExecution[];
};

export type FactoryProjectWithTasks = FactoryProject & {
  tasks: FactoryTask[];
};

export const FactoryProjectStatusLabels: Record<FactoryProjectStatus, string> = {
  draft: 'Draft',
  planning: 'Planning',
  active: 'Active',
  paused: 'Paused',
  completed: 'Completed',
  archived: 'Archived',
};

export const FactoryTaskStatusLabels: Record<FactoryTaskStatus, string> = {
  pending: 'Pending',
  ready: 'Ready',
  in_progress: 'In Progress',
  blocked: 'Blocked',
  review: 'Review',
  completed: 'Completed',
  failed: 'Failed',
  cancelled: 'Cancelled',
};

export const FactoryTaskPriorityLabels: Record<FactoryTaskPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  critical: 'Critical',
};

export const FactoryTaskTypeLabels: Record<FactoryTaskType, string> = {
  analysis: 'Analysis',
  design: 'Design',
  implementation: 'Implementation',
  testing: 'Testing',
  documentation: 'Documentation',
  review: 'Review',
  deployment: 'Deployment',
  research: 'Research',
  refactor: 'Refactor',
};

export const FactoryProjectTypeLabels: Record<FactoryProjectType, string> = {
  webapp: 'Web App',
  mobile: 'Mobile App',
  api: 'API',
  library: 'Library',
  cli: 'CLI Tool',
  microservice: 'Microservice',
  other: 'Other',
};

export const FactoryExecutionStatusLabels: Record<FactoryExecutionStatus, string> = {
  running: 'Running',
  completed: 'Completed',
  failed: 'Failed',
  cancelled: 'Cancelled',
  timeout: 'Timeout',
};

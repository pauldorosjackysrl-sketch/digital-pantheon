// ============================================================================
// Pantheon Mobile - Supabase Database Types
// ============================================================================

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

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

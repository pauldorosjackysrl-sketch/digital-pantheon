// Generated types for Supabase Pantheon database
// Based on migrations: 003_task_system_enhanced.sql

export type Database = {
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
          metadata: Record<string, any>;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          status?: 'active' | 'archived';
          metadata?: Record<string, any>;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string | null;
          status?: 'active' | 'archived';
          metadata?: Record<string, any>;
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
          metadata: Record<string, any>;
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
          metadata?: Record<string, any>;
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
          metadata?: Record<string, any>;
        };
      };
      task_activities: {
        Row: {
          id: string;
          task_id: string;
          agent_id: string | null;
          action: 'created' | 'updated' | 'commented' | 'status_changed' | 'assigned' | 'completed';
          message: string;
          metadata: Record<string, any>;
          timestamp: string;
        };
        Insert: {
          id?: string;
          task_id: string;
          agent_id?: string | null;
          action: 'created' | 'updated' | 'commented' | 'status_changed' | 'assigned' | 'completed';
          message: string;
          metadata?: Record<string, any>;
          timestamp?: string;
        };
        Update: {
          id?: string;
          task_id?: string;
          agent_id?: string | null;
          action?: 'created' | 'updated' | 'commented' | 'status_changed' | 'assigned' | 'completed';
          message?: string;
          metadata?: Record<string, any>;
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
  };
};

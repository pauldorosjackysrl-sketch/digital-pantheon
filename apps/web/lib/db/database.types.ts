// Minimal Database types for Supabase
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      tasks: {
        Row: {
          id: string;
          project_id: string | null;
          title: string;
          description: string | null;
          status: string;
          assignee: string | null;
          priority: string;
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
          status?: string;
          assignee?: string | null;
          priority?: string;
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
          status?: string;
          assignee?: string | null;
          priority?: string;
          created_by?: string;
          created_at?: string;
          updated_at?: string;
          due_date?: string | null;
          estimated_hours?: number | null;
          parent_task_id?: string | null;
          metadata?: Json;
        };
      };
      agents: {
        Row: {
          id: string;
          name: string;
          emoji: string;
          role: string;
          capabilities: string[];
          status: string;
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
          status?: string;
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
          status?: string;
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
          status: string;
          metadata: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          status?: string;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string | null;
          status?: string;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
      };
      task_activities: {
        Row: {
          id: string;
          task_id: string;
          agent_id: string | null;
          action: string;
          message: string;
          metadata: Json;
          timestamp: string;
        };
        Insert: {
          id?: string;
          task_id: string;
          agent_id?: string | null;
          action: string;
          message: string;
          metadata?: Json;
          timestamp?: string;
        };
        Update: {
          id?: string;
          task_id?: string;
          agent_id?: string | null;
          action?: string;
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
  };
}

// Generated placeholder types for Supabase
// Replace with actual types using: supabase gen types typescript --project-id rwbdfnwtkabiywqpjvse

export type Database = {
  public: {
    Tables: {
      tasks: {
        Row: {
          id: string;
          created_at: string;
          title: string;
          description: string | null;
          status: string;
          priority: 'low' | 'medium' | 'high' | 'critical';
          assignee: string | null;
          created_by: string | null;
          due_date: string | null;
          completed_at: string | null;
          parent_task_id: string | null;
          project: string | null;
          metadata: Record<string, any> | null;
        };
        Insert: {
          id?: string;
          created_at?: string;
          title: string;
          description?: string | null;
          status?: string;
          priority?: 'low' | 'medium' | 'high' | 'critical';
          assignee?: string | null;
          created_by?: string | null;
          due_date?: string | null;
          completed_at?: string | null;
          parent_task_id?: string | null;
          project?: string | null;
          metadata?: Record<string, any> | null;
        };
        Update: {
          id?: string;
          created_at?: string;
          title?: string;
          description?: string | null;
          status?: string;
          priority?: 'low' | 'medium' | 'high' | 'critical';
          assignee?: string | null;
          created_by?: string | null;
          due_date?: string | null;
          completed_at?: string | null;
          parent_task_id?: string | null;
          project?: string | null;
          metadata?: Record<string, any> | null;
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

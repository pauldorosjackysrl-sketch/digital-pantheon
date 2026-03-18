// ============================================================================
// Pantheon Mobile - Supabase Client
// ============================================================================

import { createClient } from '@supabase/supabase-js';

// Get environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Validate environment variables
if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    'Supabase environment variables not set. Using mock mode for development.'
  );
}

// Create Supabase client without strict typing (relaxed for development)
export const supabase = createClient(
  supabaseUrl || 'http://localhost:54321',
  supabaseAnonKey || 'mock-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
    global: {
      headers: {
        'x-application-name': 'pantheon-mobile',
      },
    },
  }
);

// ============================================================================
// Type Definitions
// ============================================================================

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

// Agent types
export interface Agent {
  id: string;
  name: string;
  emoji: string;
  role: string;
  capabilities: string[];
  status: 'active' | 'busy' | 'offline';
  current_task_id: string | null;
  created_at: string;
  updated_at: string;
}

// Project types
export interface Project {
  id: string;
  name: string;
  description: string | null;
  status: 'active' | 'archived';
  metadata: Json;
  created_at: string;
  updated_at: string;
}

// Task types
export type TaskStatus = 'backlog' | 'todo' | 'in_progress' | 'review' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high' | 'critical';

export interface Task {
  id: string;
  project_id: string | null;
  title: string;
  description: string | null;
  status: TaskStatus;
  assignee: string | null;
  priority: TaskPriority;
  created_by: string;
  created_at: string;
  updated_at: string;
  due_date: string | null;
  estimated_hours: number | null;
  parent_task_id: string | null;
  metadata: Json;
}

// Task Activity types
export type TaskAction = 'created' | 'updated' | 'commented' | 'status_changed' | 'assigned' | 'completed';

export interface TaskActivity {
  id: string;
  task_id: string;
  agent_id: string | null;
  action: TaskAction;
  message: string;
  metadata: Json;
  timestamp: string;
}

// Insert/Update types
export type InsertTask = Omit<Task, 'id' | 'created_at' | 'updated_at'> & { id?: string; created_at?: string; updated_at?: string };
export type UpdateTask = Partial<InsertTask>;
export type InsertProject = Omit<Project, 'id' | 'created_at' | 'updated_at'> & { id?: string; created_at?: string; updated_at?: string };
export type UpdateProject = Partial<InsertProject>;
export type InsertTaskActivity = Omit<TaskActivity, 'id' | 'timestamp'> & { id?: string; timestamp?: string };

// ============================================================================
// Realtime Subscriptions
// ============================================================================

/**
 * Subscribe to task changes
 */
export function subscribeToTasks(
  callback: (payload: {
    eventType: 'INSERT' | 'UPDATE' | 'DELETE';
    new: Task | null;
    old: Task | null;
  }) => void
) {
  const subscription = supabase
    .channel('tasks-channel')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'tasks' },
      (payload) => {
        callback({
          eventType: payload.eventType,
          new: payload.new as Task | null,
          old: payload.old as Task | null,
        });
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(subscription);
  };
}

/**
 * Subscribe to task activities
 */
export function subscribeToTaskActivities(
  taskId: string,
  callback: (activity: TaskActivity) => void
) {
  const subscription = supabase
    .channel(`task-activities-${taskId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'task_activities',
        filter: `task_id=eq.${taskId}`,
      },
      (payload) => {
        callback(payload.new as TaskActivity);
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(subscription);
  };
}

/**
 * Subscribe to agent status changes
 */
export function subscribeToAgents(
  callback: (payload: {
    eventType: 'INSERT' | 'UPDATE' | 'DELETE';
    new: Agent | null;
    old: Agent | null;
  }) => void
) {
  const subscription = supabase
    .channel('agents-channel')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'agents' },
      (payload) => {
        callback({
          eventType: payload.eventType,
          new: payload.new as Agent | null,
          old: payload.old as Agent | null,
        });
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(subscription);
  };
}

/**
 * Subscribe to project changes
 */
export function subscribeToProjects(
  callback: (payload: {
    eventType: 'INSERT' | 'UPDATE' | 'DELETE';
    new: Project | null;
    old: Project | null;
  }) => void
) {
  const subscription = supabase
    .channel('projects-channel')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'projects' },
      (payload) => {
        callback({
          eventType: payload.eventType,
          new: payload.new as Project | null,
          old: payload.old as Project | null,
        });
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(subscription);
  };
}

// ============================================================================
// Auth Helpers
// ============================================================================

export async function signInWithEmail(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  return { data, error };
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  return { error };
}

export async function getCurrentUser() {
  const { data, error } = await supabase.auth.getUser();
  return { user: data.user, error };
}

export async function getSession() {
  const { data, error } = await supabase.auth.getSession();
  return { session: data.session, error };
}

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Check if Supabase is properly configured
 */
export function isSupabaseConfigured(): boolean {
  return !!supabaseUrl && !!supabaseAnonKey;
}

/**
 * Get error message from Supabase error
 */
export function getSupabaseErrorMessage(error: Error | null): string {
  if (!error) return '';
  return error.message || 'An unexpected error occurred';
}

import { createBrowserClient } from "@supabase/ssr";
import type { RealtimeChannel } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY!;

export const createClient = () =>
  createBrowserClient(supabaseUrl, supabaseKey);

// For backwards compatibility
export const supabase = createClient();

// Re-export all types from database.types
export * from './database.types';

// Export table row types for convenience
export type Task = import('./database.types').Database['public']['Tables']['tasks']['Row'];
export type InsertTask = import('./database.types').Database['public']['Tables']['tasks']['Insert'];
export type UpdateTask = import('./database.types').Database['public']['Tables']['tasks']['Update'];
export type TaskActivity = import('./database.types').Database['public']['Tables']['task_activities']['Row'];
export type InsertTaskActivity = import('./database.types').Database['public']['Tables']['task_activities']['Insert'];
export type Agent = import('./database.types').Database['public']['Tables']['agents']['Row'];
export type Project = import('./database.types').Database['public']['Tables']['projects']['Row'];
export type InsertProject = import('./database.types').Database['public']['Tables']['projects']['Insert'];
export type UpdateProject = import('./database.types').Database['public']['Tables']['projects']['Update'];

// Realtime subscription helpers
export function subscribeToTasks(callback: (payload: any) => void): () => void {
  const channel = supabase
    .channel('tasks-changes')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, callback)
    .subscribe();
  
  return () => {
    supabase.removeChannel(channel);
  };
}

export function subscribeToProjects(callback: (payload: any) => void): () => void {
  const channel = supabase
    .channel('projects-changes')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'projects' }, callback)
    .subscribe();
  
  return () => {
    supabase.removeChannel(channel);
  };
}

export function subscribeToAgents(callback: (payload: any) => void): () => void {
  const channel = supabase
    .channel('agents-changes')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'agents' }, callback)
    .subscribe();
  
  return () => {
    supabase.removeChannel(channel);
  };
}

export function subscribeToActivities(callback: (payload: any) => void): () => void {
  const channel = supabase
    .channel('activities-changes')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'task_activities' }, callback)
    .subscribe();
  
  return () => {
    supabase.removeChannel(channel);
  };
}

export function subscribeToTaskActivities(taskId: string, callback: (payload: any) => void): () => void {
  const channel = supabase
    .channel(`task-activities-${taskId}`)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'task_activities', filter: `task_id=eq.${taskId}` }, callback)
    .subscribe();
  
  return () => {
    supabase.removeChannel(channel);
  };
}

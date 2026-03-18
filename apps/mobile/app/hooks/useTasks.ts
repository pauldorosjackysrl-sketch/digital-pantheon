// ============================================================================
// Pantheon Mobile - Tasks React Query Hooks
// ============================================================================

'use client';

import React from 'react';
import { useQuery, useMutation, useQueryClient, QueryClient } from '@tanstack/react-query';
import {
  supabase,
  subscribeToTasks,
  subscribeToTaskActivities,
} from '@lib/supabase';
import type {
  Task,
  InsertTask,
  UpdateTask,
  TaskActivity,
  InsertTaskActivity,
} from '@lib/supabase';

// ============================================================================
// Query Keys
// ============================================================================

export const taskKeys = {
  all: ['tasks'] as const,
  lists: () => [...taskKeys.all, 'list'] as const,
  list: (filters: TaskFilters) => [...taskKeys.lists(), filters] as const,
  details: () => [...taskKeys.all, 'detail'] as const,
  detail: (id: string) => [...taskKeys.details(), id] as const,
  activities: (taskId: string) => [...taskKeys.detail(taskId), 'activities'] as const,
  byProject: (projectId: string) => [...taskKeys.lists(), 'project', projectId] as const,
  byAssignee: (assignee: string) => [...taskKeys.lists(), 'assignee', assignee] as const,
};

// ============================================================================
// Types
// ============================================================================

export interface TaskFilters {
  status?: Task['status'];
  assignee?: string | null;
  projectId?: string | null;
  priority?: Task['priority'];
  searchQuery?: string;
}

export interface TaskWithRelations extends Task {
  project: { id: string; name: string } | null;
  agent: { name: string; emoji: string } | null;
  subtasks: { id: string; title: string; status: Task['status'] }[];
}

// ============================================================================
// Fetch Functions
// ============================================================================

/**
 * Fetch all tasks with optional filters
 */
async function fetchTasks(filters: TaskFilters = {}): Promise<TaskWithRelations[]> {
  let query = supabase
    .from('tasks')
    .select(`
      *,
      project:projects(id, name),
      agent:agents(name, emoji),
      subtasks:tasks!parent_task_id(id, title, status)
    `);

  if (filters.status) {
    query = query.eq('status', filters.status);
  }

  if (filters.assignee !== undefined) {
    if (filters.assignee === null) {
      query = query.is('assignee', null);
    } else {
      query = query.eq('assignee', filters.assignee);
    }
  }

  if (filters.projectId !== undefined) {
    if (filters.projectId === null) {
      query = query.is('project_id', null);
    } else {
      query = query.eq('project_id', filters.projectId);
    }
  }

  if (filters.priority) {
    query = query.eq('priority', filters.priority);
  }

  if (filters.searchQuery) {
    query = query.or(`title.ilike.%${filters.searchQuery}%,description.ilike.%${filters.searchQuery}%`);
  }

  const { data, error } = await query.order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

/**
 * Fetch a single task by ID
 */
async function fetchTaskById(id: string): Promise<TaskWithRelations | null> {
  const { data, error } = await supabase
    .from('tasks')
    .select(`
      *,
      project:projects(id, name),
      agent:agents(name, emoji),
      subtasks:tasks!parent_task_id(id, title, status)
    `)
    .eq('id', id)
    .single();

  if (error) throw error;
  return data;
}

/**
 * Fetch task activities
 */
async function fetchTaskActivities(taskId: string): Promise<TaskActivity[]> {
  const { data, error } = await supabase
    .from('task_activities')
    .select('*')
    .eq('task_id', taskId)
    .order('timestamp', { ascending: false });

  if (error) throw error;
  return data || [];
}

/**
 * Fetch tasks by project
 */
async function fetchTasksByProject(projectId: string): Promise<TaskWithRelations[]> {
  const { data, error } = await supabase
    .from('tasks')
    .select(`
      *,
      project:projects(id, name),
      agent:agents(name, emoji),
      subtasks:tasks!parent_task_id(id, title, status)
    `)
    .eq('project_id', projectId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

/**
 * Fetch subtasks for a parent task
 */
async function fetchSubtasks(parentTaskId: string): Promise<Task[]> {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('parent_task_id', parentTaskId)
    .order('created_at', { ascending: true });

  if (error) throw error;
  return data || [];
}

// ============================================================================
// Mutation Functions
// ============================================================================

/**
 * Create a new task
 */
async function createTask(task: InsertTask): Promise<Task> {
  const { data, error } = await supabase
    .from('tasks')
    .insert(task)
    .select()
    .single();

  if (error) throw error;
  return data as Task;
}

/**
 * Update a task
 */
async function updateTask(id: string, updates: UpdateTask): Promise<Task> {
  const { data, error } = await supabase
    .from('tasks')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data as Task;
}

/**
 * Delete a task
 */
async function deleteTask(id: string): Promise<void> {
  const { error } = await supabase
    .from('tasks')
    .delete()
    .eq('id', id);

  if (error) throw error;
}

/**
 * Add a comment/activity to a task
 */
async function addTaskActivity(activity: InsertTaskActivity): Promise<TaskActivity> {
  const { data, error } = await supabase
    .from('task_activities')
    .insert(activity)
    .select()
    .single();

  if (error) throw error;
  return data as TaskActivity;
}

/**
 * Change task status
 */
async function changeTaskStatus(id: string, status: Task['status']): Promise<Task> {
  return updateTask(id, { status });
}

/**
 * Assign task to agent
 */
async function assignTask(id: string, assignee: string | null): Promise<Task> {
  return updateTask(id, { assignee });
}

/**
 * Move task to a project
 */
async function moveTaskToProject(id: string, projectId: string | null): Promise<Task> {
  return updateTask(id, { project_id: projectId });
}

// ============================================================================
// React Query Hooks
// ============================================================================

/**
 * Hook to fetch tasks with filters
 */
export function useTasks(filters: TaskFilters = {}) {
  return useQuery({
    queryKey: taskKeys.list(filters),
    queryFn: () => fetchTasks(filters),
  });
}

/**
 * Hook to fetch a single task
 */
export function useTask(id: string) {
  return useQuery({
    queryKey: taskKeys.detail(id),
    queryFn: () => fetchTaskById(id),
    enabled: !!id,
  });
}

/**
 * Hook to fetch task activities
 */
export function useTaskActivities(taskId: string) {
  return useQuery({
    queryKey: taskKeys.activities(taskId),
    queryFn: () => fetchTaskActivities(taskId),
    enabled: !!taskId,
  });
}

/**
 * Hook to fetch tasks by project
 */
export function useTasksByProject(projectId: string) {
  return useQuery({
    queryKey: taskKeys.byProject(projectId),
    queryFn: () => fetchTasksByProject(projectId),
    enabled: !!projectId,
  });
}

/**
 * Hook to fetch subtasks
 */
export function useSubtasks(parentTaskId: string) {
  return useQuery({
    queryKey: [...taskKeys.detail(parentTaskId), 'subtasks'],
    queryFn: () => fetchSubtasks(parentTaskId),
    enabled: !!parentTaskId,
  });
}

// ============================================================================
// Mutation Hooks
// ============================================================================

/**
 * Hook to create a task
 */
export function useCreateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createTask,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
      if (data.project_id) {
        queryClient.invalidateQueries({ queryKey: taskKeys.byProject(data.project_id) });
      }
    },
  });
}

/**
 * Hook to update a task
 */
export function useUpdateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: UpdateTask }) =>
      updateTask(id, updates),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: taskKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
      if (data.project_id) {
        queryClient.invalidateQueries({ queryKey: taskKeys.byProject(data.project_id) });
      }
    },
  });
}

/**
 * Hook to delete a task
 */
export function useDeleteTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
    },
  });
}

/**
 * Hook to change task status
 */
export function useChangeTaskStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: Task['status'] }) =>
      changeTaskStatus(id, status),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: taskKeys.detail(data.id) });
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
    },
  });
}

/**
 * Hook to assign a task
 */
export function useAssignTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, assignee }: { id: string; assignee: string | null }) =>
      assignTask(id, assignee),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: taskKeys.detail(data.id) });
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
    },
  });
}

/**
 * Hook to add a task activity/comment
 */
export function useAddTaskActivity() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addTaskActivity,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: taskKeys.activities(data.task_id) });
    },
  });
}

/**
 * Hook to move a task to a project
 */
export function useMoveTaskToProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, projectId }: { id: string; projectId: string | null }) =>
      moveTaskToProject(id, projectId),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: taskKeys.detail(data.id) });
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
      if (variables.projectId) {
        queryClient.invalidateQueries({ queryKey: taskKeys.byProject(variables.projectId) });
      }
    },
  });
}

// ============================================================================
// Realtime Hooks
// ============================================================================

/**
 * Hook to subscribe to real-time task updates
 */
export function useTasksRealtime(enabled: boolean = true) {
  const queryClient = useQueryClient();

  React.useEffect(() => {
    if (!enabled) return;

    const unsubscribe = subscribeToTasks((payload) => {
      // Invalidate and refetch tasks on any change
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
      
      if (payload.new?.id) {
        queryClient.invalidateQueries({ queryKey: taskKeys.detail(payload.new.id) });
      }
      if (payload.old?.id) {
        queryClient.invalidateQueries({ queryKey: taskKeys.detail(payload.old.id) });
      }
    });

    return unsubscribe;
  }, [enabled, queryClient]);
}

/**
 * Hook to subscribe to real-time task activities
 */
export function useTaskActivitiesRealtime(taskId: string, enabled: boolean = true) {
  const queryClient = useQueryClient();

  React.useEffect(() => {
    if (!enabled || !taskId) return;

    const unsubscribe = subscribeToTaskActivities(taskId, () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.activities(taskId) });
    });

    return unsubscribe;
  }, [taskId, enabled, queryClient]);
}

// ============================================================================
// Prefetch Functions (for SSR or eager loading)
// ============================================================================

/**
 * Prefetch tasks for SSR
 */
export async function prefetchTasks(queryClient: QueryClient, filters: TaskFilters = {}) {
  await queryClient.prefetchQuery({
    queryKey: taskKeys.list(filters),
    queryFn: () => fetchTasks(filters),
  });
}

/**
 * Prefetch a task for SSR
 */
export async function prefetchTask(queryClient: QueryClient, id: string) {
  await queryClient.prefetchQuery({
    queryKey: taskKeys.detail(id),
    queryFn: () => fetchTaskById(id),
  });
}

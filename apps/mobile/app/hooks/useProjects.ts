// ============================================================================
// Pantheon Mobile - Projects React Query Hooks
// ============================================================================

'use client';

import React from 'react';
import { useQuery, useMutation, useQueryClient, QueryClient } from '@tanstack/react-query';
import {
  supabase,
  subscribeToProjects,
} from '@lib/supabase';
import type {
  Project,
  InsertProject,
  UpdateProject,
  Task,
} from '@lib/supabase';
import type { Json } from '@lib/database.types';

// ============================================================================
// Query Keys
// ============================================================================

export const projectKeys = {
  all: ['projects'] as const,
  lists: () => [...projectKeys.all, 'list'] as const,
  list: (filters: ProjectFilters) => [...projectKeys.lists(), filters] as const,
  details: () => [...projectKeys.all, 'detail'] as const,
  detail: (id: string) => [...projectKeys.details(), id] as const,
  stats: (id: string) => [...projectKeys.detail(id), 'stats'] as const,
  search: (query: string) => [...projectKeys.lists(), 'search', query] as const,
};

// ============================================================================
// Types
// ============================================================================

export interface ProjectFilters {
  status?: Project['status'];
  searchQuery?: string;
}

export interface ProjectWithStats extends Project {
  taskCount: number;
  tasksByStatus: Record<Task['status'], number>;
  completionPercentage: number;
}

export interface ProjectSuggestion {
  id: string;
  name: string;
  description: string | null;
  taskCount: number;
}

// ============================================================================
// Fetch Functions
// ============================================================================

/**
 * Fetch all projects with optional filters
 */
async function fetchProjects(filters: ProjectFilters = {}): Promise<Project[]> {
  let query = supabase.from('projects').select('*');

  if (filters.status) {
    query = query.eq('status', filters.status);
  }

  if (filters.searchQuery) {
    query = query.or(`name.ilike.%${filters.searchQuery}%,description.ilike.%${filters.searchQuery}%`);
  }

  const { data, error } = await query.order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

/**
 * Fetch a single project by ID
 */
async function fetchProjectById(id: string): Promise<Project | null> {
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .eq('id', id)
    .single();

  if (error) throw error;
  return data;
}

/**
 * Fetch project statistics
 */
async function fetchProjectStats(id: string): Promise<ProjectWithStats> {
  // Get project
  const { data: project, error: projectError } = await supabase
    .from('projects')
    .select('*')
    .eq('id', id)
    .single();

  if (projectError) throw projectError;

  // Get task counts
  const { data: tasks, error: tasksError } = await supabase
    .from('tasks')
    .select('status')
    .eq('project_id', id);

  if (tasksError) throw tasksError;

  const taskCount = tasks?.length || 0;
  const tasksByStatus: Record<Task['status'], number> = {
    backlog: 0,
    todo: 0,
    in_progress: 0,
    review: 0,
    done: 0,
  };

  (tasks as { status: Task['status'] }[] | null)?.forEach((task) => {
    tasksByStatus[task.status]++;
  });

  const completedTasks = tasksByStatus.done;
  const completionPercentage = taskCount > 0 ? Math.round((completedTasks / taskCount) * 100) : 0;

  return {
    ...(project as Project),
    taskCount,
    tasksByStatus,
    completionPercentage,
  };
}

/**
 * Search for projects (for auto-suggest)
 */
async function searchProjects(query: string): Promise<ProjectSuggestion[]> {
  const { data, error } = await supabase
    .from('projects')
    .select(`
      id,
      name,
      description,
      tasks:tasks(count)
    `)
    .ilike('name', `%${query}%`)
    .eq('status', 'active')
    .limit(10);

  if (error) throw error;

  return (data || []).map((project: any) => ({
    id: project.id,
    name: project.name,
    description: project.description,
    taskCount: project.tasks?.[0]?.count || 0,
  }));
}

/**
 * Check if a project exists by name
 */
async function checkProjectExists(name: string): Promise<Project | null> {
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .ilike('name', name)
    .single();

  if (error && error.code !== 'PGRST116') throw error; // PGRST116 = no rows
  return data || null;
}

/**
 * Get or create a project
 */
async function getOrCreateProject(
  name: string,
  description?: string
): Promise<Project> {
  // Check if project exists
  const existing = await checkProjectExists(name);
  if (existing) return existing;

  // Create new project
  const { data, error } = await supabase
    .from('projects')
    .insert({
      name,
      description,
      status: 'active',
    })
    .select()
    .single();

  if (error) throw error;
  return data as Project;
}

// ============================================================================
// Mutation Functions
// ============================================================================

/**
 * Create a new project
 */
async function createProject(project: InsertProject): Promise<Project> {
  const { data, error } = await supabase
    .from('projects')
    .insert(project)
    .select()
    .single();

  if (error) throw error;
  return data as Project;
}

/**
 * Update a project
 */
async function updateProject(id: string, updates: UpdateProject): Promise<Project> {
  const { data, error } = await supabase
    .from('projects')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data as Project;
}

/**
 * Delete a project
 */
async function deleteProject(id: string): Promise<void> {
  const { error } = await supabase.from('projects').delete().eq('id', id);
  if (error) throw error;
}

/**
 * Archive a project
 */
async function archiveProject(id: string): Promise<Project> {
  return updateProject(id, { status: 'archived' });
}

/**
 * Reactivate an archived project
 */
async function reactivateProject(id: string): Promise<Project> {
  return updateProject(id, { status: 'active' });
}

// ============================================================================
// React Query Hooks
// ============================================================================

/**
 * Hook to fetch projects with filters
 */
export function useProjects(filters: ProjectFilters = {}) {
  return useQuery({
    queryKey: projectKeys.list(filters),
    queryFn: () => fetchProjects(filters),
  });
}

/**
 * Hook to fetch a single project
 */
export function useProject(id: string) {
  return useQuery({
    queryKey: projectKeys.detail(id),
    queryFn: () => fetchProjectById(id),
    enabled: !!id,
  });
}

/**
 * Hook to fetch project statistics
 */
export function useProjectStats(id: string) {
  return useQuery({
    queryKey: projectKeys.stats(id),
    queryFn: () => fetchProjectStats(id),
    enabled: !!id,
  });
}

/**
 * Hook to search projects (for auto-suggest)
 */
export function useProjectSearch(query: string) {
  return useQuery({
    queryKey: projectKeys.search(query),
    queryFn: () => searchProjects(query),
    enabled: query.length >= 2,
  });
}

/**
 * Hook to check if a project exists
 */
export function useCheckProject(name: string) {
  return useQuery({
    queryKey: [...projectKeys.all, 'check', name],
    queryFn: () => checkProjectExists(name),
    enabled: name.length >= 2,
  });
}

// ============================================================================
// Mutation Hooks
// ============================================================================

/**
 * Hook to create a project
 */
export function useCreateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: projectKeys.lists() });
    },
  });
}

/**
 * Hook to update a project
 */
export function useUpdateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: UpdateProject }) =>
      updateProject(id, updates),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: projectKeys.detail(data.id) });
      queryClient.invalidateQueries({ queryKey: projectKeys.lists() });
    },
  });
}

/**
 * Hook to delete a project
 */
export function useDeleteProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: projectKeys.lists() });
    },
  });
}

/**
 * Hook to archive a project
 */
export function useArchiveProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: archiveProject,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: projectKeys.detail(data.id) });
      queryClient.invalidateQueries({ queryKey: projectKeys.lists() });
    },
  });
}

/**
 * Hook to reactivate a project
 */
export function useReactivateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: reactivateProject,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: projectKeys.detail(data.id) });
      queryClient.invalidateQueries({ queryKey: projectKeys.lists() });
    },
  });
}

/**
 * Hook to get or create a project
 */
export function useGetOrCreateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ name, description }: { name: string; description?: string }) =>
      getOrCreateProject(name, description),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: projectKeys.lists() });
    },
  });
}

// ============================================================================
// Realtime Hooks
// ============================================================================

/**
 * Hook to subscribe to real-time project updates
 */
export function useProjectsRealtime(enabled: boolean = true) {
  const queryClient = useQueryClient();

  React.useEffect(() => {
    if (!enabled) return;

    const unsubscribe = subscribeToProjects((payload) => {
      queryClient.invalidateQueries({ queryKey: projectKeys.lists() });

      if (payload.new?.id) {
        queryClient.invalidateQueries({ queryKey: projectKeys.detail(payload.new.id) });
      }
      if (payload.old?.id) {
        queryClient.invalidateQueries({ queryKey: projectKeys.detail(payload.old.id) });
      }
    });

    return unsubscribe;
  }, [enabled, queryClient]);
}

// ============================================================================
// Prefetch Functions (for SSR or eager loading)
// ============================================================================

/**
 * Prefetch projects for SSR
 */
export async function prefetchProjects(
  queryClient: QueryClient,
  filters: ProjectFilters = {}
) {
  await queryClient.prefetchQuery({
    queryKey: projectKeys.list(filters),
    queryFn: () => fetchProjects(filters),
  });
}

/**
 * Prefetch a project for SSR
 */
export async function prefetchProject(queryClient: QueryClient, id: string) {
  await queryClient.prefetchQuery({
    queryKey: projectKeys.detail(id),
    queryFn: () => fetchProjectById(id),
  });
}

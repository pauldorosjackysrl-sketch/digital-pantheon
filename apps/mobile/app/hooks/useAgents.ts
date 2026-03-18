// ============================================================================
// Pantheon Mobile - Agents React Query Hooks
// ============================================================================

'use client';

import React from 'react';
import { useQuery, useMutation, useQueryClient, QueryClient } from '@tanstack/react-query';
import {
  supabase,
  subscribeToAgents,
} from '@lib/supabase';
import type {
  Agent,
} from '@lib/supabase';

// ============================================================================
// Query Keys
// ============================================================================

export const agentKeys = {
  all: ['agents'] as const,
  lists: () => [...agentKeys.all, 'list'] as const,
  list: (filters: AgentFilters) => [...agentKeys.lists(), filters] as const,
  details: () => [...agentKeys.all, 'detail'] as const,
  detail: (id: string) => [...agentKeys.details(), id] as const,
  detailByName: (name: string) => [...agentKeys.details(), 'name', name] as const,
};

// ============================================================================
// Types
// ============================================================================

export interface AgentFilters {
  status?: Agent['status'];
  capability?: string;
}

export interface AgentWithTask extends Agent {
  current_task: {
    id: string;
    title: string;
    status: string;
  } | null;
}

// ============================================================================
// Fetch Functions
// ============================================================================

/**
 * Fetch all agents with optional filters
 */
async function fetchAgents(filters: AgentFilters = {}): Promise<AgentWithTask[]> {
  let query = supabase.from('agents').select(`
    *,
    current_task:tasks!current_task_id(id, title, status)
  `);

  if (filters.status) {
    query = query.eq('status', filters.status);
  }

  if (filters.capability) {
    query = query.contains('capabilities', [filters.capability]);
  }

  const { data, error } = await query.order('name');

  if (error) throw error;
  return (data || []) as AgentWithTask[];
}

/**
 * Fetch a single agent by ID
 */
async function fetchAgentById(id: string): Promise<AgentWithTask | null> {
  const { data, error } = await supabase
    .from('agents')
    .select(`
      *,
      current_task:tasks!current_task_id(id, title, status)
    `)
    .eq('id', id)
    .single();

  if (error) throw error;
  return data as AgentWithTask | null;
}

/**
 * Fetch a single agent by name
 */
async function fetchAgentByName(name: string): Promise<AgentWithTask | null> {
  const { data, error } = await supabase
    .from('agents')
    .select(`
      *,
      current_task:tasks!current_task_id(id, title, status)
    `)
    .eq('name', name)
    .single();

  if (error) throw error;
  return data as AgentWithTask | null;
}

/**
 * Update agent status
 */
async function updateAgentStatus(
  id: string,
  status: Agent['status']
): Promise<Agent> {
  const { data, error } = await supabase
    .from('agents')
    .update({ status })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data as Agent;
}

/**
 * Update agent current task
 */
async function updateAgentCurrentTask(
  agentName: string,
  taskId: string | null
): Promise<Agent> {
  const { data, error } = await supabase
    .from('agents')
    .update({ current_task_id: taskId })
    .eq('name', agentName)
    .select()
    .single();

  if (error) throw error;
  return data as Agent;
}

// ============================================================================
// React Query Hooks
// ============================================================================

/**
 * Hook to fetch all agents
 */
export function useAgents(filters: AgentFilters = {}) {
  return useQuery({
    queryKey: agentKeys.list(filters),
    queryFn: () => fetchAgents(filters),
  });
}

/**
 * Hook to fetch a single agent by ID
 */
export function useAgent(id: string) {
  return useQuery({
    queryKey: agentKeys.detail(id),
    queryFn: () => fetchAgentById(id),
    enabled: !!id,
  });
}

/**
 * Hook to fetch a single agent by name
 */
export function useAgentByName(name: string) {
  return useQuery({
    queryKey: agentKeys.detailByName(name),
    queryFn: () => fetchAgentByName(name),
    enabled: !!name,
  });
}

// ============================================================================
// Mutation Hooks
// ============================================================================

/**
 * Hook to update agent status
 */
export function useUpdateAgentStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: Agent['status'] }) =>
      updateAgentStatus(id, status),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: agentKeys.detail(data.id) });
      queryClient.invalidateQueries({ queryKey: agentKeys.lists() });
    },
  });
}

/**
 * Hook to update agent current task
 */
export function useUpdateAgentCurrentTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      agentName,
      taskId,
    }: {
      agentName: string;
      taskId: string | null;
    }) => updateAgentCurrentTask(agentName, taskId),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: agentKeys.detailByName(data.name) });
      queryClient.invalidateQueries({ queryKey: agentKeys.lists() });
    },
  });
}

// ============================================================================
// Realtime Hooks
// ============================================================================

/**
 * Hook to subscribe to real-time agent updates
 */
export function useAgentsRealtime(enabled: boolean = true) {
  const queryClient = useQueryClient();

  React.useEffect(() => {
    if (!enabled) return;

    const unsubscribe = subscribeToAgents((payload) => {
      queryClient.invalidateQueries({ queryKey: agentKeys.lists() });

      if (payload.new?.id) {
        queryClient.invalidateQueries({ queryKey: agentKeys.detail(payload.new.id) });
      }
      if (payload.old?.id) {
        queryClient.invalidateQueries({ queryKey: agentKeys.detail(payload.old.id) });
      }
    });

    return unsubscribe;
  }, [enabled, queryClient]);
}

// ============================================================================
// Prefetch Functions (for SSR or eager loading)
// ============================================================================

/**
 * Prefetch agents for SSR
 */
export async function prefetchAgents(
  queryClient: QueryClient,
  filters: AgentFilters = {}
) {
  await queryClient.prefetchQuery({
    queryKey: agentKeys.list(filters),
    queryFn: () => fetchAgents(filters),
  });
}

/**
 * Prefetch an agent for SSR
 */
export async function prefetchAgent(queryClient: QueryClient, id: string) {
  await queryClient.prefetchQuery({
    queryKey: agentKeys.detail(id),
    queryFn: () => fetchAgentById(id),
  });
}

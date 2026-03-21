// @ts-nocheck
// ============================================================================
// Task Allocator - Assigns tasks to available agents based on capability
// ============================================================================

import { supabase } from '@/lib/supabase';
import {
  type FactoryTask,
  type FactoryAgentWorkload,
  type TaskAssignmentResult,
  WorkflowEngineError,
} from './types';

/**
 * Assign a task to the most suitable available agent
 * @param taskId - The ID of the task to assign
 * @returns TaskAssignmentResult with success status and agent assignment
 */
export async function assignTaskToAgent(taskId: string): Promise<TaskAssignmentResult> {
  try {
    // Fetch the task details
    const { data: task, error: taskError } = await supabase
      .from('factory_tasks')
      .select('*')
      .eq('id', taskId)
      .single();

    if (taskError) {
      throw new WorkflowEngineError(
        `Failed to fetch task: ${taskError.message}`,
        'TASK_FETCH_ERROR',
        { taskId, error: taskError }
      );
    }

    if (!task) {
      throw new WorkflowEngineError(
        `Task not found: ${taskId}`,
        'TASK_NOT_FOUND',
        { taskId }
      );
    }

    const factoryTask = task as FactoryTask;

    // Check if task is already assigned
    if (factoryTask.assigned_agent_id) {
      return {
        success: true,
        taskId,
        agentId: factoryTask.assigned_agent_id,
      };
    }

    // Check if task has unmet dependencies
    if (factoryTask.dependencies && factoryTask.dependencies.length > 0) {
      const { data: dependencies, error: depError } = await supabase
        .from('factory_tasks')
        .select('id, status')
        .in('id', factoryTask.dependencies);

      if (depError) {
        throw new WorkflowEngineError(
          `Failed to fetch dependencies: ${depError.message}`,
          'DEPENDENCY_FETCH_ERROR',
          { taskId, error: depError }
        );
      }

      const incompleteDependencies = dependencies?.filter(
        (dep) => dep.status !== 'completed'
      ) || [];

      if (incompleteDependencies.length > 0) {
        throw new WorkflowEngineError(
          `Task has incomplete dependencies`,
          'INCOMPLETE_DEPENDENCIES',
          { 
            taskId, 
            incompleteDependencies: incompleteDependencies.map(d => d.id) 
          }
        );
      }
    }

    // Find available agents with matching capabilities
    const { data: availableAgents, error: agentError } = await supabase
      .from('factory_agent_workload')
      .select('*')
      .eq('status', 'available')
      .lt('active_tasks_count', supabase.rpc('get_max_concurrent_tasks'))
      .order('active_tasks_count', { ascending: true })
      .order('total_tasks_completed', { ascending: false });

    if (agentError) {
      throw new WorkflowEngineError(
        `Failed to fetch available agents: ${agentError.message}`,
        'AGENT_FETCH_ERROR',
        { taskId, error: agentError }
      );
    }

    if (!availableAgents || availableAgents.length === 0) {
      throw new WorkflowEngineError(
        'No available agents found',
        'NO_AVAILABLE_AGENTS',
        { taskId, agentType: factoryTask.agent_type }
      );
    }

    // Score agents based on capability match
    const scoredAgents = (availableAgents as FactoryAgentWorkload[]).map((agent) => {
      let score = 0;

      // Exact agent type match gets highest score
      if (agent.agent_type === factoryTask.agent_type) {
        score += 100;
      }

      // Capability overlap
      const taskCapabilities = factoryTask.agent_type.toLowerCase().split(',').map(c => c.trim());
      const matchingCapabilities = agent.capabilities.filter(cap =>
        taskCapabilities.some(tc => cap.toLowerCase().includes(tc) || tc.includes(cap.toLowerCase()))
      );
      score += matchingCapabilities.length * 10;

      // Prefer agents with fewer active tasks
      score -= agent.active_tasks_count * 5;

      // Prefer agents with higher success rate
      const totalTasks = agent.total_tasks_completed + agent.total_tasks_failed;
      if (totalTasks > 0) {
        const successRate = agent.total_tasks_completed / totalTasks;
        score += successRate * 20;
      }

      return { agent, score };
    });

    // Sort by score (highest first)
    scoredAgents.sort((a, b) => b.score - a.score);

    // Select the best agent
    const selectedAgent = scoredAgents[0].agent;

    // Update task with agent assignment
    const { error: updateError } = await supabase
      .from('factory_tasks')
      //@ts-ignore
    .update({
        assigned_agent_id: selectedAgent.agent_id,
        status: 'ready',
        updated_at: new Date().toISOString(),
      })
      .eq('id', taskId);

    if (updateError) {
      throw new WorkflowEngineError(
        `Failed to update task assignment: ${updateError.message}`,
        'TASK_UPDATE_ERROR',
        { taskId, agentId: selectedAgent.agent_id, error: updateError }
      );
    }

    // Update agent workload
    const { error: workloadError } = await supabase
      .from('factory_agent_workload')
      //@ts-ignore
    .update({
        current_task_id: taskId,
        status: 'busy',
        active_tasks_count: selectedAgent.active_tasks_count + 1,
        updated_at: new Date().toISOString(),
      })
      .eq('id', selectedAgent.id);

    if (workloadError) {
      // Attempt to rollback task assignment
      await supabase
        .from('factory_tasks')
        //@ts-ignore
    .update({
          assigned_agent_id: null,
          status: 'pending',
          updated_at: new Date().toISOString(),
        })
        .eq('id', taskId);

      throw new WorkflowEngineError(
        `Failed to update agent workload: ${workloadError.message}`,
        'WORKLOAD_UPDATE_ERROR',
        { taskId, agentId: selectedAgent.agent_id, error: workloadError }
      );
    }

    return {
      success: true,
      taskId,
      agentId: selectedAgent.agent_id,
    };

  } catch (error) {
    if (error instanceof WorkflowEngineError) {
      return {
        success: false,
        taskId,
        error: error.message,
      };
    }

    return {
      success: false,
      taskId,
      error: error instanceof Error ? error.message : 'Unknown error during task assignment',
    };
  }
}

/**
 * Get the current assignment for a task
 * @param taskId - The ID of the task
 * @returns The assigned agent ID or null
 */
export async function getTaskAssignment(taskId: string): Promise<string | null> {
  try {
    const { data, error } = await supabase
      .from('factory_tasks')
      .select('assigned_agent_id')
      .eq('id', taskId)
      .single();

    if (error || !data) {
      return null;
    }

    return data.assigned_agent_id;
  } catch {
    return null;
  }
}

/**
 * Release a task assignment from an agent
 * @param taskId - The ID of the task
 * @returns True if successfully released
 */
export async function releaseTaskAssignment(taskId: string): Promise<boolean> {
  try {
    const { data: task } = await supabase
      .from('factory_tasks')
      .select('assigned_agent_id')
      .eq('id', taskId)
      .single();

    if (!task?.assigned_agent_id) {
      return true;
    }

    // Update agent workload
    const { data: agentWorkload } = await supabase
      .from('factory_agent_workload')
      .select('id, active_tasks_count')
      .eq('agent_id', task.assigned_agent_id)
      .single();

    if (agentWorkload) {
      await supabase
        .from('factory_agent_workload')
        //@ts-ignore
    .update({
          current_task_id: null,
          status: agentWorkload.active_tasks_count <= 1 ? 'available' : 'busy',
          active_tasks_count: Math.max(0, agentWorkload.active_tasks_count - 1),
          updated_at: new Date().toISOString(),
        })
        .eq('id', agentWorkload.id);
    }

    // Update task
    await supabase
      .from('factory_tasks')
      //@ts-ignore
    .update({
        assigned_agent_id: null,
        status: 'pending',
        updated_at: new Date().toISOString(),
      })
      .eq('id', taskId);

    return true;
  } catch {
    return false;
  }
}

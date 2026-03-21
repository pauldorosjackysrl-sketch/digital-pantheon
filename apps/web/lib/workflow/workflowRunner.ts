// @ts-nocheck
// ============================================================================
// Workflow Runner - Polls and executes ready tasks
// ============================================================================

import { supabase } from '@/lib/supabase';
import {
  type FactoryTask,
  type FactoryFileLock,
  WorkflowEngineError,
} from './types';
import { assignTaskToAgent } from './taskAllocator';
import { acquireFileLock, checkFileLock, cleanupExpiredLocks } from './fileLockManager';
import { spawnAgentForTask } from './agentSpawner';

/**
 * Execute all tasks that are ready to run
 * Polls for pending tasks with no dependencies and assigns them to agents
 * @returns Summary of execution results
 */
export async function executeReadyTasks(): Promise<{
  processed: number;
  assigned: number;
  started: number;
  failed: number;
  errors: string[];
}> {
  const results = {
    processed: 0,
    assigned: 0,
    started: 0,
    failed: 0,
    errors: [] as string[],
  };

  try {
    // Clean up expired locks first
    const cleanedLocks = await cleanupExpiredLocks();
    if (cleanedLocks > 0) {
      console.log(`Cleaned up ${cleanedLocks} expired file locks`);
    }

    // Fetch all pending tasks
    const { data: pendingTasks, error: fetchError } = await supabase
      .from('factory_tasks')
      .select('*')
      .eq('status', 'pending')
      .order('priority', { ascending: false })
      .order('created_at', { ascending: true });

    if (fetchError) {
      throw new WorkflowEngineError(
        `Failed to fetch pending tasks: ${fetchError.message}`,
        'TASK_FETCH_ERROR',
        { error: fetchError }
      );
    }

    if (!pendingTasks || pendingTasks.length === 0) {
      return results;
    }

    console.log(`Found ${pendingTasks.length} pending tasks`);

    // Process each task
    for (const task of pendingTasks as FactoryTask[]) {
      results.processed++;

      try {
        // Check if task has unmet dependencies
        if (task.dependencies && task.dependencies.length > 0) {
          const { data: dependencies, error: depError } = await supabase
            .from('factory_tasks')
            .select('id, status')
            .in('id', task.dependencies);

          if (depError) {
            results.errors.push(`Task ${task.id}: Failed to check dependencies - ${depError.message}`);
            results.failed++;
            continue;
          }

          const incompleteDeps = dependencies?.filter(
            (dep) => !['completed', 'cancelled'].includes(dep.status)
          ) || [];

          if (incompleteDeps.length > 0) {
            console.log(`Task ${task.id} has ${incompleteDeps.length} incomplete dependencies, skipping`);
            continue;
          }
        }

        // Check file locks for tasks with file_scope
        if (task.file_scope && task.file_scope.length > 0) {
          let hasConflict = false;

          for (const filePath of task.file_scope) {
            const { locked, lock } = await checkFileLock(filePath);

            if (locked && lock && lock.task_id !== task.id) {
              console.log(`Task ${task.id} has file conflict on ${filePath} with task ${lock.task_id}`);
              hasConflict = true;
              break;
            }
          }

          if (hasConflict) {
            console.log(`Task ${task.id} has file conflicts, skipping for now`);
            continue;
          }
        }

        // Assign task to agent if not already assigned
        if (!task.assigned_agent_id) {
          console.log(`Assigning task ${task.id} to agent...`);
          const assignment = await assignTaskToAgent(task.id);

          if (!assignment.success) {
            results.errors.push(`Task ${task.id}: Assignment failed - ${assignment.error}`);
            results.failed++;
            continue;
          }

          results.assigned++;
          console.log(`Task ${task.id} assigned to agent ${assignment.agentId}`);
        }

        // Acquire file locks for the task
        if (task.file_scope && task.file_scope.length > 0 && task.assigned_agent_id) {
          for (const filePath of task.file_scope) {
            const lockResult = await acquireFileLock(filePath, task.id, task.assigned_agent_id);

            if (!lockResult.success) {
              console.log(`Task ${task.id}: Failed to acquire lock on ${filePath} - ${lockResult.error}`);
              // Continue anyway - the lock might already be held by this task
            }
          }
        }

        // Spawn agent for the task
        console.log(`Spawning agent for task ${task.id}...`);
        const spawnResult = await spawnAgentForTask(task.id);

        if (!spawnResult.success) {
          results.errors.push(`Task ${task.id}: Spawn failed - ${spawnResult.error}`);
          results.failed++;
          continue;
        }

        results.started++;
        console.log(`Task ${task.id} started with session ${spawnResult.sessionId}`);

      } catch (taskError) {
        const errorMessage = taskError instanceof Error ? taskError.message : 'Unknown error';
        results.errors.push(`Task ${task.id}: ${errorMessage}`);
        results.failed++;

        // Update task status to failed
        await supabase
          .from('factory_tasks')
          //@ts-ignore
    .update({
            status: 'failed',
            error_message: errorMessage,
            updated_at: new Date().toISOString(),
          })
          .eq('id', task.id);
      }
    }

    console.log(`Workflow execution complete: ${results.started} started, ${results.failed} failed`);
    return results;

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    results.errors.push(`Workflow error: ${errorMessage}`);
    return results;
  }
}

/**
 * Get a summary of current workflow state
 * @returns Summary of task counts by status
 */
export async function getWorkflowSummary(): Promise<{
  pending: number;
  ready: number;
  in_progress: number;
  completed: number;
  failed: number;
  cancelled: number;
  total: number;
}> {
  try {
    const { data: tasks, error } = await supabase
      .from('factory_tasks')
      .select('status');

    if (error || !tasks) {
      return {
        pending: 0,
        ready: 0,
        in_progress: 0,
        completed: 0,
        failed: 0,
        cancelled: 0,
        total: 0,
      };
    }

    const summary = {
      pending: 0,
      ready: 0,
      in_progress: 0,
      completed: 0,
      failed: 0,
      cancelled: 0,
      total: tasks.length,
    };

    for (const task of tasks as { status: string }[]) {
      if (summary[task.status as keyof typeof summary] !== undefined) {
        summary[task.status as keyof typeof summary]++;
      }
    }

    return summary;

  } catch {
    return {
      pending: 0,
      ready: 0,
      in_progress: 0,
      completed: 0,
      failed: 0,
      cancelled: 0,
      total: 0,
    };
  }
}

/**
 * Retry a failed task
 * @param taskId - The ID of the task to retry
 * @returns True if successfully queued for retry
 */
export async function retryTask(taskId: string): Promise<boolean> {
  try {
    const { data: task, error } = await supabase
      .from('factory_tasks')
      .select('*')
      .eq('id', taskId)
      .single();

    if (error || !task) {
      return false;
    }

    // Only retry failed or cancelled tasks
    if (!['failed', 'cancelled'].includes(task.status)) {
      return false;
    }

    // Reset task status
    const { error: updateError } = await supabase
      .from('factory_tasks')
      //@ts-ignore
    .update({
        status: 'pending',
        assigned_agent_id: null,
        error_message: null,
        started_at: null,
        completed_at: null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', taskId);

    if (updateError) {
      return false;
    }

    // Release any existing file locks for this task
    const { data: locks } = await supabase
      .from('factory_file_locks')
      .select('file_path')
      .eq('task_id', taskId)
      .eq('status', 'locked');

    if (locks && locks.length > 0) {
      for (const lock of locks) {
        await supabase
          .from('factory_file_locks')
          //@ts-ignore
    .update({
            status: 'released',
            released_at: new Date().toISOString(),
          })
          .eq('task_id', taskId)
          .eq('file_path', lock.file_path);
      }
    }

    return true;

  } catch {
    return false;
  }
}

/**
 * Cancel a pending or ready task
 * @param taskId - The ID of the task to cancel
 * @returns True if successfully cancelled
 */
export async function cancelTask(taskId: string): Promise<boolean> {
  try {
    const { data: task, error } = await supabase
      .from('factory_tasks')
      .select('status, assigned_agent_id')
      .eq('id', taskId)
      .single();

    if (error || !task) {
      return false;
    }

    // Can only cancel pending or ready tasks
    if (!['pending', 'ready'].includes(task.status)) {
      return false;
    }

    // Update task status
    const { error: updateError } = await supabase
      .from('factory_tasks')
      //@ts-ignore
    .update({
        status: 'cancelled',
        updated_at: new Date().toISOString(),
      })
      .eq('id', taskId);

    if (updateError) {
      return false;
    }

    // Release agent assignment if any
    if (task.assigned_agent_id) {
      await supabase
        .from('factory_agent_workload')
        //@ts-ignore
    .update({
          current_task_id: null,
          status: 'available',
          updated_at: new Date().toISOString(),
        })
        .eq('agent_id', task.assigned_agent_id);
    }

    // Release file locks
    await supabase
      .from('factory_file_locks')
      //@ts-ignore
    .update({
        status: 'released',
        released_at: new Date().toISOString(),
      })
      .eq('task_id', taskId)
      .eq('status', 'locked');

    return true;

  } catch {
    return false;
  }
}

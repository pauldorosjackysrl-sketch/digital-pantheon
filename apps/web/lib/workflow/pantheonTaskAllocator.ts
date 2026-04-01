// ============================================================================
// Pantheon Task Allocator - Production Task Allocation
// ============================================================================
// Replaces factory_task-based allocation with canonical tasks table
// Aligns with Pantheon Doctrine:
// - Zeus orchestrates, specialists execute
// - Explicit project paths required
// - 6-stage workflow enforcement
// ============================================================================

import { createServerSupabase } from '@/lib/db/server';
import type { Task, Subtask } from '@/types/tasks';
import {
  pantheonAgentRouting,
  matchTaskToAgent,
  validateProjectPath,
  buildExecutionContext,
  recordExecutionAttempt,
  type PantheonAgentId,
} from './pantheonTaskRouter';

// File lock types
export interface FileLockResult {
  success: boolean;
  lockId?: string;
  filePath: string;
  error?: string;
  conflictingTaskId?: string;
  conflictingAgentId?: string;
}

// Task assignment result
export interface TaskAssignmentResult {
  success: boolean;
  taskId: string;
  agentId?: string;
  error?: string;
  reason?: string;
}

/**
 * Check for conflicting file locks before task assignment
 */
export async function checkFileConflicts(
  filePaths: string[],
  excludeTaskId?: string
): Promise<Array<{ filePath: string; taskId: string; agentId: string; lockedAt: string }>> {
  try {
    const supabase = createServerSupabase();
    const { data: locks, error } = await supabase
      .from('task_file_locks')
      .select('*')
      .in('file_path', filePaths)
      .gt('expires_at', new Date().toISOString());

    if (error || !locks) {
      return [];
    }

    return locks
      .filter(lock => lock.task_id !== excludeTaskId)
      .map(lock => ({
        filePath: lock.file_path,
        taskId: lock.task_id,
        agentId: lock.agent_id,
        lockedAt: lock.locked_at,
      }));
  } catch {
    return [];
  }
}

/**
 * Acquire file locks for a task
 */
export async function acquireFileLocks(
  taskId: string,
  agentId: string,
  filePaths: string[],
  durationMinutes = 60
): Promise<FileLockResult[]> {
  const supabase = createServerSupabase();
  const results: FileLockResult[] = [];
  const expiresAt = new Date();
  expiresAt.setMinutes(expiresAt.getMinutes() + durationMinutes);

  for (const filePath of filePaths) {
    try {
      // Check for existing lock
      const conflicts = await checkFileConflicts([filePath], taskId);
      if (conflicts.length > 0) {
        const conflict = conflicts[0];
        results.push({
          success: false,
          filePath,
          error: `File locked by ${conflict.agentId} for task ${conflict.taskId}`,
          conflictingTaskId: conflict.taskId,
          conflictingAgentId: conflict.agentId,
        });
        continue;
      }

      // Acquire lock
      const { data: lock, error } = await supabase
        .from('task_file_locks')
        .insert({
          file_path: filePath,
          task_id: taskId,
          agent_id: agentId,
          expires_at: expiresAt.toISOString(),
          metadata: { acquiredAt: new Date().toISOString() },
        })
        .select()
        .single();

      if (error) {
        results.push({
          success: false,
          filePath,
          error: error.message,
        });
      } else {
        results.push({
          success: true,
          lockId: lock.id,
          filePath,
        });
      }
    } catch (error) {
      results.push({
        success: false,
        filePath,
        error: error instanceof Error ? error.message : 'Unknown error acquiring lock',
      });
    }
  }

  return results;
}

/**
 * Release file locks for a task
 */
export async function releaseFileLocks(
  taskId: string,
  filePaths?: string[]
): Promise<boolean> {
  try {
    const supabase = createServerSupabase();
    let query = supabase
      .from('task_file_locks')
      .delete()
      .eq('task_id', taskId);

    if (filePaths && filePaths.length > 0) {
      query = query.in('file_path', filePaths);
    }

    const { error } = await query;

    if (error) {
      console.error('Failed to release file locks:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error releasing file locks:', error);
    return false;
  }
}

/**
 * Extend file lock duration
 */
export async function extendFileLocks(
  taskId: string,
  additionalMinutes = 30
): Promise<boolean> {
  try {
    const supabase = createServerSupabase();
    const { data: locks, error: fetchError } = await supabase
      .from('task_file_locks')
      .select('*')
      .eq('task_id', taskId);

    if (fetchError || !locks) {
      return false;
    }

    for (const lock of locks) {
      const currentExpiry = new Date(lock.expires_at);
      const newExpiry = new Date(currentExpiry.getTime() + additionalMinutes * 60000);

      await supabase
        .from('task_file_locks')
        .update({ expires_at: newExpiry.toISOString() })
        .eq('id', lock.id);
    }

    return true;
  } catch (error) {
    console.error('Error extending file locks:', error);
    return false;
  }
}

/**
 * Assign a task to the best available agent based on Pantheon routing
 */
export async function assignTaskToAgent(taskId: string): Promise<TaskAssignmentResult> {
  const supabase = createServerSupabase();

  try {
    // Fetch the task details
    const { data: task, error: taskError } = await supabase
      .from('tasks')
      .select('*')
      .eq('id', taskId)
      .single();

    if (taskError || !task) {
      return {
        success: false,
        taskId,
        error: `Task not found: ${taskError?.message || 'Unknown error'}`,
      };
    }

    // Validate project path is set
    const projectValidation = validateProjectPath(task.metadata?.project);
    if (!projectValidation.valid) {
      return {
        success: false,
        taskId,
        error: projectValidation.error,
      };
    }

    // Check if already assigned
    if (task.assignee) {
      return {
        success: true,
        taskId,
        agentId: task.assignee,
        reason: 'Task already assigned',
      };
    }

    // Use Pantheon routing to find best agent
    const routing = matchTaskToAgent(task.title, task.description || '');
    const agentId = routing.agent;

    // Update task with assignment
    const { error: updateError } = await supabase
      .from('tasks')
      .update({
        assignee: agentId,
        status: 'todo', // Move to Blessed stage
        metadata: {
          ...task.metadata,
          assignedAt: new Date().toISOString(),
          assignedBy: 'pantheon-router',
          routingConfidence: routing.confidence,
          routingReason: routing.reason,
        },
      })
      .eq('id', taskId);

    if (updateError) {
      return {
        success: false,
        taskId,
        error: `Failed to update task: ${updateError.message}`,
      };
    }

    // Log assignment activity
    await supabase.from('task_activities').insert({
      task_id: taskId,
      agent_id: agentId,
      action: 'assigned',
      message: `Task auto-assigned to ${agentId} by Pantheon router`,
      metadata: {
        confidence: routing.confidence,
        reason: routing.reason,
        project: projectValidation.normalized,
      },
    });

    return {
      success: true,
      taskId,
      agentId,
      reason: routing.reason,
    };

  } catch (error) {
    return {
      success: false,
      taskId,
      error: error instanceof Error ? error.message : 'Unknown error during assignment',
    };
  }
}

/**
 * Reassign a task to a different agent
 */
export async function reassignTask(
  taskId: string,
  newAgentId: PantheonAgentId,
  reason: string
): Promise<TaskAssignmentResult> {
  const supabase = createServerSupabase();

  try {
    const { data: task } = await supabase
      .from('tasks')
      .select('*')
      .eq('id', taskId)
      .single();

    if (!task) {
      return {
        success: false,
        taskId,
        error: 'Task not found',
      };
    }

    const oldAgent = task.assignee;

    const { error } = await supabase
      .from('tasks')
      .update({
        assignee: newAgentId,
        metadata: {
          ...task.metadata,
          reassignedAt: new Date().toISOString(),
          reassignedBy: 'pantheon-router',
          reassignedFrom: oldAgent,
          reassignReason: reason,
        },
      })
      .eq('id', taskId);

    if (error) {
      return {
        success: false,
        taskId,
        error: `Failed to reassign: ${error.message}`,
      };
    }

    // Log reassignment
    await supabase.from('task_activities').insert({
      task_id: taskId,
      agent_id: newAgentId,
      action: 'reassigned',
      message: `Task reassigned from ${oldAgent || 'unassigned'} to ${newAgentId}: ${reason}`,
      metadata: { from: oldAgent, to: newAgentId, reason },
    });

    return {
      success: true,
      taskId,
      agentId: newAgentId,
      reason,
    };

  } catch (error) {
    return {
      success: false,
      taskId,
      error: error instanceof Error ? error.message : 'Unknown error during reassignment',
    };
  }
}

/**
 * Get current assignment for a task
 */
export async function getTaskAssignment(taskId: string): Promise<string | null> {
  try {
    const supabase = createServerSupabase();
    const { data, error } = await supabase
      .from('tasks')
      .select('assignee')
      .eq('id', taskId)
      .single();

    if (error || !data) {
      return null;
    }

    return data.assignee;
  } catch {
    return null;
  }
}

/**
 * Release task assignment
 */
export async function releaseTaskAssignment(taskId: string): Promise<boolean> {
  try {
    const supabase = createServerSupabase();

    const { data: task } = await supabase
      .from('tasks')
      .select('assignee')
      .eq('id', taskId)
      .single();

    if (!task?.assignee) {
      return true;
    }

    // Release any file locks
    await releaseFileLocks(taskId);

    // Update task
    await supabase
      .from('tasks')
      .update({
        assignee: null,
        status: 'backlog',
        metadata: {
          unassignedAt: new Date().toISOString(),
          previousAssignee: task.assignee,
        },
      })
      .eq('id', taskId);

    return true;
  } catch (error) {
    console.error('Error releasing task assignment:', error);
    return false;
  }
}

/**
 * Execute a task with full context
 */
export async function executeTask(
  taskId: string,
  agentId: PantheonAgentId,
  spawnFn: (agent: string, prompt: string) => Promise<{ success: boolean; message: string }>
): Promise<{
  success: boolean;
  executionId?: string;
  error?: string;
}> {
  const supabase = createServerSupabase();

  try {
    // Fetch task with subtasks
    const { data: task } = await supabase
      .from('tasks')
      .select('*')
      .eq('id', taskId)
      .single();

    if (!task) {
      return { success: false, error: 'Task not found' };
    }

    // Validate project path
    const projectValidation = validateProjectPath(task.metadata?.project);
    if (!projectValidation.valid) {
      return { success: false, error: projectValidation.error };
    }

    // Fetch subtasks
    const { data: subtaskData } = await supabase
      .from('tasks')
      .select('*')
      .eq('parent_task_id', taskId);

    const subtasks: Subtask[] = (subtaskData || []).map(st => ({
      id: st.id,
      title: st.title,
      description: st.description || '',
      assignee: st.assignee || '',
      status: st.status as Subtask['status'],
      priority: st.priority as Subtask['priority'],
      parentTaskId: st.parent_task_id!,
      createdAt: st.created_at,
      updatedAt: st.updated_at,
      metadata: st.metadata as Subtask['metadata'],
    }));

    // Build execution context
    const context = buildExecutionContext(
      {
        id: task.id,
        title: task.title,
        description: task.description || '',
        assignee: task.assignee || '',
        priority: task.priority as Task['priority'],
        status: task.status as Task['status'],
        createdAt: task.created_at,
        updatedAt: task.updated_at,
        metadata: task.metadata as Task['metadata'],
      },
      subtasks
    );

    // Build execution prompt
    const executionPrompt = `
# Pantheon Task Execution

${context.context}

## Original Request
${task.description || task.title}

## Project Context
All operations must be within: ${context.projectPath}

## Instructions
1. Analyze the task requirements
2. Plan your approach
3. Execute within the specified project directory
4. Report progress and completion
5. Update task status when done
`;

    // Update status to in_progress
    await supabase
      .from('tasks')
      .update({
        status: 'in_progress',
        metadata: {
          ...task.metadata,
          startedAt: new Date().toISOString(),
          executedBy: agentId,
        },
      })
      .eq('id', taskId);

    // Spawn the agent
    const spawnResult = await spawnFn(agentId, executionPrompt);

    // Record execution result
    await recordExecutionAttempt(taskId, agentId, spawnResult.success, spawnResult.message);

    return {
      success: spawnResult.success,
      executionId: taskId,
      error: spawnResult.success ? undefined : spawnResult.message,
    };

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown execution error';
    await recordExecutionAttempt(taskId, agentId, false, errorMessage);
    return {
      success: false,
      error: errorMessage,
    };
  }
}

// Export Pantheon router utilities
export {
  pantheonAgentRouting,
  matchTaskToAgent,
  validateProjectPath,
  buildExecutionContext,
  recordExecutionAttempt,
};
export type { PantheonAgentId };

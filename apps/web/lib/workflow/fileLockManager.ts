// @ts-nocheck
// ============================================================================
// File Lock Manager - Manages file locks to prevent conflicts
// ============================================================================

import { supabase } from '@/lib/supabase';
import {
  type FactoryFileLock,
  type FileLockResult,
  FileLockStatus,
  WorkflowEngineError,
} from './types';

const LOCK_EXPIRY_MINUTES = 30;

/**
 * Acquire a lock on a file for a specific task
 * @param filePath - The path of the file to lock
 * @param taskId - The ID of the task requesting the lock
 * @param agentId - The ID of the agent requesting the lock
 * @returns FileLockResult with success status and lock details
 */
export async function acquireFileLock(
  filePath: string,
  taskId: string,
  agentId: string
): Promise<FileLockResult> {
  try {
    // Check for existing locks on this file
    const { data: existingLocks, error: checkError } = await supabase
      .from('factory_file_locks')
      .select('*')
      .eq('file_path', filePath)
      .in('status', ['locked'])
      .order('acquired_at', { ascending: false });

    if (checkError) {
      throw new WorkflowEngineError(
        `Failed to check existing locks: ${checkError.message}`,
        'LOCK_CHECK_ERROR',
        { filePath, taskId, error: checkError }
      );
    }

    // Clean up expired locks
    const now = new Date();
    const expiredLocks = (existingLocks as FactoryFileLock[] || []).filter(
      (lock) => new Date(lock.expires_at) < now
    );

    for (const expiredLock of expiredLocks) {
      await supabase
        .from('factory_file_locks')
        //@ts-ignore
    .update({
          status: 'expired' as FileLockStatus,
          released_at: now.toISOString(),
        })
        .eq('id', expiredLock.id);
    }

    // Check for active conflicts (non-expired locks from other tasks)
    const activeLocks = (existingLocks as FactoryFileLock[] || []).filter(
      (lock) => new Date(lock.expires_at) >= now && lock.task_id !== taskId
    );

    if (activeLocks.length > 0) {
      const conflictingLock = activeLocks[0];
      return {
        success: false,
        filePath,
        error: `File is locked by another task`,
        conflictingTaskId: conflictingLock.task_id,
        conflictingAgentId: conflictingLock.agent_id,
      };
    }

    // Check if this task already has a lock on this file
    const existingTaskLock = (existingLocks as FactoryFileLock[] || []).find(
      (lock) => lock.task_id === taskId
    );

    if (existingTaskLock) {
      // Extend the existing lock
      const newExpiry = new Date();
      newExpiry.setMinutes(newExpiry.getMinutes() + LOCK_EXPIRY_MINUTES);

      const { data: updatedLock, error: updateError } = await supabase
        .from('factory_file_locks')
        //@ts-ignore
    .update({
          expires_at: newExpiry.toISOString(),
          updated_at: now.toISOString(),
        })
        .eq('id', existingTaskLock.id)
        .select()
        .single();

      if (updateError) {
        throw new WorkflowEngineError(
          `Failed to extend lock: ${updateError.message}`,
          'LOCK_EXTEND_ERROR',
          { filePath, taskId, error: updateError }
        );
      }

      return {
        success: true,
        lockId: updatedLock.id,
        filePath,
      };
    }

    // Create new lock
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + LOCK_EXPIRY_MINUTES);

    const { data: newLock, error: insertError } = await supabase
      .from('factory_file_locks')
      .insert({
        file_path: filePath,
        task_id: taskId,
        agent_id: agentId,
        status: 'locked' as FileLockStatus,
        acquired_at: now.toISOString(),
        expires_at: expiresAt.toISOString(),
        released_at: null,
      })
      .select()
      .single();

    if (insertError) {
      throw new WorkflowEngineError(
        `Failed to create lock: ${insertError.message}`,
        'LOCK_CREATE_ERROR',
        { filePath, taskId, error: insertError }
      );
    }

    return {
      success: true,
      lockId: newLock.id,
      filePath,
    };

  } catch (error) {
    if (error instanceof WorkflowEngineError) {
      return {
        success: false,
        filePath,
        error: error.message,
      };
    }

    return {
      success: false,
      filePath,
      error: error instanceof Error ? error.message : 'Unknown error during lock acquisition',
    };
  }
}

/**
 * Release a lock on a file
 * @param filePath - The path of the file to unlock
 * @param taskId - Optional task ID to verify the lock owner
 * @returns FileLockResult with success status
 */
export async function releaseFileLock(
  filePath: string,
  taskId?: string
): Promise<FileLockResult> {
  try {
    let query = supabase
      .from('factory_file_locks')
      .select('*')
      .eq('file_path', filePath)
      .eq('status', 'locked' as FileLockStatus);

    if (taskId) {
      query = query.eq('task_id', taskId);
    }

    const { data: locks, error: fetchError } = await query;

    if (fetchError) {
      throw new WorkflowEngineError(
        `Failed to fetch locks: ${fetchError.message}`,
        'LOCK_FETCH_ERROR',
        { filePath, taskId, error: fetchError }
      );
    }

    if (!locks || locks.length === 0) {
      return {
        success: true,
        filePath,
      };
    }

    // Release all matching locks
    const lockIds = locks.map((lock) => lock.id);
    const now = new Date().toISOString();

    const { error: updateError } = await supabase
      .from('factory_file_locks')
      //@ts-ignore
    .update({
        status: 'released' as FileLockStatus,
        released_at: now,
      })
      .in('id', lockIds);

    if (updateError) {
      throw new WorkflowEngineError(
        `Failed to release locks: ${updateError.message}`,
        'LOCK_RELEASE_ERROR',
        { filePath, taskId, error: updateError }
      );
    }

    return {
      success: true,
      filePath,
    };

  } catch (error) {
    if (error instanceof WorkflowEngineError) {
      return {
        success: false,
        filePath,
        error: error.message,
      };
    }

    return {
      success: false,
      filePath,
      error: error instanceof Error ? error.message : 'Unknown error during lock release',
    };
  }
}

/**
 * Check if a file is currently locked
 * @param filePath - The path of the file to check
 * @returns Object with locked status and lock details if locked
 */
export async function checkFileLock(filePath: string): Promise<{
  locked: boolean;
  lock?: FactoryFileLock;
}> {
  try {
    const { data: locks, error } = await supabase
      .from('factory_file_locks')
      .select('*')
      .eq('file_path', filePath)
      .eq('status', 'locked' as FileLockStatus)
      .order('acquired_at', { ascending: false })
      .limit(1);

    if (error || !locks || locks.length === 0) {
      return { locked: false };
    }

    const lock = locks[0] as FactoryFileLock;
    const now = new Date();
    const expiry = new Date(lock.expires_at);

    // Check if lock has expired
    if (expiry < now) {
      // Auto-expire the lock
      await supabase
        .from('factory_file_locks')
        //@ts-ignore
    .update({
          status: 'expired' as FileLockStatus,
          released_at: now.toISOString(),
        })
        .eq('id', lock.id);

      return { locked: false };
    }

    return { locked: true, lock };

  } catch {
    return { locked: false };
  }
}

/**
 * Get all locks for a specific task
 * @param taskId - The ID of the task
 * @returns Array of file locks
 */
export async function getTaskLocks(taskId: string): Promise<FactoryFileLock[]> {
  try {
    const { data: locks, error } = await supabase
      .from('factory_file_locks')
      .select('*')
      .eq('task_id', taskId)
      .eq('status', 'locked' as FileLockStatus);

    if (error || !locks) {
      return [];
    }

    // Filter out expired locks
    const now = new Date();
    const validLocks = (locks as FactoryFileLock[]).filter(
      (lock) => new Date(lock.expires_at) >= now
    );

    return validLocks;

  } catch {
    return [];
  }
}

/**
 * Extend the expiry of an existing lock
 * @param lockId - The ID of the lock to extend
 * @param minutes - Number of minutes to extend (default: 30)
 * @returns True if successfully extended
 */
export async function extendLock(
  lockId: string,
  minutes: number = LOCK_EXPIRY_MINUTES
): Promise<boolean> {
  try {
    const newExpiry = new Date();
    newExpiry.setMinutes(newExpiry.getMinutes() + minutes);

    const { error } = await supabase
      .from('factory_file_locks')
      //@ts-ignore
    .update({
        expires_at: newExpiry.toISOString(),
      })
      .eq('id', lockId)
      .eq('status', 'locked' as FileLockStatus);

    return !error;

  } catch {
    return false;
  }
}

/**
 * Clean up all expired locks in the system
 * @returns Number of locks cleaned up
 */
export async function cleanupExpiredLocks(): Promise<number> {
  try {
    const now = new Date().toISOString();

    const { data: expiredLocks, error: fetchError } = await supabase
      .from('factory_file_locks')
      .select('id')
      .eq('status', 'locked' as FileLockStatus)
      .lt('expires_at', now);

    if (fetchError || !expiredLocks) {
      return 0;
    }

    if (expiredLocks.length === 0) {
      return 0;
    }

    const { error: updateError } = await supabase
      .from('factory_file_locks')
      //@ts-ignore
    .update({
        status: 'expired' as FileLockStatus,
        released_at: now,
      })
      .in(
        'id',
        expiredLocks.map((lock) => lock.id)
      );

    if (updateError) {
      return 0;
    }

    return expiredLocks.length;

  } catch {
    return 0;
  }
}

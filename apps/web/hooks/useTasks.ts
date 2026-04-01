'use client';

import { useEffect, useState, useCallback } from 'react';
import { Task, Subtask } from '@/types/tasks';

interface UseTasksReturn {
  tasks: Task[];
  subtasks: Record<string, Subtask[]>;
  loading: boolean;
  error: string | null;
  staleTaskCount: number;
  createTask: (task: {
    title: string;
    description: string;
    assignee: string;
    priority: 'urgent' | 'high' | 'medium' | 'low';
    project?: string;
  }) => Promise<{ success: boolean; task?: Task; message?: string }>;
  updateTask: (id: string, updates: Partial<Task> & { oldStatus?: string }) => Promise<boolean>;
  deleteTask: (id: string) => Promise<boolean>;
  cleanupStaleTasks: () => Promise<{ success: boolean; count?: number; message?: string }>;
  refresh: () => void;
  setIncludeStale: (include: boolean) => void;
  includeStale: boolean;
}

export function useTasks(pollInterval = 10000): UseTasksReturn {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [subtasks, setSubtasks] = useState<Record<string, Subtask[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [includeStale, setIncludeStale] = useState(false);
  const [staleTaskCount, setStaleTaskCount] = useState(0);

  // Fetch tasks from API
  const fetchTasks = useCallback(async () => {
    try {
      const url = `/api/tasks${includeStale ? '?includeStale=true' : ''}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch tasks');

      const data = await response.json();
      if (data.success) {
        setTasks(data.tasks);
        setSubtasks(data.subtasks);
        // Estimate stale count from total - visible
        const totalTasks = data.tasks.length + (data.staleCount || 0);
        setStaleTaskCount(data.staleCount || 0);
        setError(null);
      } else {
        throw new Error(data.message || 'Failed to fetch tasks');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [includeStale]);

  // Initial fetch
  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // Polling for updates
  useEffect(() => {
    const interval = setInterval(fetchTasks, pollInterval);
    return () => clearInterval(interval);
  }, [fetchTasks, pollInterval]);

  // Create new task
  const createTask = async (taskData: {
    title: string;
    description: string;
    assignee: string;
    priority: 'urgent' | 'high' | 'medium' | 'low';
    project?: string;
  }) => {
    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskData),
      });

      const data = await response.json();

      if (data.success) {
        // Refresh tasks to get the new one
        await fetchTasks();
        return { success: true, task: data.task, message: data.message };
      } else {
        return { success: false, message: data.message };
      }
    } catch (err) {
      return {
        success: false,
        message: err instanceof Error ? err.message : 'Failed to create task'
      };
    }
  };

  // Update task
  const updateTask = async (id: string, updates: Partial<Task> & { oldStatus?: string }) => {
    try {
      const response = await fetch(`/api/tasks?id=${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });

      if (response.ok) {
        await fetchTasks();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  // Delete task
  const deleteTask = async (id: string) => {
    try {
      const response = await fetch(`/api/tasks?id=${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await fetchTasks();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  // Cleanup stale tasks
  const cleanupStaleTasks = async () => {
    try {
      const response = await fetch('/api/tasks/cleanup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      const data = await response.json();

      if (data.success) {
        await fetchTasks();
        return { success: true, count: data.count, message: data.message };
      } else {
        return { success: false, message: data.message };
      }
    } catch (err) {
      return {
        success: false,
        message: err instanceof Error ? err.message : 'Failed to cleanup stale tasks'
      };
    }
  };

  return {
    tasks,
    subtasks,
    loading,
    error,
    staleTaskCount,
    createTask,
    updateTask,
    deleteTask,
    cleanupStaleTasks,
    refresh: fetchTasks,
    setIncludeStale,
    includeStale,
  };
}

'use client';

import { useEffect, useState, useCallback } from 'react';
import { Task, Subtask } from '@/types/tasks';

interface UseTasksReturn {
  tasks: Task[];
  subtasks: Record<string, Subtask[]>;
  loading: boolean;
  error: string | null;
  createTask: (task: {
    title: string;
    description: string;
    assignee: string;
    priority: 'urgent' | 'high' | 'medium' | 'low';
    project?: string;
  }) => Promise<{ success: boolean; task?: Task; message?: string }>;
  updateTask: (id: string, updates: Partial<Task>) => Promise<boolean>;
  deleteTask: (id: string) => Promise<boolean>;
  refresh: () => void;
}

export function useTasks(pollInterval = 10000): UseTasksReturn {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [subtasks, setSubtasks] = useState<Record<string, Subtask[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch tasks from API
  const fetchTasks = useCallback(async () => {
    try {
      const response = await fetch('/api/tasks');
      if (!response.ok) throw new Error('Failed to fetch tasks');
      
      const data = await response.json();
      if (data.success) {
        setTasks(data.tasks);
        setSubtasks(data.subtasks);
        setError(null);
      } else {
        throw new Error(data.message || 'Failed to fetch tasks');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, []);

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
  const updateTask = async (id: string, updates: Partial<Task>) => {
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

  return {
    tasks,
    subtasks,
    loading,
    error,
    createTask,
    updateTask,
    deleteTask,
    refresh: fetchTasks,
  };
}

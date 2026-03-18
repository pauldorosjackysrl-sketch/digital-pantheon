'use client';

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Filter, Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import { 
  SwipeableTaskCard, 
  CollapsibleColumn,
  FloatingActionButton,
  TaskDetailBottomSheet 
} from '@components/mobile/TaskboardComponents';
import { TaskForm } from '@components/mobile/TaskForm';
import { 
  useTasks, 
  useCreateTask,
  useChangeTaskStatus, 
  useDeleteTask,
  useAssignTask,
  useTasksRealtime,
  type TaskWithRelations 
} from '@hooks/useTasks';
import { useAgents, useAgentsRealtime } from '@hooks/useAgents';
import { useProjects, useProjectsRealtime } from '@hooks/useProjects';
import { supabase } from '@lib/supabase';
import { useQueryClient } from '@tanstack/react-query';

// Status column configuration
const COLUMNS: { status: TaskWithRelations['status']; title: string }[] = [
  { status: 'backlog', title: 'Backlog' },
  { status: 'todo', title: 'To Do' },
  { status: 'in_progress', title: 'In Progress' },
  { status: 'review', title: 'Review' },
  { status: 'done', title: 'Done' },
];

export default function TasksPage() {
  const queryClient = useQueryClient();
  
  // State
  const [collapsedColumns, setCollapsedColumns] = useState<Set<TaskWithRelations['status']>>(
    new Set<TaskWithRelations['status']>(['done'])
  );
  const [selectedTask, setSelectedTask] = useState<TaskWithRelations | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<string | null>(null);
  const [selectedAssignee, setSelectedAssignee] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [realtimeEnabled, setRealtimeEnabled] = useState(true);

  // Data fetching with React Query
  const { 
    data: tasks = [], 
    isLoading, 
    error,
    refetch 
  } = useTasks({
    projectId: selectedProject,
    assignee: selectedAssignee,
  });

  const { data: agents = [] } = useAgents();
  const { data: projects = [] } = useProjects();

  // Real-time subscriptions
  useTasksRealtime(realtimeEnabled);
  useAgentsRealtime(realtimeEnabled);
  useProjectsRealtime(realtimeEnabled);

  // Additional real-time subscription for task activities
  useEffect(() => {
    if (!realtimeEnabled) return;

    // Subscribe to task_activities for real-time updates
    const activitiesSubscription = supabase
      .channel('task-activities-channel')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'task_activities' },
        (payload) => {
          // Invalidate task activities when new activity is added
          if (payload.new && 'task_id' in payload.new) {
            queryClient.invalidateQueries({ 
              queryKey: ['tasks', 'detail', payload.new.task_id, 'activities'] 
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(activitiesSubscription);
    };
  }, [realtimeEnabled, queryClient]);

  // Mutations
  const createTaskMutation = useCreateTask();
  const changeStatusMutation = useChangeTaskStatus();
  const deleteTaskMutation = useDeleteTask();
  const assignTaskMutation = useAssignTask();

  // Group tasks by status
  const groupedTasks = useMemo(() => {
    const groups: Record<TaskWithRelations['status'], TaskWithRelations[]> = {
      backlog: [],
      todo: [],
      in_progress: [],
      review: [],
      done: [],
    };
    
    tasks.forEach(task => {
      groups[task.status].push(task);
    });
    
    return groups;
  }, [tasks]);

  // Handlers
  const toggleColumn = useCallback((status: TaskWithRelations['status']) => {
    setCollapsedColumns(prev => {
      const next = new Set(prev);
      if (next.has(status)) {
        next.delete(status);
      } else {
        next.add(status);
      }
      return next;
    });
  }, []);

  const handleComplete = useCallback((id: string) => {
    changeStatusMutation.mutate({ id, status: 'done' });
  }, [changeStatusMutation]);

  const handleDelete = useCallback((id: string) => {
    if (confirm('Are you sure you want to delete this task?')) {
      deleteTaskMutation.mutate(id);
    }
  }, [deleteTaskMutation]);

  const handleTaskClick = useCallback((task: TaskWithRelations) => {
    setSelectedTask(task);
    setIsSheetOpen(true);
  }, []);

  const handleAddTask = useCallback(() => {
    setIsFormOpen(true);
  }, []);

  const handleCreateTask = useCallback((taskData: any) => {
    createTaskMutation.mutate(taskData, {
      onSuccess: () => {
        setIsFormOpen(false);
      },
    });
  }, [createTaskMutation]);

  const handleStatusChange = useCallback((id: string, newStatus: TaskWithRelations['status']) => {
    changeStatusMutation.mutate({ id, status: newStatus });
  }, [changeStatusMutation]);

  const handleAssign = useCallback((id: string, assignee: string | null) => {
    assignTaskMutation.mutate({ id, assignee });
  }, [assignTaskMutation]);

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-full bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
          <p className="text-gray-500">Loading tasks...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-full bg-gray-50 flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-4 text-center">
          <AlertCircle className="w-12 h-12 text-red-500" />
          <h3 className="text-lg font-semibold text-gray-900">Failed to load tasks</h3>
          <p className="text-gray-500 max-w-xs">
            {error instanceof Error ? error.message : 'Something went wrong'}
          </p>
          <button
            onClick={() => refetch()}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-gray-50 overflow-y-auto touch-pan-y">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-white border-b border-gray-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-gray-900">Task Board</h2>
              {realtimeEnabled && (
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                </span>
              )}
            </div>
            <p className="text-sm text-gray-500">{tasks.length} tasks total</p>
          </div>
          
          <div className="flex items-center gap-2">
            {/* Real-time toggle */}
            <button
              onClick={() => setRealtimeEnabled(!realtimeEnabled)}
              className={cn(
                'p-2 rounded-lg transition-colors',
                realtimeEnabled ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
              )}
              title={realtimeEnabled ? 'Real-time updates on' : 'Real-time updates off'}
            >
              <RefreshCw className={cn('w-5 h-5', realtimeEnabled && 'animate-spin-slow')} />
            </button>
            
            {/* Filter button */}
            <button 
              onClick={() => setShowFilters(!showFilters)}
              className={cn(
                'p-2 rounded-lg transition-colors',
                showFilters || selectedProject || selectedAssignee
                  ? 'bg-indigo-100 text-indigo-700'
                  : 'bg-gray-100 hover:bg-gray-200'
              )}
            >
              <Filter className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Filters Panel */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="pt-3 space-y-3">
                {/* Project Filter */}
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Project</label>
                  <select
                    value={selectedProject || ''}
                    onChange={(e) => setSelectedProject(e.target.value || null)}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">All Projects</option>
                    {projects.map((project) => (
                      <option key={project.id} value={project.id}>
                        {project.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Assignee Filter */}
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Assignee</label>
                  <select
                    value={selectedAssignee || ''}
                    onChange={(e) => setSelectedAssignee(e.target.value || null)}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">All Agents</option>
                    <option value="null">Unassigned</option>
                    {agents.map((agent) => (
                      <option key={agent.id} value={agent.name}>
                        {agent.emoji} {agent.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Active Filter Tags */}
        {(selectedProject || selectedAssignee) && (
          <div className="flex flex-wrap gap-2 mt-3">
            {selectedProject && (
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-100 text-indigo-700 text-xs rounded-full">
                Project: {projects.find(p => p.id === selectedProject)?.name || selectedProject}
                <button
                  onClick={() => setSelectedProject(null)}
                  className="ml-1 hover:text-indigo-900"
                >
                  ×
                </button>
              </span>
            )}
            {selectedAssignee && (
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-100 text-indigo-700 text-xs rounded-full">
                Assignee: {agents.find(a => a.name === selectedAssignee)?.emoji} {selectedAssignee}
                <button
                  onClick={() => setSelectedAssignee(null)}
                  className="ml-1 hover:text-indigo-900"
                >
                  ×
                </button>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Columns */}
      <div className="p-4 space-y-3 pb-24">
        {COLUMNS.map((column) => (
          <CollapsibleColumn
            key={column.status}
            status={column.status}
            title={column.title}
            tasks={groupedTasks[column.status]}
            isCollapsed={collapsedColumns.has(column.status)}
            onToggle={() => toggleColumn(column.status)}
            onTaskComplete={handleComplete}
            onTaskDelete={handleDelete}
            onTaskClick={handleTaskClick}
          />
        ))}
      </div>

      {/* FAB */}
      <FloatingActionButton
        onClick={handleAddTask}
        icon={<Plus className="w-6 h-6" />}
        label="Add Task"
      />

      {/* Task Detail Sheet */}
      <TaskDetailBottomSheet
        task={selectedTask}
        isOpen={isSheetOpen}
        onClose={() => setIsSheetOpen(false)}
        agents={agents}
        projects={projects}
        onUpdate={(updatedTask) => {
          // Handle task updates from detail sheet
          if (updatedTask.status !== selectedTask?.status) {
            handleStatusChange(updatedTask.id, updatedTask.status);
          }
        }}
      />

      {/* Task Form Modal */}
      <TaskForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleCreateTask}
        isSubmitting={createTaskMutation.isPending}
        initialProjectId={selectedProject}
      />
    </div>
  );
}

// Utility for class merging
function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}

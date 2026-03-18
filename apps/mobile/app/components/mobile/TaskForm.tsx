'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Calendar, 
  Folder, 
  User, 
  Flag, 
  Check,
  Loader2,
  Plus
} from 'lucide-react';
import { cn } from '@lib/utils';
import { 
  TaskPriorityLabels 
} from '@lib/database.types';
import type { Task, InsertTask } from '@lib/supabase';
import { useProjects, useProjectSearch, useGetOrCreateProject } from '@hooks/useProjects';
import { useAgents } from '@hooks/useAgents';

// ============================================================================
// Types
// ============================================================================

interface TaskFormData {
  title: string;
  description: string;
  projectId: string | null;
  projectName: string;
  assignee: string | null;
  priority: Task['priority'];
  dueDate: string | null;
  estimatedHours: number | null;
}

interface TaskFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (task: InsertTask) => void;
  isSubmitting?: boolean;
  initialProjectId?: string | null;
}

// ============================================================================
// Component
// ============================================================================

export function TaskForm({ 
  isOpen, 
  onClose, 
  onSubmit, 
  isSubmitting = false,
  initialProjectId = null 
}: TaskFormProps) {
  // Form state
  const [formData, setFormData] = useState<TaskFormData>({
    title: '',
    description: '',
    projectId: initialProjectId,
    projectName: '',
    assignee: null,
    priority: 'medium',
    dueDate: null,
    estimatedHours: null,
  });

  // UI state
  const [showProjectDropdown, setShowProjectDropdown] = useState(false);
  const [showAgentDropdown, setShowAgentDropdown] = useState(false);
  const [projectSearchQuery, setProjectSearchQuery] = useState('');

  // Data fetching
  const { data: projects = [] } = useProjects();
  const { data: agents = [] } = useAgents();
  const { data: searchResults = [] } = useProjectSearch(projectSearchQuery);
  const getOrCreateProjectMutation = useGetOrCreateProject();

  // Set initial project name if provided
  useEffect(() => {
    if (initialProjectId && projects.length > 0) {
      const project = projects.find(p => p.id === initialProjectId);
      if (project) {
        setFormData(prev => ({ ...prev, projectName: project.name }));
      }
    }
  }, [initialProjectId, projects]);

  // Handlers
  const handleChange = useCallback((field: keyof TaskFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  }, []);

  const handleProjectSelect = useCallback((projectId: string, projectName: string) => {
    setFormData(prev => ({ 
      ...prev, 
      projectId, 
      projectName 
    }));
    setShowProjectDropdown(false);
    setProjectSearchQuery('');
  }, []);

  const handleProjectInputChange = useCallback((value: string) => {
    setFormData(prev => ({ ...prev, projectName: value }));
    setProjectSearchQuery(value);
    setShowProjectDropdown(true);
  }, []);

  const handleCreateProject = useCallback(async () => {
    if (!formData.projectName.trim()) return;
    
    try {
      const project = await getOrCreateProjectMutation.mutateAsync({
        name: formData.projectName.trim(),
      });
      handleProjectSelect(project.id, project.name);
    } catch (error) {
      console.error('Failed to create project:', error);
    }
  }, [formData.projectName, getOrCreateProjectMutation, handleProjectSelect]);

  const handleAgentSelect = useCallback((agentName: string | null) => {
    setFormData(prev => ({ ...prev, assignee: agentName }));
    setShowAgentDropdown(false);
  }, []);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim()) return;

    let projectId = formData.projectId;

    // If project name is entered but no project selected, create/get project
    if (!projectId && formData.projectName.trim()) {
      try {
        const project = await getOrCreateProjectMutation.mutateAsync({
          name: formData.projectName.trim(),
        });
        projectId = project.id;
      } catch (error) {
        console.error('Failed to create project:', error);
        return;
      }
    }

    const task = {
      title: formData.title.trim(),
      description: formData.description.trim() || null,
      project_id: projectId,
      assignee: formData.assignee,
      priority: formData.priority,
      due_date: formData.dueDate,
      estimated_hours: formData.estimatedHours,
      status: 'todo' as const,
      created_by: 'user',
      parent_task_id: null,
      metadata: {},
    };

    onSubmit(task);
  }, [formData, getOrCreateProjectMutation, onSubmit]);

  const handleClose = useCallback(() => {
    setFormData({
      title: '',
      description: '',
      projectId: null,
      projectName: '',
      assignee: null,
      priority: 'medium',
      dueDate: null,
      estimatedHours: null,
    });
    setProjectSearchQuery('');
    setShowProjectDropdown(false);
    setShowAgentDropdown(false);
    onClose();
  }, [onClose]);

  // Priority options
  const priorityOptions: Task['priority'][] = ['low', 'medium', 'high', 'critical'];

  // Filter projects for dropdown
  const dropdownProjects = projectSearchQuery.length >= 2 
    ? searchResults 
    : projects.slice(0, 5);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/50 z-50"
          />

          {/* Modal */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={0.2}
            onDragEnd={(_, info) => {
              if (info.offset.y > 100) handleClose();
            }}
            className="fixed bottom-0 left-0 right-0 bg-white rounded-t-3xl z-50 max-h-[90vh] overflow-hidden"
          >
            {/* Drag Handle */}
            <div className="flex justify-center pt-3 pb-2">
              <div className="w-12 h-1.5 bg-gray-300 rounded-full" />
            </div>

            {/* Header */}
            <div className="px-4 pb-4 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">New Task</h2>
                <button
                  onClick={handleClose}
                  className="p-2 rounded-full hover:bg-gray-100"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="px-4 py-4 overflow-y-auto max-h-[calc(90vh-120px)]">
              <div className="space-y-4">
                {/* Title */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Title *
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => handleChange('title', e.target.value)}
                    placeholder="What needs to be done?"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    autoFocus
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => handleChange('description', e.target.value)}
                    placeholder="Add details..."
                    rows={3}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                  />
                </div>

                {/* Project Selector */}
                <div className="relative">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Project
                  </label>
                  <div className="relative">
                    <Folder className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      value={formData.projectName}
                      onChange={(e) => handleProjectInputChange(e.target.value)}
                      onFocus={() => setShowProjectDropdown(true)}
                      placeholder="Search or create project..."
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                  </div>

                  {/* Project Dropdown */}
                  <AnimatePresence>
                    {showProjectDropdown && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-48 overflow-auto"
                      >
                        {dropdownProjects.length > 0 ? (
                          dropdownProjects.map((project) => (
                            <button
                              key={project.id}
                              type="button"
                              onClick={() => handleProjectSelect(project.id, project.name)}
                              className="w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center justify-between"
                            >
                              <span className="font-medium text-gray-900">{project.name}</span>
                              {'taskCount' in project && (
                                <span className="text-xs text-gray-500">{project.taskCount} tasks</span>
                              )}
                            </button>
                          ))
                        ) : (
                          <div className="px-4 py-3 text-gray-500 text-sm">
                            No projects found
                          </div>
                        )}
                        
                        {/* Create new project option */}
                        {formData.projectName.trim() && !projects.find(p => 
                          p.name.toLowerCase() === formData.projectName.trim().toLowerCase()
                        ) && (
                          <button
                            type="button"
                            onClick={handleCreateProject}
                            disabled={getOrCreateProjectMutation.isPending}
                            className="w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center gap-2 text-indigo-600 border-t border-gray-100"
                          >
                            {getOrCreateProjectMutation.isPending ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Plus className="w-4 h-4" />
                            )}
                            <span>Create "{formData.projectName.trim()}"</span>
                          </button>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Agent Assignee */}
                <div className="relative">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Assignee
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowAgentDropdown(!showAgentDropdown)}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl flex items-center gap-3 hover:bg-gray-100 transition-colors"
                  >
                    <User className="w-5 h-5 text-gray-400" />
                    {formData.assignee ? (
                      <>
                        <span className="text-lg">
                          {agents.find(a => a.name === formData.assignee)?.emoji || '👤'}
                        </span>
                        <span className="font-medium text-gray-900">
                          {agents.find(a => a.name === formData.assignee)?.name || formData.assignee}
                        </span>
                      </>
                    ) : (
                      <span className="text-gray-500">Unassigned</span>
                    )}
                  </button>

                  {/* Agent Dropdown */}
                  <AnimatePresence>
                    {showAgentDropdown && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-48 overflow-auto"
                      >
                        <button
                          type="button"
                          onClick={() => handleAgentSelect(null)}
                          className="w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center gap-3"
                        >
                          <span className="text-lg">👤</span>
                          <span className="text-gray-700">Unassigned</span>
                          {formData.assignee === null && <Check className="w-4 h-4 ml-auto text-indigo-600" />}
                        </button>
                        {agents.map((agent) => (
                          <button
                            key={agent.id}
                            type="button"
                            onClick={() => handleAgentSelect(agent.name)}
                            className="w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center gap-3"
                          >
                            <span className="text-lg">{agent.emoji}</span>
                            <span className="font-medium text-gray-900">{agent.name}</span>
                            <span className="text-xs text-gray-500 ml-2">{agent.role}</span>
                            {formData.assignee === agent.name && <Check className="w-4 h-4 ml-auto text-indigo-600" />}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Priority */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Priority
                  </label>
                  <div className="flex gap-2">
                    {priorityOptions.map((priority) => (
                      <button
                        key={priority}
                        type="button"
                        onClick={() => handleChange('priority', priority)}
                        className={cn(
                          'flex-1 px-3 py-2 rounded-lg text-sm font-medium capitalize transition-colors',
                          formData.priority === priority
                            ? priority === 'critical'
                              ? 'bg-red-100 text-red-700 ring-2 ring-red-500'
                              : priority === 'high'
                              ? 'bg-orange-100 text-orange-700 ring-2 ring-orange-500'
                              : priority === 'medium'
                              ? 'bg-yellow-100 text-yellow-700 ring-2 ring-yellow-500'
                              : 'bg-green-100 text-green-700 ring-2 ring-green-500'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        )}
                      >
                        <div className="flex items-center justify-center gap-1">
                          <Flag className="w-3.5 h-3.5" />
                          {TaskPriorityLabels[priority]}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Due Date */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Due Date
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="datetime-local"
                      value={formData.dueDate || ''}
                      onChange={(e) => handleChange('dueDate', e.target.value || null)}
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                  </div>
                </div>

                {/* Estimated Hours */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Estimated Hours
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={formData.estimatedHours || ''}
                    onChange={(e) => handleChange('estimatedHours', e.target.value ? parseFloat(e.target.value) : null)}
                    placeholder="e.g., 2.5"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div className="mt-6 pt-4 border-t border-gray-100">
                <button
                  type="submit"
                  disabled={!formData.title.trim() || isSubmitting}
                  className={cn(
                    'w-full py-3 px-4 rounded-xl font-medium text-white transition-colors',
                    formData.title.trim() && !isSubmitting
                      ? 'bg-indigo-600 hover:bg-indigo-700'
                      : 'bg-gray-300 cursor-not-allowed'
                  )}
                >
                  {isSubmitting ? (
                    <span className="flex items-center justify-center gap-2">
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Creating...
                    </span>
                  ) : (
                    'Create Task'
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export default TaskForm;

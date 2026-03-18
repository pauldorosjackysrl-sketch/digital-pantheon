'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence, PanInfo } from 'framer-motion';
import { 
  Plus,
  Calendar, 
  Clock, 
  Tag, 
  CheckCircle2, 
  Trash2, 
  ChevronDown,
  MoreHorizontal,
  User,
  Folder
} from 'lucide-react';
import { cn, getTaskPriorityColor, getTaskStatusColor } from '@lib/utils';
import { useSwipeActions } from '@hooks/index';
import type { Task, Agent, Project } from '@lib/supabase';
import type { TaskWithRelations } from '@hooks/useTasks';

// ----------------------------------------------------------------------------
// Helper Functions
// ----------------------------------------------------------------------------

function formatRelativeTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffSecs = Math.round(diffMs / 1000);
  const diffMins = Math.round(diffSecs / 60);
  const diffHours = Math.round(diffMins / 60);
  const diffDays = Math.round(diffHours / 24);

  if (diffSecs < 60) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return d.toLocaleDateString();
}

function getAgentDisplay(agent: { name: string; emoji: string } | null): { name: string; emoji: string } {
  return agent || { name: 'Unassigned', emoji: '👤' };
}

// ----------------------------------------------------------------------------
// SwipeableTaskCard
// ----------------------------------------------------------------------------
interface SwipeableTaskCardProps {
  task: TaskWithRelations;
  onComplete: (id: string) => void;
  onDelete: (id: string) => void;
  onClick: (task: TaskWithRelations) => void;
}

export function SwipeableTaskCard({ task, onComplete, onDelete, onClick }: SwipeableTaskCardProps) {
  const { x, background, handlers, action } = useSwipeActions({
    onSwipeComplete: () => onComplete(task.id),
    onSwipeDelete: () => onDelete(task.id),
    threshold: 100,
  });

  const agent = getAgentDisplay(task.agent);
  const tags = (task.metadata as { tags?: string[] })?.tags || [];

  return (
    <div className="relative overflow-hidden rounded-xl mb-3">
      {/* Background Actions */}
      <motion.div 
        className="absolute inset-0 flex items-center justify-between px-6 rounded-xl"
        style={{ background }}
      >
        <div className="flex items-center gap-2 text-white">
          <CheckCircle2 className="w-6 h-6" />
          {action === 'complete' && <span className="font-medium">Complete</span>}
        </div>
        <div className="flex items-center gap-2 text-white">
          {action === 'delete' && <span className="font-medium">Delete</span>}
          <Trash2 className="w-6 h-6" />
        </div>
      </motion.div>

      {/* Card Content */}
      <motion.div
        {...handlers}
        className="relative bg-white p-4 rounded-xl shadow-sm border border-gray-100 active:cursor-grabbing"
        whileTap={{ scale: 0.98 }}
        onClick={() => onClick(task)}
      >
        <div className="flex items-start gap-3">
          <div 
            className={cn(
              'w-1 h-12 rounded-full shrink-0',
              getTaskPriorityColor(task.priority)
            )} 
          />
          
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-900 truncate">{task.title}</h3>
            {task.description && (
              <p className="text-sm text-gray-500 mt-1 line-clamp-2">{task.description}</p>
            )}
            
            {/* Project badge */}
            {task.project && (
              <div className="flex items-center gap-1 mt-1">
                <Folder className="w-3 h-3 text-indigo-400" />
                <span className="text-xs text-indigo-600">{task.project.name}</span>
              </div>
            )}
            
            <div className="flex items-center gap-3 mt-2 flex-wrap">
              <div className="flex items-center gap-1.5">
                <span className="text-base">{agent.emoji}</span>
                <span className="text-xs text-gray-500">{agent.name}</span>
              </div>
              
              {task.due_date && (
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{formatRelativeTime(task.due_date)}</span>
                </div>
              )}
              
              {tags.length > 0 && (
                <div className="flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5 text-gray-400" />
                  <span className="text-xs text-gray-500">{tags.length}</span>
                </div>
              )}
            </div>
          </div>
          
          <button className="p-1.5 rounded-lg hover:bg-gray-100">
            <MoreHorizontal className="w-5 h-5 text-gray-400" />
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// ----------------------------------------------------------------------------
// CollapsibleColumn
// ----------------------------------------------------------------------------
interface CollapsibleColumnProps {
  status: Task['status'];
  title: string;
  tasks: TaskWithRelations[];
  isCollapsed: boolean;
  onToggle: () => void;
  onTaskComplete: (id: string) => void;
  onTaskDelete: (id: string) => void;
  onTaskClick: (task: TaskWithRelations) => void;
}

const statusColorMap: Record<Task['status'], string> = {
  backlog: 'bg-gray-500',
  todo: 'bg-blue-500',
  in_progress: 'bg-yellow-500',
  review: 'bg-orange-500',
  done: 'bg-green-500',
};

export function CollapsibleColumn({ 
  status, 
  title, 
  tasks, 
  isCollapsed, 
  onToggle,
  onTaskComplete,
  onTaskDelete,
  onTaskClick
}: CollapsibleColumnProps) {
  const statusColor = statusColorMap[status];

  return (
    <div className="bg-gray-50 rounded-2xl overflow-hidden mb-3">
      <button
        onClick={onToggle}
        className="w-full px-4 py-3 flex items-center justify-between bg-white border border-gray-200 rounded-2xl"
      >
        <div className="flex items-center gap-3">
          <span className={cn('w-3 h-3 rounded-full', statusColor)} />
          <span className="font-semibold text-gray-900">{title}</span>
          <span className="px-2 py-0.5 bg-gray-100 rounded-full text-xs font-medium text-gray-600">
            {tasks.length}
          </span>
        </div>
        <motion.div
          animate={{ rotate: isCollapsed ? 0 : 180 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDown className="w-5 h-5 text-gray-400" />
        </motion.div>
      </button>

      <AnimatePresence>
        {!isCollapsed && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="p-3 space-y-2">
              {tasks.length === 0 ? (
                <div className="text-center py-8 text-gray-400">
                  <p className="text-sm">No tasks</p>
                </div>
              ) : (
                tasks.map((task) => (
                  <SwipeableTaskCard
                    key={task.id}
                    task={task}
                    onComplete={onTaskComplete}
                    onDelete={onTaskDelete}
                    onClick={onTaskClick}
                  />
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ----------------------------------------------------------------------------
// FloatingActionButton
// ----------------------------------------------------------------------------
interface FloatingActionButtonProps {
  onClick: () => void;
  icon?: React.ReactNode;
  label?: string;
}

export function FloatingActionButton({ 
  onClick, 
  icon = <Plus className="w-6 h-6" />,
  label = 'Add'
}: FloatingActionButtonProps) {
  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className="fixed bottom-20 right-4 z-30 flex items-center gap-2 px-4 py-3 bg-indigo-600 text-white rounded-full shadow-lg shadow-indigo-600/30"
    >
      {icon}
      <span className="font-medium">{label}</span>
    </motion.button>
  );
}

// ----------------------------------------------------------------------------
// TaskDetailBottomSheet
// ----------------------------------------------------------------------------
interface TaskDetailBottomSheetProps {
  task: TaskWithRelations | null;
  isOpen: boolean;
  onClose: () => void;
  agents?: Agent[];
  projects?: Project[];
  onUpdate?: (task: TaskWithRelations) => void;
}

export function TaskDetailBottomSheet({ 
  task, 
  isOpen, 
  onClose,
  agents = [],
  projects = [],
  onUpdate 
}: TaskDetailBottomSheetProps) {
  const [activeTab, setActiveTab] = useState<'details' | 'activity' | 'deliverables'>('details');

  if (!task) return null;

  const agent = getAgentDisplay(task.agent);
  const tags = (task.metadata as { tags?: string[] })?.tags || [];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-50"
          />

          {/* Sheet */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={0.2}
            onDragEnd={(_, info) => {
              if (info.offset.y > 100) onClose();
            }}
            className="fixed bottom-0 left-0 right-0 bg-white rounded-t-3xl z-50 max-h-[85vh] overflow-hidden"
          >
            {/* Drag Handle */}
            <div className="flex justify-center pt-3 pb-2">
              <div className="w-12 h-1.5 bg-gray-300 rounded-full" />
            </div>

            <div className="px-4 pb-6 overflow-y-auto">
              {/* Header */}
              <div className="mb-4">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-xl font-bold text-gray-900">{task.title}</h2>
                  <button
                    onClick={onClose}
                    className="p-2 rounded-full hover:bg-gray-100"
                  >
                    <span className="sr-only">Close</span>
                    <svg className="w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <span className={cn(
                    'px-2 py-0.5 rounded-full text-xs font-medium capitalize',
                    getTaskPriorityColor(task.priority),
                    'text-white'
                  )}>
                    {task.priority}
                  </span>
                  <span className="text-sm text-gray-500">
                    Created {formatRelativeTime(task.created_at)}
                  </span>
                </div>
              </div>

              {/* Tabs */}
              <div className="flex gap-1 p-1 bg-gray-100 rounded-xl mb-4">
                {(['details', 'activity', 'deliverables'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={cn(
                      'flex-1 py-2 px-3 rounded-lg text-sm font-medium capitalize transition-colors',
                      activeTab === tab 
                        ? 'bg-white text-gray-900 shadow-sm' 
                        : 'text-gray-500 hover:text-gray-700'
                    )}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                >
                  {activeTab === 'details' && (
                    <div className="space-y-4">
                      <div className="p-4 bg-gray-50 rounded-xl">
                        <p className="text-gray-700">{task.description || 'No description'}</p>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          <User className="w-5 h-5 text-gray-400" />
                          <div>
                            <p className="text-sm text-gray-500">Assignee</p>
                            <div className="flex items-center gap-2">
                              <span className="text-lg">{agent.emoji}</span>
                              <span className="font-medium">{agent.name}</span>
                            </div>
                          </div>
                        </div>

                        {task.project && (
                          <div className="flex items-center gap-3">
                            <Folder className="w-5 h-5 text-gray-400" />
                            <div>
                              <p className="text-sm text-gray-500">Project</p>
                              <span className="font-medium">{task.project.name}</span>
                            </div>
                          </div>
                        )}

                        {task.due_date && (
                          <div className="flex items-center gap-3">
                            <Calendar className="w-5 h-5 text-gray-400" />
                            <div>
                              <p className="text-sm text-gray-500">Due Date</p>
                              <p className="font-medium">{formatRelativeTime(task.due_date)}</p>
                            </div>
                          </div>
                        )}

                        {task.estimated_hours && (
                          <div className="flex items-center gap-3">
                            <Clock className="w-5 h-5 text-gray-400" />
                            <div>
                              <p className="text-sm text-gray-500">Estimated</p>
                              <p className="font-medium">{task.estimated_hours} hours</p>
                            </div>
                          </div>
                        )}
                      </div>

                      {tags.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {tags.map((tag) => (
                            <span 
                              key={tag}
                              className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-sm"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === 'activity' && (
                    <div className="text-center py-8 text-gray-400">
                      <p>No activity yet</p>
                    </div>
                  )}

                  {activeTab === 'deliverables' && (
                    <div className="text-center py-8 text-gray-400">
                      <p>No deliverables yet</p>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// @ts-nocheck
'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase, subscribeToFactoryProjects, type FactoryProject, type FactoryTask, type UpdateFactoryProject } from '@/lib/supabase';
import { HephaestusLoader, HephaestusLoaderOverlay } from '@/components/loaders/HephaestusLoader';
import { GreekKeyBorder, GreekDivider } from '@/components/decorations/GreekKeyBorder';
import { DivineCard, DivineButton } from '@/components/decorations/DivineEffects';

// UI Type for project display
interface ProjectDisplay {
  id: string;
  name: string;
  type: 'mobile' | 'web' | 'ecommerce' | 'landing' | 'api';
  status: 'planning' | 'in_progress' | 'completed' | 'archived' | 'paused';
  description: string;
  createdAt: string;
  updatedAt: string;
  agentCount: number;
  taskCount: number;
  completedTaskCount: number;
  inProgressTaskCount: number;
  planningTaskCount: number;
  progress: number;
}

// Map factory project types to UI types
const mapProjectType = (type: string): 'mobile' | 'web' | 'ecommerce' | 'landing' | 'api' => {
  const typeMap: Record<string, 'mobile' | 'web' | 'ecommerce' | 'landing' | 'api'> = {
    mobile: 'mobile',
    webapp: 'web',
    api: 'api',
    library: 'web',
    cli: 'web',
    microservice: 'api',
    other: 'web',
  };
  return typeMap[type] || 'web';
};

// Map factory status to UI status
const mapProjectStatus = (status: string): 'planning' | 'in_progress' | 'completed' | 'archived' | 'paused' => {
  const statusMap: Record<string, 'planning' | 'in_progress' | 'completed' | 'archived' | 'paused'> = {
    draft: 'planning',
    planning: 'planning',
    active: 'in_progress',
    paused: 'paused',
    completed: 'completed',
    archived: 'archived',
  };
  return statusMap[status] || 'planning';
};

// Calculate progress based on task status
const calculateProgress = (tasks: FactoryTask[]): number => {
  if (tasks.length === 0) return 0;
  const completedTasks = tasks.filter(t => t.status === 'completed').length;
  const inProgressTasks = tasks.filter(t => t.status === 'in_progress' || t.status === 'review').length;
  const readyTasks = tasks.filter(t => t.status === 'ready').length;
  return Math.round(((completedTasks + inProgressTasks * 0.5 + readyTasks * 0.25) / tasks.length) * 100);
};

const projectTypeConfig: Record<string, { icon: string; label: string; color: string }> = {
  mobile: { icon: '📱', label: 'Mobile App', color: '#8B5CF6' },
  web: { icon: '🌐', label: 'Web App', color: '#3B82F6' },
  ecommerce: { icon: '🛒', label: 'E-commerce', color: '#10B981' },
  landing: { icon: '🎯', label: 'Landing Page', color: '#F59E0B' },
  api: { icon: '🔌', label: 'API', color: '#EF4444' },
};

const statusConfig: Record<string, { label: string; className: string; icon: string }> = {
  planning: { 
    label: 'Planning', 
    className: 'border-blue-400/30 bg-blue-500/10 text-blue-300',
    icon: '📋'
  },
  in_progress: { 
    label: 'In Progress', 
    className: 'border-amber-400/30 bg-amber-500/10 text-amber-300',
    icon: '🔥'
  },
  completed: { 
    label: 'Completed', 
    className: 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300',
    icon: '👑'
  },
  paused: { 
    label: 'Paused', 
    className: 'border-orange-400/30 bg-orange-500/10 text-orange-300',
    icon: '⏸️'
  },
  archived: { 
    label: 'Archived', 
    className: 'border-gray-400/30 bg-gray-500/10 text-gray-300',
    icon: '📦'
  },
};

// ==================== ENHANCEMENT 1: Animated Stats Card ====================
interface AnimatedStatCardProps {
  label: string;
  value: number;
  icon: string;
  color: string;
  previousValue?: number;
}

function AnimatedStatCard({ label, value, icon, color, previousValue }: AnimatedStatCardProps) {
  const [displayValue, setDisplayValue] = useState(value);
  const [isAnimating, setIsAnimating] = useState(false);
  
  useEffect(() => {
    if (previousValue !== undefined && previousValue !== value) {
      setIsAnimating(true);
      const duration = 800;
      const startTime = performance.now();
      const startValue = previousValue;
      const endValue = value;
      
      const animate = (currentTime: number) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // Easing function for smooth animation
        const easeOutQuart = 1 - Math.pow(1 - progress, 4);
        const currentValue = Math.round(startValue + (endValue - startValue) * easeOutQuart);
        setDisplayValue(currentValue);
        
        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          setIsAnimating(false);
        }
      };
      
      requestAnimationFrame(animate);
    } else {
      setDisplayValue(value);
    }
  }, [value, previousValue]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={`relative bg-gradient-to-br ${color} rounded-lg border border-[rgba(212,175,55,0.2)] p-4 overflow-hidden group`}
    >
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[rgba(212,175,55,0.1)] to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      
      {/* Animated pulse on value change */}
      <AnimatePresence>
        {isAnimating && (
          <motion.div
            initial={{ opacity: 0.5, scale: 0.8 }}
            animate={{ opacity: 0, scale: 1.5 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="absolute inset-0 bg-[rgba(212,175,55,0.1)] rounded-lg pointer-events-none"
          />
        )}
      </AnimatePresence>
      
      <div className="flex items-center justify-between relative z-10">
        <div>
          <p className="text-[#A09080] text-xs uppercase tracking-wider">{label}</p>
          <motion.p 
            className="text-2xl font-bold text-[#E8E4DC] mt-1"
            animate={isAnimating ? { scale: [1, 1.1, 1] } : {}}
            transition={{ duration: 0.3 }}
          >
            {displayValue}
          </motion.p>
        </div>
        <motion.span 
          className="text-3xl"
          animate={isAnimating ? { rotate: [0, -10, 10, 0] } : {}}
          transition={{ duration: 0.5 }}
        >
          {icon}
        </motion.span>
      </div>
      
      {/* Live indicator */}
      <div className="absolute top-2 right-2 flex items-center gap-1">
        <motion.div
          className="w-1.5 h-1.5 bg-emerald-400 rounded-full"
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>
    </motion.div>
  );
}

// ==================== ENHANCEMENT 2: Circular Progress Indicator ====================
interface CircularProgressProps {
  percentage: number;
  status: 'planning' | 'in_progress' | 'completed' | 'archived' | 'paused';
  size?: number;
  strokeWidth?: number;
}

function CircularProgress({ percentage, status, size = 48, strokeWidth = 4 }: CircularProgressProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;
  
  // Color coding by status
  const getStatusColor = () => {
    switch (status) {
      case 'completed': return '#10B981'; // emerald-500
      case 'in_progress': return '#F59E0B'; // amber-500
      case 'planning': return '#3B82F6'; // blue-500
      case 'paused': return '#F97316'; // orange-500
      case 'archived': return '#6B7280'; // gray-500
      default: return '#3B82F6';
    }
  };
  
  const color = getStatusColor();
  
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="transform -rotate-90"
      >
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`${color}20`}
          strokeWidth={strokeWidth}
        />
        {/* Progress circle */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1, ease: "easeOut" }}
          style={{ filter: `drop-shadow(0 0 4px ${color}60)` }}
        />
      </svg>
      {/* Percentage text */}
      <div className="absolute inset-0 flex items-center justify-center">
        <motion.span 
          className="text-[10px] font-bold"
          style={{ color }}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.3 }}
        >
          {percentage}%
        </motion.span>
      </div>
    </div>
  );
}

// ==================== ENHANCEMENT 3: Quick Actions Menu ====================
interface QuickActionsMenuProps {
  project: ProjectDisplay;
  onView: () => void;
  onEdit: () => void;
  onPause: () => void;
  onArchive: () => void;
}

function QuickActionsMenu({ project, onView, onEdit, onPause, onArchive }: QuickActionsMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [showConfirm, setShowConfirm] = useState<'pause' | 'archive' | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleAction = (action: 'view' | 'edit' | 'pause' | 'archive') => {
    if (action === 'pause' || action === 'archive') {
      setShowConfirm(action);
    } else {
      setIsOpen(false);
      if (action === 'view') onView();
      if (action === 'edit') onEdit();
    }
  };

  const handleConfirm = () => {
    if (showConfirm === 'pause') onPause();
    if (showConfirm === 'archive') onArchive();
    setShowConfirm(null);
    setIsOpen(false);
  };

  const isDestructive = showConfirm === 'archive';

  return (
    <div ref={menuRef} className="relative">
      {/* Menu Button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 rounded-lg bg-[rgba(26,31,46,0.8)] border border-[rgba(139,115,85,0.3)] text-[#A09080] hover:text-[#D4AF37] hover:border-[rgba(212,175,55,0.5)] transition-all"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
        </svg>
      </motion.button>

      {/* Dropdown Menu */}
      <AnimatePresence>
        {isOpen && !showConfirm && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: -10 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="absolute right-0 top-full mt-2 w-40 bg-gradient-to-br from-[rgba(26,31,46,0.98)] to-[rgba(13,17,23,0.99)] rounded-lg border border-[rgba(212,175,55,0.3)] shadow-[0_0_30px_rgba(0,0,0,0.5)] overflow-hidden z-50"
            style={{ originX: 1, originY: 0 }}
          >
            <motion.button
              onClick={() => handleAction('view')}
              className="w-full px-4 py-2.5 text-left text-sm text-[#E8E4DC] hover:bg-[rgba(212,175,55,0.1)] flex items-center gap-2 transition-colors"
              whileHover={{ x: 4 }}
            >
              <span>👁️</span> View
            </motion.button>
            <motion.button
              onClick={() => handleAction('edit')}
              className="w-full px-4 py-2.5 text-left text-sm text-[#E8E4DC] hover:bg-[rgba(212,175,55,0.1)] flex items-center gap-2 transition-colors"
              whileHover={{ x: 4 }}
            >
              <span>✏️</span> Edit
            </motion.button>
            {project.status !== 'paused' && project.status !== 'archived' && (
              <motion.button
                onClick={() => handleAction('pause')}
                className="w-full px-4 py-2.5 text-left text-sm text-amber-300 hover:bg-[rgba(245,158,11,0.1)] flex items-center gap-2 transition-colors"
                whileHover={{ x: 4 }}
              >
                <span>⏸️</span> Pause
              </motion.button>
            )}
            {project.status !== 'archived' && (
              <motion.button
                onClick={() => handleAction('archive')}
                className="w-full px-4 py-2.5 text-left text-sm text-red-300 hover:bg-[rgba(239,68,68,0.1)] flex items-center gap-2 transition-colors"
                whileHover={{ x: 4 }}
              >
                <span>📦</span> Archive
              </motion.button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confirmation Dialog */}
      <AnimatePresence>
        {showConfirm && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="absolute right-0 top-full mt-2 w-56 bg-gradient-to-br from-[rgba(26,31,46,0.98)] to-[rgba(13,17,23,0.99)] rounded-lg border border-[rgba(212,175,55,0.3)] shadow-[0_0_30px_rgba(0,0,0,0.5)] p-4 z-50"
          >
            <p className="text-sm text-[#E8E4DC] mb-3">
              {showConfirm === 'pause' 
                ? `Pause "${project.name}"?` 
                : `Archive "${project.name}"?`}
            </p>
            <p className="text-xs text-[#A09080] mb-4">
              {showConfirm === 'pause' 
                ? 'Project will be paused temporarily.' 
                : 'This will archive the project. You can restore it later.'}
            </p>
            <div className="flex gap-2">
              <motion.button
                onClick={() => setShowConfirm(null)}
                className="flex-1 px-3 py-1.5 rounded bg-[rgba(139,115,85,0.2)] text-[#A09080] text-xs hover:bg-[rgba(139,115,85,0.3)] transition-colors"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Cancel
              </motion.button>
              <motion.button
                onClick={handleConfirm}
                className={`flex-1 px-3 py-1.5 rounded text-xs font-medium transition-colors ${
                  isDestructive 
                    ? 'bg-red-500/20 text-red-300 hover:bg-red-500/30' 
                    : 'bg-amber-500/20 text-amber-300 hover:bg-amber-500/30'
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Confirm
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ==================== Project Card Component ====================
interface ProjectCardProps {
  project: ProjectDisplay;
  index: number;
  onPause: (id: string) => void;
  onArchive: (id: string) => void;
}

function ProjectCard({ project, index, onPause, onArchive }: ProjectCardProps) {
  const router = useRouter();
  
  const typeConfig = projectTypeConfig[project.type];
  const statusConfigItem = statusConfig[project.status];
  
  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
    >
      <DivineCard
        glowColor={typeConfig.color}
        glowIntensity={0.12}
        enableSparkles={true}
        className="cursor-pointer"
        onClick={() => router.push(`/dashboard/factory/${project.id}`)}
      >
        {/* Header gradient */}
        <div 
          className="h-2 w-full -mt-0 -mx-0"
          style={{ background: `linear-gradient(90deg, ${typeConfig.color}40, ${typeConfig.color})` }}
        />
        
        <div className="p-5">
        {/* Type & Status Row with Circular Progress */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div 
              className="flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium"
              style={{ 
                backgroundColor: `${typeConfig.color}20`,
                color: typeConfig.color,
                border: `1px solid ${typeConfig.color}40`
              }}
            >
              <span>{typeConfig.icon}</span>
              <span>{typeConfig.label}</span>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {/* Circular Progress Indicator */}
            <CircularProgress 
              percentage={project.progress} 
              status={project.status}
              size={44}
              strokeWidth={3}
            />
          </div>
        </div>

        {/* Title & Description */}
        <Link href={`/dashboard/factory/${project.id}`}>
          <h3 className="text-lg font-bold text-[#E8E4DC] group-hover:text-[#D4AF37] transition-colors mb-2">
            {project.name}
          </h3>
        </Link>
        <p className="text-sm text-[#A09080] mb-4 line-clamp-2">
          {project.description}
        </p>

        {/* Task Breakdown */}
        <div className="flex items-center gap-3 mb-4 text-[10px]">
          {project.completedTaskCount > 0 && (
            <div className="flex items-center gap-1 text-emerald-400">
              <span>✓</span>
              <span>{project.completedTaskCount} done</span>
            </div>
          )}
          {project.inProgressTaskCount > 0 && (
            <div className="flex items-center gap-1 text-amber-400">
              <span>🔥</span>
              <span>{project.inProgressTaskCount} in progress</span>
            </div>
          )}
          {project.planningTaskCount > 0 && (
            <div className="flex items-center gap-1 text-blue-400">
              <span>📋</span>
              <span>{project.planningTaskCount} planning</span>
            </div>
          )}
        </div>

        {/* Status Badge */}
        <div className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-[10px] uppercase tracking-wider border ${statusConfigItem.className} mb-4`}>
          <span>{statusConfigItem.icon}</span>
          <span>{statusConfigItem.label}</span>
        </div>

        {/* Footer Stats with Quick Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-[rgba(139,115,85,0.2)]">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-xs text-[#A09080]">
              <span>⚡</span>
              <span>{project.agentCount} agents</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-[#A09080]">
              <span>📋</span>
              <span>{project.taskCount} tasks</span>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="text-[10px] text-[#6B5B4F]">
              {formatDate(project.updatedAt)}
            </div>
            
            {/* Quick Actions Menu */}
            <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              <QuickActionsMenu
                project={project}
                onView={() => router.push(`/dashboard/factory/${project.id}`)}
                onEdit={() => router.push(`/dashboard/factory/${project.id}/edit`)}
                onPause={() => onPause(project.id)}
                onArchive={() => onArchive(project.id)}
              />
            </div>
          </div>
        </div>
      </div>
      </DivineCard>
    </motion.div>
  );
}

// ==================== Main Page Component ====================
export default function FactoryPage() {
  const router = useRouter();
  const [projects, setProjects] = useState<ProjectDisplay[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'planning' | 'in_progress' | 'completed' | 'paused' | 'archived'>('all');
  
  // Stats with previous values for animation
  const [stats, setStats] = useState({
    activeProjects: 0,
    tasksToday: 0,
    agentsWorking: 0,
  });
  const [previousStats, setPreviousStats] = useState({
    activeProjects: 0,
    tasksToday: 0,
    agentsWorking: 0,
  });

  // Fetch projects with their tasks
  const fetchProjects = useCallback(async () => {
    setLoading(true);
    
    try {
      // Fetch all factory projects
      const { data: projectsData, error: projectsError } = await supabase
        .from('factory_projects')
        .select('*')
        .order('updated_at', { ascending: false });

      if (projectsError) {
        console.error('Error fetching projects:', projectsError);
        setLoading(false);
        return;
      }

      // Fetch tasks for all projects
      const { data: tasksData, error: tasksError } = await supabase
        .from('factory_tasks')
        .select('*');

      if (tasksError) {
        console.error('Error fetching tasks:', tasksError);
      }

      // Ensure proper typing for tasksData
      const typedTasksData: FactoryTask[] = tasksData || [];

      // Group tasks by project
      const tasksByProject = typedTasksData.reduce((acc, task) => {
        if (!acc[task.project_id]) acc[task.project_id] = [];
        acc[task.project_id].push(task);
        return acc;
      }, {} as Record<string, FactoryTask[]>);

      // Fetch agents working on tasks
      const activeAgents = new Set(typedTasksData.filter(t => t.status === 'in_progress').map(t => t.assigned_agent).filter(Boolean));

      // Map to display format
      const mappedProjects: ProjectDisplay[] = (projectsData || []).map(project => {
        const projectTasks = tasksByProject[project.id] || [];
        return {
          id: project.id,
          name: project.name,
          type: mapProjectType(project.type),
          status: mapProjectStatus(project.status),
          description: project.description || 'No description',
          createdAt: project.created_at,
          updatedAt: project.updated_at,
          agentCount: new Set(projectTasks.map(t => t.assigned_agent).filter(Boolean)).size,
          taskCount: projectTasks.length,
          completedTaskCount: projectTasks.filter(t => t.status === 'completed').length,
          inProgressTaskCount: projectTasks.filter(t => t.status === 'in_progress').length,
          planningTaskCount: projectTasks.filter(t => t.status === 'pending' || t.status === 'ready').length,
          progress: calculateProgress(projectTasks),
        };
      });

      // Store previous stats for animation
      setPreviousStats(stats);
      
      setProjects(mappedProjects);
      setStats({
        activeProjects: mappedProjects.filter(p => p.status !== 'completed' && p.status !== 'archived').length,
        tasksToday: typedTasksData.filter(t => {
          const today = new Date().toISOString().split('T')[0];
          return t.created_at.startsWith(today);
        }).length,
        agentsWorking: activeAgents.size,
      });
    } catch (err) {
      console.error('Error in fetchProjects:', err);
    } finally {
      setLoading(false);
    }
  }, [stats]);

  // Handle pause/archive actions
  const handlePauseProject = async (projectId: string) => {
    try {
      const updateData: UpdateFactoryProject = { 
        status: 'paused', 
        updated_at: new Date().toISOString() 
      };
      const { error } = await supabase
        .from('factory_projects')
        .update(updateData)
        .eq('id', projectId);
      
      if (error) {
        console.error('Error pausing project:', error);
        return;
      }
      
      // Refresh data
      await fetchProjects();
    } catch (err) {
      console.error('Error pausing project:', err);
    }
  };

  const handleArchiveProject = async (projectId: string) => {
    try {
      const updateData: UpdateFactoryProject = { 
        status: 'archived', 
        updated_at: new Date().toISOString() 
      };
      const { error } = await supabase
        .from('factory_projects')
        .update(updateData)
        .eq('id', projectId);
      
      if (error) {
        console.error('Error archiving project:', error);
        return;
      }
      
      // Refresh data
      await fetchProjects();
    } catch (err) {
      console.error('Error archiving project:', err);
    }
  };

  // Initial fetch and realtime subscription
  useEffect(() => {
    fetchProjects();

    // Subscribe to real-time changes on factory_projects
    const unsubscribeProjects = subscribeToFactoryProjects((payload) => {
      console.log('Factory project change detected:', payload);
      fetchProjects();
    });

    // Subscribe to factory_tasks for live task updates
    const channel = supabase
      .channel('factory-tasks-all')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'factory_tasks' }, (payload) => {
        console.log('Factory task change detected:', payload);
        fetchProjects();
      })
      .subscribe();

    return () => {
      unsubscribeProjects();
      supabase.removeChannel(channel);
    };
  }, [fetchProjects]);

  const filteredProjects = filter === 'all' 
    ? projects 
    : projects.filter(p => p.status === filter);

  if (loading) {
    return <HephaestusLoaderOverlay text="Summoning the Forge..." />;
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header - Temple Style with Greek Key Border */}
      <GreekKeyBorder variant="bottom" className="mb-8 pb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            {/* Decorative column */}
            <div className="hidden md:flex flex-col items-center">
              <div className="w-4 h-16 column-texture rounded-t" />
              <div className="w-6 h-2 column-capital" />
            </div>
            
            <div>
              <h1 className="text-3xl font-bold text-gold-gradient divine-heading tracking-[0.15em] flex items-center gap-3">
                🏭 HEPHAESTUS&apos; FORGE
              </h1>
              <p className="text-[#A09080] text-sm mt-1 tracking-wide">
                Where divine projects are forged
              </p>
            </div>
          </div>
          
          <DivineButton
            onClick={() => router.push('/dashboard/factory/new')}
            size="lg"
          >
            <span>⚒️</span>
            <span>New Project</span>
            <span>⚒️</span>
          </DivineButton>
        </div>
      </GreekKeyBorder>

      {/* Stats Cards - ENHANCEMENT 1: Real-time Animated Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <AnimatedStatCard
          label="Active Projects"
          value={stats.activeProjects}
          previousValue={previousStats.activeProjects}
          icon="🔥"
          color="from-orange-500/20 to-amber-500/10"
        />
        <AnimatedStatCard
          label="Tasks Today"
          value={stats.tasksToday}
          previousValue={previousStats.tasksToday}
          icon="📋"
          color="from-blue-500/20 to-cyan-500/10"
        />
        <AnimatedStatCard
          label="Agents Working"
          value={stats.agentsWorking}
          previousValue={previousStats.agentsWorking}
          icon="⚡"
          color="from-purple-500/20 to-pink-500/10"
        />
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        {[
          { id: 'all', label: 'All Projects', icon: '🏭' },
          { id: 'planning', label: 'Planning', icon: '📋' },
          { id: 'in_progress', label: 'In Progress', icon: '🔥' },
          { id: 'completed', label: 'Completed', icon: '👑' },
          { id: 'paused', label: 'Paused', icon: '⏸️' },
          { id: 'archived', label: 'Archived', icon: '📦' },
        ].map((tab) => (
          <motion.button
            key={tab.id}
            onClick={() => setFilter(tab.id as typeof filter)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 flex items-center gap-2 ${
              filter === tab.id
                ? 'bg-[rgba(212,175,55,0.2)] text-[#D4AF37] border border-[#D4AF37]/50 shadow-[0_0_15px_rgba(212,175,55,0.2)]'
                : 'bg-[rgba(26,31,46,0.6)] text-[#A09080] border border-transparent hover:border-[rgba(212,175,55,0.3)]'
            }`}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </motion.button>
        ))}
      </div>

      {/* Projects Grid - ENHANCEMENTS 2 & 3: Circular Progress + Quick Actions */}
      <div className="flex-1 overflow-y-auto">
        {filteredProjects.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <div className="text-5xl mb-4 opacity-30">🏛️</div>
            <p className="text-[#A09080] text-lg">No projects found</p>
            <p className="text-[#6B5B4F] text-sm mt-2">Forge your first creation to begin</p>
            <motion.button
              onClick={() => router.push('/dashboard/factory/new')}
              className="mt-4 px-6 py-2 bg-[rgba(212,175,55,0.1)] text-[#D4AF37] border border-[rgba(212,175,55,0.3)] rounded-lg transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Create First Project
            </motion.button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 pb-8">
            {filteredProjects.map((project, index) => (
              <ProjectCard
                key={project.id}
                project={project}
                index={index}
                onPause={handlePauseProject}
                onArchive={handleArchiveProject}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

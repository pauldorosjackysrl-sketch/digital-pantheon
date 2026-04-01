'use client';

import { useState } from 'react';
import { useTasks } from '@/hooks/useTasks';
import { Task, Subtask } from '@/types/tasks';
import { OfferingModal } from '@/components/OfferingModal';

const taskTypes: Record<string, string> = {
  // Command
  kronos: 'Fleet Command',
  
  // Olympian Council
  zeus: 'Coding Orchestration',
  athena: 'Security Audit',
  hephaestus: 'Infrastructure',
  hermes: 'Research',
  thoth: 'Documentation',
  aphrodite: 'Design Task',
  apollo: 'Implementation',
  
  // Specialists
  talos: 'Quality Assurance',
  argus: 'Monitoring',
  daedalus: 'Architecture',
  prometheus: 'Planning',
  heimdall: 'Gateway Security',
  helios: 'Analytics',
  heracles: 'Heavy Processing',
  minerva: 'Strategic Analysis',
  vulcan: 'Refactoring',
  fortuna: 'Risk Analysis',
  plutus: 'Cost Optimization',
  
  // CLI
  odin: 'Code Review (Claude)',
  loki: 'Quick Scripts (Codex)',
  ra: 'Complex Refactor (Kimi)',
  thor: 'Heavy Tasks (Kimi)',
  
  // Atmosphere
  aura: 'Environment Setup',
  dante: 'Workflow Optimization',
  
  // Default
  user: 'User Task',
};

// Status configuration aligned with Pantheon 6-stage workflow
// Offerings -> Blessed -> Forging -> Trials -> Judgment -> Ascended
const statusConfig: Record<Task['status'], { label: string; className: string; stage: string; description: string }> = {
  inbox: {
    label: 'Inbox',
    className: 'border-stone-400/30 bg-stone-500/10 text-stone-200',
    stage: 'Offerings',
    description: 'Awaiting divine blessing',
  },
  assigned: {
    label: 'Assigned',
    className: 'border-blue-400/30 bg-blue-500/10 text-blue-200',
    stage: 'Blessed',
    description: 'Divinely assigned, awaiting forge',
  },
  in_progress: {
    label: 'In Progress',
    className: 'border-orange-400/30 bg-orange-500/10 text-orange-200',
    stage: 'Forging',
    description: 'Being forged in Hephaestus\' fire',
  },
  testing: {
    label: 'Testing',
    className: 'border-amber-500/30 bg-amber-500/10 text-amber-200',
    stage: 'Trials',
    description: 'Trials of testing and validation',
  },
  review: {
    label: 'Review',
    className: 'border-amber-400/30 bg-amber-400/10 text-amber-300',
    stage: 'Judgment',
    description: 'Awaiting Athena\'s judgment',
  },
  done: {
    label: 'Done',
    className: 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200',
    stage: 'Ascended',
    description: 'Task has ascended to the Elysian Fields',
  },
};

function formatAgentName(assignee: string): string {
  if (!assignee) return 'Unassigned';
  return assignee
    .split(/[-_]/)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function getTaskType(assignee: string): string {
  return taskTypes[assignee?.toLowerCase()] || 'General Task';
}

function getAgentEmoji(assignee: string): string {
  const emojis: Record<string, string> = {
    hermes: '📚',
    aphrodite: '🎨',
    athena: '🛡️',
    hephaestus: '🔨',
    zeus: '⚡',
    kronos: '⏳',
    thoth: '📚',
    apollo: '☀️',
    user: '👤',
  };
  return emojis[assignee?.toLowerCase()] || '🤖';
}

function formatDate(dateStr: string | undefined): string {
  if (!dateStr) return 'Unknown';
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  
  return date.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
  });
}

function formatRuntime(task: Task): string {
  const start = new Date(task.createdAt).getTime();
  if (Number.isNaN(start)) return 'Runtime unavailable';

  const endSource = task.status === 'done'
    ? task.completedAt || task.updatedAt || task.createdAt
    : task.updatedAt || new Date().toISOString();
  const end = new Date(endSource || new Date()).getTime();
  const elapsedMs = Math.max(end - start, 0);
  const totalMinutes = Math.floor(elapsedMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours > 0) return `${hours}h ${minutes}m`;
  if (totalMinutes > 0) return `${totalMinutes}m`;
  const seconds = Math.max(Math.floor(elapsedMs / 1000), 0);
  return `${seconds}s`;
}

// Greek-themed columns representing the 6 stages of divine workflow
// Aligned with Pantheon doctrine: Offerings -> Blessed -> Forging -> Trials -> Judgment -> Ascended
const columns = [
  { id: 'inbox', title: 'Offerings', subtitle: 'Gifts to the Gods', color: 'border-stone-400', icon: '🏺', divine: 'Hermes', description: 'New tasks await divine blessing' },
  { id: 'assigned', title: 'Blessed', subtitle: 'Divine Assignment', color: 'border-blue-400', icon: '✨', divine: 'Apollo', description: 'Assigned and ready for work' },
  { id: 'in_progress', title: 'Forging', subtitle: 'Hephaestus\' Fire', color: 'border-orange-500', icon: '🔥', divine: 'Hephaestus', description: 'Actively being crafted' },
  { id: 'testing', title: 'Trials', subtitle: 'Forge of Testing', color: 'border-amber-500', icon: '⚔️', divine: 'Talos', description: 'Quality trials in progress' },
  { id: 'review', title: 'Judgment', subtitle: 'Athena\'s Wisdom', color: 'border-amber-400', icon: '🦉', divine: 'Athena', description: 'Awaiting final approval' },
  { id: 'done', title: 'Ascended', subtitle: 'Elysian Fields', color: 'border-emerald-500', icon: '👑', divine: 'Zeus', description: 'Completed and celebrated' },
] as const;

export default function TasksPage() {
  const { tasks, subtasks, loading, error, staleTaskCount, setIncludeStale, includeStale, createTask, refresh, cleanupStaleTasks, updateTask } = useTasks(10000);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCleaningUp, setIsCleaningUp] = useState(false);
  const [cleanupResult, setCleanupResult] = useState<{ success: boolean; message: string } | null>(null);

  const getPriorityDivineMark = (priority: string) => {
    switch (priority) {
      case 'urgent': return { color: 'bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.8)]', mark: '⚡ Wrath of Zeus', icon: '🔴' };
      case 'high': return { color: 'bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.6)]', mark: '🔥 Blessing of Ares', icon: '🟠' };
      case 'medium': return { color: 'bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.5)]', mark: '✨ Favor of Athena', icon: '🟡' };
      default: return { color: 'bg-stone-500', mark: '☁️ Whim of Zephyr', icon: '⚪' };
    }
  };

  const getColumnTasks = (columnId: string): Task[] => {
    return tasks.filter(task => task.status === columnId);
  };

  const handleCleanupStale = async () => {
    if (!confirm('This will permanently delete stale tasks (test tasks older than 7 days or stuck tasks). Continue?')) {
      return;
    }
    setIsCleaningUp(true);
    setCleanupResult(null);
    try {
      const result = await cleanupStaleTasks();
      setCleanupResult({
        success: result.success,
        message: result.message || (result.success ? `Cleaned up ${result.count} stale task(s)` : 'Cleanup failed'),
      });
      // Clear result after 5 seconds
      setTimeout(() => setCleanupResult(null), 5000);
    } catch (err) {
      setCleanupResult({
        success: false,
        message: err instanceof Error ? err.message : 'Cleanup failed',
      });
    } finally {
      setIsCleaningUp(false);
    }
  };

  // Valid transitions for the 6-stage divine workflow
  const validTransitions: Record<Task['status'], Task['status'][]> = {
    inbox: ['assigned', 'in_progress'],
    assigned: ['in_progress', 'inbox'],
    in_progress: ['testing', 'assigned'],
    testing: ['review', 'in_progress'],
    review: ['done', 'testing', 'in_progress'],
    done: ['review'],
  };

  // Stage display names for transitions
  const stageNames: Record<Task['status'], string> = {
    inbox: 'Offerings',
    assigned: 'Blessed',
    in_progress: 'Forging',
    testing: 'Trials',
    review: 'Judgment',
    done: 'Ascended',
  };

  const [transitionError, setTransitionError] = useState<string | null>(null);

  const handleStatusTransition = async (task: Task, newStatus: Task['status']) => {
    setTransitionError(null);
    const allowed = validTransitions[task.status];

    if (!allowed.includes(newStatus)) {
      setTransitionError(`Cannot move from ${stageNames[task.status]} to ${stageNames[newStatus]}`);
      setTimeout(() => setTransitionError(null), 5000);
      return;
    }

    const success = await updateTask(task.id, {
      status: newStatus,
      oldStatus: task.status,
    });

    if (!success) {
      setTransitionError('Failed to update task status. Check console for details.');
      setTimeout(() => setTransitionError(null), 5000);
    }
  };

  // Get transition buttons for a task
  const getTransitionButtons = (task: Task) => {
    const allowed = validTransitions[task.status];
    return allowed.map(targetStatus => ({
      target: targetStatus,
      label: stageNames[targetStatus],
      icon: targetStatus === 'done' ? '👑' :
            targetStatus === 'review' ? '🦉' :
            targetStatus === 'testing' ? '⚔️' :
            targetStatus === 'in_progress' ? '🔥' :
            targetStatus === 'assigned' ? '✨' :
            targetStatus === 'inbox' ? '🏺' : '→',
    }));
  };

  const handleNewTask = async (agentId: string, prompt: string, project: string | null) => {
    setIsSubmitting(true);
    try {
      // Validate project path before sending
      if (!project || !project.trim()) {
        alert('Project path is required. All tasks must target a specific project.');
        setIsSubmitting(false);
        return;
      }

      if (!project.startsWith('/data/repos/')) {
        alert('Project path must be under /data/repos/');
        setIsSubmitting(false);
        return;
      }

      const result = await createTask({
        title: prompt.slice(0, 100) + (prompt.length > 100 ? '...' : ''),
        description: prompt,
        assignee: agentId,
        priority: 'medium',
        project: project || ''
      });

      if (result.success) {
        setIsModalOpen(false);
        // Show orchestration feedback if Zeus was assigned
        if (agentId.toLowerCase() === 'zeus') {
          const subtaskCount = result.task?.metadata?.subtaskCount;
          console.log(`⚡ Zeus orchestrated ${subtaskCount || 'multiple'} subtasks`);
        }
      } else {
        // Enhanced error display
        const errorMsg = result.message || 'Failed to create task';
        if (errorMsg.includes('Project path')) {
          alert(`📁 Project Path Error: ${errorMsg}`);
        } else {
          alert(errorMsg);
        }
      }
    } catch (err) {
      alert('Error creating task: ' + (err instanceof Error ? err.message : 'Unknown error'));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading && tasks.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="relative w-24 h-24 mx-auto mb-6">
            <div className="absolute inset-0 rounded-full border-2 border-[rgba(212,175,55,0.2)]" />
            <div className="absolute inset-0 rounded-full border-t-2 border-r-2 border-[#D4AF37] animate-spin" />
            <div className="absolute inset-2 rounded-full border-2 border-[rgba(212,175,55,0.3)] animate-spin" style={{ animationDirection: 'reverse' }} />
            <div className="absolute inset-0 flex items-center justify-center text-3xl">📜</div>
          </div>
          <p className="text-[#B8941F] divine-heading text-sm tracking-widest">Consulting the Oracle...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="text-4xl mb-4">⚠️</div>
          <p className="text-red-400">{error}</p>
          <button 
            onClick={refresh}
            className="mt-4 px-4 py-2 bg-[#D4AF37] text-[#0D1117] rounded"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header - Temple Style */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-6">
          {/* Decorative column */}
          <div className="hidden md:flex flex-col items-center">
            <div className="w-4 h-16 column-texture rounded-t" />
            <div className="w-6 h-2 column-capital" />
          </div>
          
          <div>
            <h1 className="text-3xl font-bold text-gold-gradient divine-heading tracking-[0.15em] flex items-center gap-3">
              📜 SCROLLS OF LABOR
            </h1>
            <p className="text-[#A09080] text-sm mt-1 tracking-wide">
              🌟 Supabase Connected
              <span className="mx-2">•</span>
              {tasks.length} Sacred Tasks
              <span className="mx-2">•</span>
              Auto-orchestration Active
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          {staleTaskCount > 0 && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIncludeStale(!includeStale)}
                className={`px-3 py-2 rounded-lg border transition-all text-sm flex items-center gap-2 ${
                  includeStale
                    ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                    : 'bg-stone-500/10 border-stone-500/30 text-stone-400 hover:bg-stone-500/20'
                }`}
                title={includeStale ? 'Hide stale tasks' : 'Show stale tasks'}
              >
                <span>🕸️</span>
                <span>{staleTaskCount} stale</span>
              </button>
              <button
                onClick={handleCleanupStale}
                disabled={isCleaningUp}
                className="px-3 py-2 rounded-lg border border-red-500/30 bg-red-500/10 text-red-300 hover:bg-red-500/20 transition-all text-sm flex items-center gap-2 disabled:opacity-50"
                title="Clean up stale tasks"
              >
                {isCleaningUp ? '⏳' : '🗑️'}
                <span>Cleanup</span>
              </button>
            </div>
          )}
          {cleanupResult && (
            <div className={`px-3 py-1 rounded text-sm ${cleanupResult.success ? 'text-emerald-400' : 'text-red-400'}`}>
              {cleanupResult.message}
            </div>
          )}
          {transitionError && (
            <div className="px-3 py-1 rounded text-sm text-amber-400 bg-amber-500/10 border border-amber-500/20">
              ⚠️ {transitionError}
            </div>
          )}
          <button
            onClick={refresh}
            disabled={loading}
            className="p-3 rounded-full bg-[rgba(212,175,55,0.1)] border border-[rgba(212,175,55,0.3)] text-[#D4AF37] hover:bg-[rgba(212,175,55,0.2)] hover:shadow-[0_0_20px_rgba(212,175,55,0.3)] transition-all disabled:opacity-50"
            title="Refresh Tasks"
          >
            {loading ? '⏳' : '🔄'}
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-6 py-3 bg-gradient-to-r from-[#B8941F] via-[#D4AF37] to-[#B8941F] text-[#0D1117] font-bold rounded-lg hover:shadow-[0_0_30px_rgba(212,175,55,0.5)] transition-all duration-300 divine-heading tracking-wider flex items-center gap-2"
          >
            <span>✨</span>
            <span>Make Offering</span>
            <span>✨</span>
          </button>
        </div>
      </div>

      {/* Kanban Board - Temple Pillars Style */}
      <div className="flex-1 flex gap-5 overflow-x-auto pb-4 min-h-0">
        {columns.map((column) => (
          <div
            key={column.id}
            className={`flex-shrink-0 w-72 flex flex-col max-h-full relative`}
          >
            {/* Column Header - Capital Style */}
            <div className={`bg-gradient-to-br from-[rgba(26,31,46,0.95)] to-[rgba(13,17,23,0.98)] rounded-t-lg border-t-4 ${column.color} border-x border-b-0 border-[rgba(212,175,55,0.2)] relative overflow-hidden`}>
              {/* Decorative top */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[rgba(212,175,55,0.5)] to-transparent" />
              
              <div className="p-4">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{column.icon}</span>
                    <h2 className="font-bold text-[#E8E4DC] divine-heading tracking-wider text-sm">
                      {column.title}
                    </h2>
                  </div>
                  <span className="text-xs text-[#A09080] bg-[rgba(139,115,85,0.2)] px-2 py-1 rounded-full border border-[rgba(139,115,85,0.3)]">
                    {getColumnTasks(column.id).length}
                  </span>
                </div>
                <p className="text-[10px] text-[#A09080] uppercase tracking-wider">
                  {column.subtitle}
                </p>
                <p className="text-[9px] text-[#B8941F] uppercase tracking-[0.2em] mt-1">
                  Realm of {column.divine}
                </p>
              </div>
              
              {/* Column capital decoration */}
              <div className="h-2 bg-gradient-to-r from-[rgba(212,175,55,0.1)] via-[rgba(212,175,55,0.3)] to-[rgba(212,175,55,0.1)]" />
            </div>

            {/* Column Body - Scroll Container */}
            <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-gradient-to-b from-[rgba(26,31,46,0.8)] to-[rgba(13,17,23,0.9)] border-x border-[rgba(212,175,55,0.15)] relative">
              {/* Fluting effect */}
              <div className="absolute inset-0 pointer-events-none opacity-30">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className="absolute top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-[rgba(212,175,55,0.2)] to-transparent"
                    style={{ left: `${20 + i * 15}%` }}
                  />
                ))}
              </div>
              
              {getColumnTasks(column.id).map((task, index) => {
                const priority = getPriorityDivineMark(task.priority);
                const status = statusConfig[task.status];
                const taskSubtasks = subtasks[task.id] || [];
                
                const taskStage = statusConfig[task.status]?.stage || task.status;

                return (
                  <div
                    key={task.id}
                    className="relative bg-gradient-to-br from-[rgba(26,31,46,0.95)] to-[rgba(13,17,23,0.98)] p-4 rounded-lg border border-[rgba(212,175,55,0.15)] hover:border-[rgba(212,175,55,0.4)] transition-all duration-300 cursor-pointer group hover:shadow-[0_0_20px_rgba(212,175,55,0.15)]"
                    style={{ animationDelay: `${index * 0.05}s` }}
                  >
                    {/* Stage indicator ribbon */}
                    <div className="absolute top-0 left-0 w-1 h-full rounded-l-lg"
                      style={{
                        background: column.color.replace('border-', '').includes('stone') ? '#78716c' :
                                   column.color.replace('border-', '').includes('blue') ? '#60a5fa' :
                                   column.color.replace('border-', '').includes('orange') ? '#f97316' :
                                   column.color.replace('border-', '').includes('amber') ? '#f59e0b' :
                                   column.color.replace('border-', '').includes('emerald') ? '#10b981' : '#D4AF37'
                      }}
                    />

                    {/* Priority indicator */}
                    <div className={`absolute top-0 right-0 w-16 h-16 overflow-hidden rounded-tr-lg pointer-events-none`}>
                      <div className={`absolute top-2 right-2 w-3 h-3 rounded-full ${priority.color}`} />
                    </div>

                    <div className="flex items-start justify-between mb-3 pr-4 pl-2">
                      <div className="min-w-0">
                        <h3 className="font-semibold text-[#F5F1E8] group-hover:text-[#D4AF37] transition-colors leading-tight">
                          {task.title}
                        </h3>
                        <p className="mt-1 text-[11px] text-[#A09080] leading-relaxed">
                          {formatAgentName(task.assignee)} • {formatRuntime(task)} • <span className="text-[#B8941F]">{taskStage}</span>
                        </p>
                      </div>
                    </div>

                    {task.description && !task.description.startsWith('Channel:') && (
                      <p className="text-xs text-[#A09080] mb-3 line-clamp-2 leading-relaxed pl-2">
                        {task.description}
                      </p>
                    )}

                    {/* Project Path - Enforced */}
                    {task.metadata?.project ? (
                      <div className="mb-3 flex items-center gap-1.5 text-[10px] text-[#4A9B9B] bg-[rgba(74,155,155,0.1)] px-2 py-1 rounded border border-[rgba(74,155,155,0.2)] ml-2">
                        <span>📁</span>
                        <span className="truncate font-mono" title={task.metadata.project}>{task.metadata.project}</span>
                      </div>
                    ) : (
                      <div className="mb-3 flex items-center gap-1.5 text-[10px] text-amber-400 bg-amber-500/10 px-2 py-1 rounded border border-amber-500/20 ml-2">
                        <span>⚠️</span>
                        <span className="truncate">No project path</span>
                      </div>
                    )}

                    {/* Orchestration Indicator */}
                    {task.metadata?.orchestrated && (
                      <div className="mb-3 flex items-center gap-1.5 text-[10px] text-[#D4AF37] bg-[rgba(212,175,55,0.1)] px-2 py-1 rounded border border-[rgba(212,175,55,0.2)] ml-2">
                        <span>⚡</span>
                        <span>Orchestrated by {task.metadata.orchestrationType === 'zeus' ? 'Zeus' : 'System'}</span>
                        {task.metadata.subtaskCount !== undefined && (
                          <span className="ml-auto text-[#8B7355]">({task.metadata.subtaskCount} subtasks)</span>
                        )}
                      </div>
                    )}

                    {/* Transition History - Last 2 transitions */}
                    {task.metadata?.transitionHistory && task.metadata.transitionHistory.length > 0 && (
                      <div className="mb-3 p-2 bg-[rgba(139,115,85,0.05)] rounded border border-[rgba(139,115,85,0.1)] ml-2">
                        <p className="text-[10px] text-[#8B7355] mb-1 uppercase tracking-wider">Journey</p>
                        <div className="space-y-1">
                          {(task.metadata.transitionHistory as Array<{from: string; to: string; at: string; by?: string}>).slice(-2).map((t, i) => (
                            <div key={i} className="flex items-center gap-1.5 text-[9px]">
                              <span className="text-[#6B5B4F]">{statusConfig[t.from as Task['status']]?.stage || t.from}</span>
                              <span className="text-[#4A9B9B]">→</span>
                              <span className="text-[#B8941F]">{statusConfig[t.to as Task['status']]?.stage || t.to}</span>
                              <span className="ml-auto text-[#6B5B4F]">{formatDate(t.at)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Subtasks indicator */}
                    {taskSubtasks.length > 0 && (
                      <div className="mb-3 p-2 bg-[rgba(212,175,55,0.05)] rounded border border-[rgba(212,175,55,0.1)] ml-2">
                        <p className="text-[10px] text-[#B8941F] mb-1">⚡ {taskSubtasks.length} Subtask{taskSubtasks.length > 1 ? 's' : ''}</p>
                        {taskSubtasks.slice(0, 3).map(st => (
                          <div key={st.id} className="flex items-center gap-2 text-[10px] text-[#8B7355]">
                            <span>{st.status === 'in_progress' ? '⏳' : st.status === 'completed' ? '✅' : st.status === 'failed' ? '❌' : '⭕'}</span>
                            <span className="truncate">{st.title}</span>
                          </div>
                        ))}
                        {taskSubtasks.length > 3 && (
                          <div className="text-[9px] text-[#6B5B4F] mt-1">+{taskSubtasks.length - 3} more...</div>
                        )}
                      </div>
                    )}

                    {/* Divine Assignment */}
                    <div className="flex items-center justify-between pl-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-[#D4AF37] bg-[rgba(212,175,55,0.1)] px-2 py-1 rounded-full border border-[rgba(212,175,55,0.2)]">
                          {getAgentEmoji(task.assignee)} {formatAgentName(task.assignee)}
                        </span>
                        <span className={`text-[10px] uppercase tracking-[0.15em] px-2 py-1 rounded-full border ${status.className}`}>
                          {status.label}
                        </span>
                      </div>

                      {/* Priority badge */}
                      <span className="text-[9px] text-[#A09080] uppercase tracking-wider flex items-center gap-1">
                        {priority.icon} {task.priority}
                      </span>
                    </div>

                    <p className="text-[10px] text-[#6B5B4F] mt-3 pt-2 border-t border-[rgba(139,115,85,0.2)] tracking-wide pl-2">
                      Created {formatDate(task.createdAt)}
                      {task.metadata?.startedAt && task.status !== 'done' && ` • Started ${formatDate(task.metadata.startedAt)}`}
                      {task.metadata?.completedAt && task.status === 'done' && ` • Ascended ${formatDate(task.metadata.completedAt)}`}
                    </p>

                    {/* Transition Actions */}
                    <div className="mt-3 pt-3 border-t border-[rgba(139,115,85,0.2)] pl-2">
                      <p className="text-[10px] text-[#6B5B4F] mb-2 uppercase tracking-wider">Advance to</p>
                      <div className="flex flex-wrap gap-1.5">
                        {getTransitionButtons(task).map(btn => (
                          <button
                            key={btn.target}
                            onClick={() => handleStatusTransition(task, btn.target)}
                            className="px-2 py-1 text-[9px] rounded bg-[rgba(212,175,55,0.1)] text-[#B8941F] hover:bg-[rgba(212,175,55,0.2)] border border-[rgba(212,175,55,0.2)] transition-all flex items-center gap-1"
                            title={`Move to ${btn.label}`}
                          >
                            <span>{btn.icon}</span>
                            <span>{btn.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Hover divine glow */}
                    <div className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                      style={{
                        background: 'radial-gradient(ellipse at center, rgba(212,175,55,0.08) 0%, transparent 70%)',
                      }}
                    />
                  </div>
                );
              })}
              
              {getColumnTasks(column.id).length === 0 && (
                <div className="text-center py-8">
                  <div className="text-3xl mb-2 opacity-30">🏛️</div>
                  <p className="text-[#A09080] text-xs uppercase tracking-wider">Empty Sanctum</p>
                </div>
              )}
            </div>

            {/* Column Base */}
            <div className="h-3 bg-gradient-to-b from-[rgba(139,115,85,0.3)] to-[rgba(139,115,85,0.1)] rounded-b-lg border-x border-b border-[rgba(212,175,55,0.15)]" />
          </div>
        ))}
      </div>

      {/* Offering Modal */}
      <OfferingModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleNewTask}
        agents={[]}
        loading={isSubmitting}
      />
    </div>
  );
}

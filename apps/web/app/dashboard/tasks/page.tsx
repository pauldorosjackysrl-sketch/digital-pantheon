'use client';

import { useState } from 'react';
import { useOpenClawRealtime } from '@/hooks/useOpenClaw';
import { OpenClawTask } from '@/types/openclaw';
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
};

const statusConfig: Record<OpenClawTask['status'], { label: string; className: string }> = {
  inbox: {
    label: 'Queued',
    className: 'border-stone-400/30 bg-stone-500/10 text-stone-200',
  },
  assigned: {
    label: 'Assigned',
    className: 'border-[#D4AF37]/30 bg-[#D4AF37]/10 text-[#F0D77A]',
  },
  in_progress: {
    label: 'In Progress',
    className: 'border-orange-400/30 bg-orange-500/10 text-orange-200',
  },
  testing: {
    label: 'Testing',
    className: 'border-violet-400/30 bg-violet-500/10 text-violet-200',
  },
  review: {
    label: 'Review',
    className: 'border-amber-400/30 bg-amber-500/10 text-amber-200',
  },
  done: {
    label: 'Completed',
    className: 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200',
  },
};

function getSessionKey(task: OpenClawTask): string {
  const metadata = task.metadata ?? {};
  const sessionKey = metadata.sessionKey;
  return typeof sessionKey === 'string' ? sessionKey : '';
}

function extractAgentName(value: string): string {
  if (!value) return 'agent';

  const sessionMatch = /g-agent-([a-z]+)(?:-subagent)?/i.exec(value);
  if (sessionMatch) {
    return sessionMatch[1].toLowerCase();
  }

  const cleaned = value
    .replace(/^webchat:/i, '')
    .replace(/^g-agent-/i, '')
    .replace(/-subagent.*$/i, '')
    .replace(/^agent[_-]?/i, '')
    .trim();

  const agentMatch = /^[a-z]+/i.exec(cleaned);
  return agentMatch ? agentMatch[0].toLowerCase() : cleaned.toLowerCase();
}

function resolveAgentId(task: OpenClawTask): string {
  return extractAgentName(getSessionKey(task) || task.assignee || task.title || '');
}

function formatAgentName(task: OpenClawTask): string {
  const name = resolveAgentId(task);
  return name
    .split(/[-_]/)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function getTaskType(task: OpenClawTask): string {
  return taskTypes[resolveAgentId(task)] || 'General Task';
}

function getAgentEmoji(task: OpenClawTask): string {
  const name = resolveAgentId(task);
  const emojis: Record<string, string> = {
    hermes: '📚',
    aphrodite: '🎨',
    athena: '🛡️',
    hephaestus: '🔨',
    zeus: '⚡',
  };
  return emojis[name] || '🤖';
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

function formatRuntime(task: OpenClawTask): string {
  const start = new Date(task.createdAt).getTime();
  if (Number.isNaN(start)) return 'Runtime unavailable';

  const endSource = task.status === 'done'
    ? task.completedAt || task.updatedAt || task.createdAt
    : task.updatedAt || new Date().toISOString();
  const end = new Date(endSource).getTime();
  const elapsedMs = Math.max(end - start, 0);
  const totalMinutes = Math.floor(elapsedMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours > 0) return `${hours}h ${minutes}m runtime`;
  if (totalMinutes > 0) return `${totalMinutes}m runtime`;
  const seconds = Math.max(Math.floor(elapsedMs / 1000), 0);
  return `${seconds}s runtime`;
}

function getCleanTaskTitle(task: OpenClawTask): string {
  return `${formatAgentName(task)}: ${getTaskType(task)}`;
}

function getTaskSubtitle(task: OpenClawTask): string {
  const parts = [formatRuntime(task), statusConfig[task.status].label];
  if (task.updatedAt) {
    parts.push(`Updated ${formatDate(task.updatedAt)}`);
  }
  return parts.join(' • ');
}

export default function TasksPage() {
  const { tasks, loading, error, wsConnected, lastUpdate, refresh, spawnAgent } = useOpenClawRealtime(10000);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Greek-themed columns representing stages of divine labor
  const columns = [
    { id: 'inbox', title: 'Offerings', subtitle: 'Gifts to the Gods', color: 'border-stone-400', icon: '🏺', divine: 'Hermes' },
    { id: 'assigned', title: 'Blessed', subtitle: 'Divine Assignment', color: 'border-[#D4AF37]', icon: '⚡', divine: 'Zeus' },
    { id: 'in_progress', title: 'Forging', subtitle: 'Hephaestus\' Fire', color: 'border-orange-500', icon: '🔥', divine: 'Hephaestus' },
    { id: 'testing', title: 'Trials', subtitle: 'Labors of Hercules', color: 'border-purple-500', icon: '🦁', divine: 'Hera' },
    { id: 'review', title: 'Judgment', subtitle: 'Athena\'s Wisdom', color: 'border-amber-400', icon: '🦉', divine: 'Athena' },
    { id: 'done', title: 'Ascended', subtitle: 'Elysian Fields', color: 'border-emerald-500', icon: '👑', divine: 'Apollo' },
  ] as const;

  const getPriorityDivineMark = (priority: string) => {
    switch (priority) {
      case 'urgent': return { color: 'bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.8)]', mark: '⚡ Wrath of Zeus', icon: '🔴' };
      case 'high': return { color: 'bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.6)]', mark: '🔥 Blessing of Ares', icon: '🟠' };
      case 'medium': return { color: 'bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.5)]', mark: '✨ Favor of Athena', icon: '🟡' };
      default: return { color: 'bg-stone-500', mark: '☁️ Whim of Zephyr', icon: '⚪' };
    }
  };

  const getColumnTasks = (columnId: string): OpenClawTask[] => {
    return tasks.filter(task => task.status === columnId);
  };

  const handleNewTask = async (agentId: string, prompt: string) => {
    setIsSubmitting(true);
    try {
      await spawnAgent(agentId, prompt);
      setIsModalOpen(false);
      // Show success message or toast here
    } catch {
      alert('⚡ The gods are displeased. Check the console for divine wisdom.');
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
              {wsConnected ? '🌟 Divine Connection Established' : '⏳ Seeking the Oracle'} 
              <span className="mx-2">•</span>
              {tasks.length} Sacred Tasks
              <span className="mx-2">•</span>
              {lastUpdate ? ` Last Prophecy: ${lastUpdate.toLocaleTimeString()}` : ' Consulting...'}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={refresh}
            disabled={loading}
            className="p-3 rounded-full bg-[rgba(212,175,55,0.1)] border border-[rgba(212,175,55,0.3)] text-[#D4AF37] hover:bg-[rgba(212,175,55,0.2)] hover:shadow-[0_0_20px_rgba(212,175,55,0.3)] transition-all disabled:opacity-50"
            title="Seek New Prophecies"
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
            className={`flex-shrink-0 w-80 flex flex-col max-h-full relative`}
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
                return (
                  <div
                    key={task.id}
                    className="relative bg-gradient-to-br from-[rgba(26,31,46,0.95)] to-[rgba(13,17,23,0.98)] p-4 rounded-lg border border-[rgba(212,175,55,0.15)] hover:border-[rgba(212,175,55,0.4)] transition-all duration-300 cursor-pointer group hover:shadow-[0_0_20px_rgba(212,175,55,0.15)]"
                    style={{ animationDelay: `${index * 0.05}s` }}
                  >
                    {/* Priority indicator */}
                    <div className={`absolute top-0 right-0 w-16 h-16 overflow-hidden rounded-tr-lg pointer-events-none`}>
                      <div className={`absolute top-2 right-2 w-3 h-3 rounded-full ${priority.color}`} />
                    </div>
                    
                    <div className="flex items-start justify-between mb-3 pr-4">
                      <div className="min-w-0">
                        <h3 className="font-semibold text-[#F5F1E8] group-hover:text-[#D4AF37] transition-colors leading-tight">
                          {getCleanTaskTitle(task)}
                        </h3>
                        <p className="mt-1 text-[11px] text-[#A09080] leading-relaxed">
                          {getTaskSubtitle(task)}
                        </p>
                      </div>
                    </div>
                    
                    {task.description && !task.description.startsWith('Channel:') && (
                      <p className="text-xs text-[#A09080] mb-3 line-clamp-2 leading-relaxed">
                        {task.description}
                      </p>
                    )}
                    
                    {/* Divine Assignment */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-[#D4AF37] bg-[rgba(212,175,55,0.1)] px-2 py-1 rounded-full border border-[rgba(212,175,55,0.2)]">
                          {getAgentEmoji(task)} {formatAgentName(task)}
                        </span>
                        <span className={`text-[10px] uppercase tracking-[0.18em] px-2 py-1 rounded-full border ${status.className}`}>
                          {status.label}
                        </span>
                      </div>
                      
                      {/* Priority badge */}
                      <span className="text-[9px] text-[#A09080] uppercase tracking-wider flex items-center gap-1">
                        {priority.icon} {task.priority}
                      </span>
                    </div>
                    
                    <p className="text-[10px] text-[#6B5B4F] mt-3 pt-2 border-t border-[rgba(139,115,85,0.2)] tracking-wide">
                      Created {formatDate(task.createdAt)}
                    </p>
                    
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

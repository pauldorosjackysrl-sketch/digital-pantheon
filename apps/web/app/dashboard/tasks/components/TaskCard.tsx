'use client';

import { useState } from 'react';
import { OpenClawTask } from '@/types/openclaw';
import { Subtask } from '@/types/tasks';

interface TaskCardProps {
  task: OpenClawTask;
  subtasks?: Subtask[];
  onClick?: () => void;
}

const agentAvatars: Record<string, { icon: string; color: string; name: string }> = {
  zeus: { icon: '⚡', color: '#D4AF37', name: 'Zeus' },
  aphrodite: { icon: '🌸', color: '#FFB6C1', name: 'Aphrodite' },
  apollo: { icon: '☀️', color: '#FFA500', name: 'Apollo' },
  hermes: { icon: '📡', color: '#87CEEB', name: 'Hermes' },
  athena: { icon: '🛡️', color: '#A09080', name: 'Athena' },
  hephaestus: { icon: '🔨', color: '#CD5C5C', name: 'Hephaestus' },
  heracles: { icon: '💪', color: '#FF6B6B', name: 'Heracles' },
  thoth: { icon: '📚', color: '#DDA0DD', name: 'Thoth' },
};

const priorityConfig = {
  urgent: { color: 'bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.8)]', label: '⚡ Wrath of Zeus', icon: '🔴' },
  high: { color: 'bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.6)]', label: '🔥 Blessing of Ares', icon: '🟠' },
  medium: { color: 'bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.5)]', label: '✨ Favor of Athena', icon: '🟡' },
  low: { color: 'bg-stone-500', label: '☁️ Whim of Zephyr', icon: '⚪' },
};

const statusConfig: Record<string, { label: string; color: string; bgColor: string }> = {
  inbox: { label: '🏺 Offering', color: 'text-stone-400', bgColor: 'bg-stone-500/20' },
  assigned: { label: '⚡ Blessed', color: 'text-[#D4AF37]', bgColor: 'bg-[#D4AF37]/20' },
  in_progress: { label: '🔥 Forging', color: 'text-orange-500', bgColor: 'bg-orange-500/20' },
  testing: { label: '🦁 Trials', color: 'text-purple-400', bgColor: 'bg-purple-500/20' },
  review: { label: '🦉 Judgment', color: 'text-amber-400', bgColor: 'bg-amber-400/20' },
  done: { label: '👑 Ascended', color: 'text-emerald-500', bgColor: 'bg-emerald-500/20' },
};

export function TaskCard({ task, subtasks = [], onClick }: TaskCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const priority = priorityConfig[task.priority];
  const status = statusConfig[task.status] || statusConfig.inbox;
  const assignee = task.assignee ? agentAvatars[task.assignee.toLowerCase()] : null;
  const hasSubtasks = subtasks.length > 0;

  return (
    <div
      className="relative bg-gradient-to-br from-[#1A1A24] to-[#0D0D12] p-4 rounded-lg border border-[#4A4A5A]/50 hover:border-[#D4AF37]/50 transition-all duration-300 cursor-pointer group"
      onClick={() => {
        setIsExpanded(!isExpanded);
        onClick?.();
      }}
    >
      {/* Priority Indicator */}
      <div className="absolute top-0 right-0 w-16 h-16 overflow-hidden rounded-tr-lg pointer-events-none">
        <div className={`absolute top-3 right-3 w-3 h-3 rounded-full ${priority.color}`} />
      </div>

      {/* Header */}
      <div className="flex items-start justify-between mb-3 pr-4">
        <h3 className="font-semibold text-[#F8F6F0] group-hover:text-[#D4AF37] transition-colors leading-tight">
          {task.title}
        </h3>
      </div>

      {/* Description */}
      {task.description && (
        <p className="text-xs text-[#8A8A9A] mb-3 line-clamp-2 leading-relaxed">
          {task.description}
        </p>
      )}

      {/* Meta Row */}
      <div className="flex items-center justify-between">
        {/* Assignee */}
        <div className="flex items-center gap-2">
          {assignee ? (
            <div 
              className="flex items-center gap-1.5 px-2 py-1 rounded-full text-xs border"
              style={{ 
                backgroundColor: `${assignee.color}20`,
                borderColor: `${assignee.color}40`,
                color: assignee.color,
              }}
            >
              <span>{assignee.icon}</span>
              <span className="font-medium">{assignee.name}</span>
            </div>
          ) : (
            <span className="text-[10px] text-[#8A8A9A] italic">Unclaimed</span>
          )}
        </div>

        {/* Status Badge */}
        <div className={`px-2 py-0.5 rounded-full text-[10px] uppercase tracking-wider ${status.bgColor} ${status.color} border border-current/30`}>
          {status.label}
        </div>
      </div>

      {/* Priority & Subtasks Row */}
      <div className="flex items-center justify-between mt-2 pt-2 border-t border-[#4A4A5A]/30">
        <span className="text-[9px] text-[#8A8A9A] uppercase tracking-wider flex items-center gap-1">
          {priority.icon} {task.priority}
        </span>
        
        {hasSubtasks && (
          <div className="flex items-center gap-1 text-[10px] text-[#D4AF37]">
            <span>🔗</span>
            <span>{subtasks.length} subtask{subtasks.length !== 1 ? 's' : ''}</span>
            <span className={`transform transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}>▼</span>
          </div>
        )}
      </div>

      {/* Timestamp */}
      {task.updatedAt && (
        <p className="text-[9px] text-[#6B5B4F] mt-2 uppercase tracking-wider">
          ⏳ {new Date(task.updatedAt).toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric',
            year: 'numeric'
          })}
        </p>
      )}

      {/* Subtasks - Expandable */}
      {hasSubtasks && isExpanded && (
        <div className="mt-4 pt-3 border-t border-[#4A4A5A]/30 space-y-2">
          <p className="text-[10px] text-[#8A8A9A] uppercase tracking-wider mb-2">Divine Subtasks</p>
          {subtasks.map((subtask, index) => {
            const subtaskAssignee = agentAvatars[subtask.assignee.toLowerCase()];
            return (
              <div 
                key={subtask.id}
                className="flex items-center gap-3 p-2 rounded bg-[#0D0D12]/50 border border-[#4A4A5A]/30"
              >
                {/* Dependency Line */}
                <div className="flex flex-col items-center">
                  <div className="w-2 h-2 rounded-full bg-[#D4AF37]/50" />
                  {index < subtasks.length - 1 && (
                    <div className="w-px h-6 bg-gradient-to-b from-[#D4AF37]/50 to-transparent" />
                  )}
                </div>

                {/* Subtask Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs">{subtaskAssignee?.icon || '🤖'}</span>
                    <span className="text-xs text-[#F8F6F0] font-medium truncate">{subtask.title}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`text-[9px] px-1.5 py-0.5 rounded ${
                      subtask.status === 'completed' ? 'bg-emerald-500/20 text-emerald-400' :
                      subtask.status === 'in_progress' ? 'bg-orange-500/20 text-orange-400' :
                      'bg-stone-500/20 text-stone-400'
                    }`}>
                      {subtask.status}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Hover Glow Effect */}
      <div 
        className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at center, rgba(212,175,55,0.08) 0%, transparent 70%)',
        }}
      />
    </div>
  );
}

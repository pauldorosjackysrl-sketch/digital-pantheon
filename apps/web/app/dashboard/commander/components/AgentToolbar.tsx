'use client';

import type { AgentDefinition } from './types';

interface AgentToolbarProps {
  agents: AgentDefinition[];
  onSpawn: (agent: AgentDefinition) => void;
}

export function AgentToolbar({ agents, onSpawn }: AgentToolbarProps) {
  return (
    <div
      className="flex h-12 items-center gap-2 overflow-x-auto border-t border-[rgba(255,255,255,0.05)] bg-[linear-gradient(180deg,rgba(10,10,15,0.96)_0%,rgba(15,15,21,0.98)_100%)] px-6"
      aria-label="Quick spawn agent toolbar"
    >
      <span className="mr-2 shrink-0 text-xs uppercase tracking-[0.24em] text-[#6B6B75]">Spawn Agent:</span>
      {agents.map((agent) => (
        <button
          key={agent.id}
          type="button"
          onClick={() => onSpawn(agent)}
          className="group flex shrink-0 items-center gap-2 rounded-full border border-[rgba(255,255,255,0.1)] bg-transparent px-2.5 py-1.5 text-[#F5F5F0] transition duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
          style={{ backgroundColor: 'transparent' }}
          aria-label={`Spawn ${agent.name} - ${agent.role}`}
          title={`${agent.name} - ${agent.role}`}
        >
          <span
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(255,255,255,0.08)] text-lg transition duration-200 group-hover:scale-110 group-active:scale-95"
            style={{
              backgroundColor: `${agent.color}22`,
              borderColor: `${agent.color}66`,
            }}
          >
            {agent.emoji}
          </span>
          <span className="hidden text-[11px] uppercase tracking-[0.18em] text-[#9A9AA3] md:inline">{agent.name[0]}</span>
        </button>
      ))}
    </div>
  );
}

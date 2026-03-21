'use client';

import type { AgentStatus } from './types';

interface ChatHeaderProps {
  status: AgentStatus;
}

function SettingsIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-2">
      <path d="M12 3.75l1.05 2.44 2.64.23-2 1.75.6 2.58L12 9.35l-2.29 1.4.6-2.58-2-1.75 2.64-.23L12 3.75Z" />
      <circle cx="12" cy="12" r="3.25" />
      <path d="M4.5 12h2m11 0h2M12 17.5v2m0-17v2" />
    </svg>
  );
}

const statusStyles: Record<AgentStatus, string> = {
  online: 'bg-[#D4AF37] shadow-[0_0_10px_rgba(212,175,55,0.7)]',
  busy: 'bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.7)]',
  offline: 'bg-slate-500 shadow-none',
};

const ringStyles: Record<AgentStatus, string> = {
  online: 'border-[#D4AF37] animate-[divine-glow_2s_ease-in-out_infinite]',
  busy: 'border-amber-500',
  offline: 'border-slate-500',
};

export function ChatHeader({ status }: ChatHeaderProps) {
  return (
    <header
      className="flex h-16 items-center justify-between border-b border-[rgba(212,175,55,0.1)] bg-[rgba(18,18,26,0.94)] px-6"
      aria-label="Commander's Chamber - Chat with Kronos"
    >
      <div className="flex items-center gap-3">
        <div className={`flex h-10 w-10 items-center justify-center rounded-full border-2 text-lg ${ringStyles[status]}`}>
          <span aria-hidden="true">⏳</span>
        </div>
        <div>
          <h1 className="text-[20px] font-semibold tracking-[0.08em] text-[#F5F5F0]">Chamber of Time</h1>
          <p className="text-xs text-[#9A9AA3]">Keeper of Moments</p>
        </div>
      </div>

      <div className="flex items-center gap-4 text-[#9A9AA3]">
        <div className="flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full ${statusStyles[status]}`} />
          <span className="text-xs capitalize">{status}</span>
        </div>
        <button
          type="button"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.02)] text-[#D4AF37] transition hover:scale-105 hover:bg-[rgba(212,175,55,0.08)] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
          aria-label="Chamber settings"
        >
          <SettingsIcon />
        </button>
      </div>
    </header>
  );
}

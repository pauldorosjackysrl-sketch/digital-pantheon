'use client';

import { Inter, Cinzel, JetBrains_Mono } from 'next/font/google';
import { useEffect, useMemo, useState } from 'react';
import { AgentToolbar } from './components/AgentToolbar';
import { ChatHeader } from './components/ChatHeader';
import { ChatInput } from './components/ChatInput';
import { MessageList } from './components/MessageList';
import type { AgentDefinition, AgentStatus, ChamberMessage, ChamberSession } from './components/types';

const inter = Inter({ subsets: ['latin'] });
const cinzel = Cinzel({ subsets: ['latin'], weight: ['600'] });
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], weight: ['500'] });

const commandSuggestions = [
  { command: '/spawn [agent]', description: 'Spawn agent' },
  { command: '/status', description: 'Fleet status' },
  { command: '/deploy', description: 'Deploy task' },
  { command: '/logs [agent]', description: 'View logs' },
];

const agents: AgentDefinition[] = [
  { id: 'kronos', name: 'Kronos', emoji: '⏳', role: 'Chamber keeper', color: '#D4AF37' },
  { id: 'zeus', name: 'Zeus', emoji: '🌩', role: 'Command', color: '#FFD700' },
  { id: 'hermes', name: 'Hermes', emoji: '⚡', role: 'Messaging', color: '#00D4AA' },
  { id: 'athena', name: 'Athena', emoji: '🦉', role: 'Security', color: '#8B5CF6' },
  { id: 'aphrodite', name: 'Aphrodite', emoji: '🌸', role: 'Design', color: '#F472B6' },
  { id: 'hephaestus', name: 'Hephaestus', emoji: '🔥', role: 'DevOps', color: '#EF4444' },
  { id: 'prometheus', name: 'Prometheus', emoji: '📊', role: 'Monitoring', color: '#3B82F6' },
  { id: 'auth', name: 'Auth', emoji: '🔒', role: 'Authentication', color: '#64748B' },
  { id: 'more', name: 'More', emoji: '+⋯', role: 'Overflow menu', color: '#9A9AA3' },
];

const fallbackSessions: ChamberSession[] = [
  { id: 's1', title: 'Fleet Status', preview: 'All systems operational.', updatedAt: new Date().toISOString(), messageCount: 3, unread: true, section: 'today' },
  { id: 's2', title: 'Temple Watch', preview: 'Athena secured the perimeter.', updatedAt: new Date(Date.now() - 1000 * 60 * 18).toISOString(), messageCount: 8, section: 'pinned', pinned: true },
  { id: 's3', title: 'Dawn Dispatch', preview: 'Hermes delivered the relay.', updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 7).toISOString(), messageCount: 12, section: 'previous' },
];

const fallbackMessages: ChamberMessage[] = [
  { id: 'm1', sender: 'kronos', content: 'The fleet awaits your command.\nAll systems operational.', timestamp: '14:32' },
  { id: 'm2', sender: 'user', content: 'Deploy Athena to scout the perimeter.', timestamp: '14:33', read: true },
];

function SearchIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-2">
      <circle cx="11" cy="11" r="6.5" />
      <path d="m20 20-4.2-4.2" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-2">
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-2">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

function formatTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Now';
  return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
}

function formatRelative(value: string) {
  const date = new Date(value);
  const diffMs = Date.now() - date.getTime();
  const diffMinutes = Math.max(Math.floor(diffMs / 60000), 0);
  if (diffMinutes < 1) return 'Now';
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function buildSystemMessage(content: string): ChamberMessage {
  return {
    id: crypto.randomUUID(),
    sender: 'system',
    content,
    timestamp: formatTime(new Date().toISOString()),
  };
}

export default function CommanderPage() {
  const [sessions, setSessions] = useState<ChamberSession[]>(fallbackSessions);
  const [messages, setMessages] = useState<ChamberMessage[]>(fallbackMessages);
  const [input, setInput] = useState('');
  const [selectedSuggestion, setSelectedSuggestion] = useState(0);
  const [typing, setTyping] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [historyQuery, setHistoryQuery] = useState('');
  const [status, setStatus] = useState<AgentStatus>('online');
  const [lastSync, setLastSync] = useState('2s ago');

  useEffect(() => {
    const timer = window.setTimeout(() => setTyping(false), 1500);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    let active = true;

    async function loadChamber() {
      try {
        const response = await fetch('/api/commander', { cache: 'no-store' });
        if (!response.ok) return;
        const data = await response.json();
        if (!active) return;
        setSessions(data.sessions ?? fallbackSessions);
        setMessages(data.messages ?? fallbackMessages);
      } catch {
        // Fall back to the local seed state.
      }
    }

    void loadChamber();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setLastSync('2s ago');
    }, 2000);
    return () => window.clearInterval(interval);
  }, []);

  const filteredSuggestions = useMemo(() => {
    if (!input.startsWith('/')) return [];
    return commandSuggestions.filter((suggestion) => suggestion.command.startsWith(input) || suggestion.command.includes(input.slice(1)));
  }, [input]);

  const filteredSessions = useMemo(() => {
    const normalized = historyQuery.trim().toLowerCase();
    if (!normalized) return sessions;
    return sessions.filter((session) => {
      return session.title.toLowerCase().includes(normalized) || session.preview.toLowerCase().includes(normalized);
    });
  }, [historyQuery, sessions]);

  async function submitMessage(text: string) {
    const content = text.trim();
    if (!content) return;
    let failed = false;

    const userMessage: ChamberMessage = {
      id: crypto.randomUUID(),
      sender: 'user',
      content,
      timestamp: formatTime(new Date().toISOString()),
      read: true,
    };

    setInput('');
    setTyping(true);
    setStatus('busy');
    setMessages((current) => [...current, userMessage]);

    try {
      const response = await fetch('/api/commander', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'message', content }),
      });

      if (!response.ok) {
        throw new Error('Failed to send command');
      }

      const data = await response.json();
      const reply: ChamberMessage = data.message ?? buildSystemMessage('The chamber echoes, but no response returned.');
      setMessages((current) => [...current, reply]);
      if (data.session) {
        setSessions((current) => {
          const withoutCurrent = current.filter((session) => session.id !== data.session.id);
          return [data.session, ...withoutCurrent];
        });
      }
      setLastSync('Now');
    } catch {
      failed = true;
      setMessages((current) => [
        ...current,
        buildSystemMessage('Gateway disruption detected. Kronos will resume when the corridor stabilizes.'),
      ]);
      setStatus('offline');
      setLastSync('Sync delayed');
      return;
    } finally {
      setTyping(false);
      if (!failed) {
        setStatus('online');
      }
    }
  }

  async function spawnAgent(agent: AgentDefinition) {
    if (agent.id === 'more') {
      setMessages((current) => [...current, buildSystemMessage('Additional divine agents will appear in the overflow sanctum soon.')]);
      return;
    }

    setTyping(true);
    setStatus('busy');

    try {
      const response = await fetch('/api/commander', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'spawn', agentId: agent.id }),
      });

      if (!response.ok) {
        throw new Error('Spawn failed');
      }

      const data = await response.json();
      if (data.message) {
        setMessages((current) => [...current, data.message]);
      }
      setLastSync('Now');
    } catch {
      setMessages((current) => [...current, buildSystemMessage(`The summoning circle for ${agent.name} flickered and failed.`)]);
    } finally {
      setTyping(false);
      setStatus('online');
    }
  }

  function handleSuggestionApply(command: string) {
    setInput(`${command} `);
  }

  const groupedSessions = {
    pinned: filteredSessions.filter((session) => session.section === 'pinned'),
    today: filteredSessions.filter((session) => session.section === 'today'),
    previous: filteredSessions.filter((session) => session.section === 'previous'),
  };

  return (
    <div
      className={`${inter.className} -m-8 flex h-[calc(100vh-4rem)] overflow-hidden bg-[#0A0A0F] text-[#F5F5F0]`}
      style={{
        backgroundImage:
          'radial-gradient(circle at top, rgba(212,175,55,0.08), transparent 30%), radial-gradient(circle at 20% 20%, rgba(255,255,255,0.03), transparent 20%), linear-gradient(180deg, #0A0A0F 0%, #09090D 100%)',
      }}
    >
      <style jsx global>{`
        .commander-scrollbar {
          scrollbar-width: thin;
          scrollbar-color: rgba(212, 175, 55, 0.3) transparent;
        }
        .commander-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .commander-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .commander-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(212, 175, 55, 0.3);
          border-radius: 999px;
        }
        @keyframes typing-bounce {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.7; }
          40% { transform: translateY(-6px); opacity: 1; }
        }
        @keyframes message-in-left {
          from { transform: translateX(-20px); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes message-in-right {
          from { transform: translateX(20px); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes divine-glow {
          0%, 100% { box-shadow: 0 0 10px rgba(212, 175, 55, 0.3); }
          50% { box-shadow: 0 0 20px rgba(212, 175, 55, 0.6); }
        }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
            scroll-behavior: auto !important;
          }
        }
      `}</style>

      <aside
        className={`absolute inset-y-0 left-0 z-30 w-[280px] border-r border-[rgba(212,175,55,0.1)] bg-[linear-gradient(180deg,rgba(18,18,26,0.96)_0%,rgba(12,12,18,0.99)_100%)] transition-transform duration-300 md:static md:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[rgba(212,175,55,0.1)] px-5">
          <div className="flex items-center gap-2 text-sm tracking-[0.18em] text-[#D4AF37]">
            <span>📜</span>
            <span>History</span>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[rgba(255,255,255,0.08)] text-[#9A9AA3] transition hover:bg-[rgba(255,255,255,0.04)] md:hidden"
            aria-label="Close history sidebar"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="border-b border-[rgba(212,175,55,0.08)] p-4">
          <label className="flex items-center gap-2 rounded-full border border-[rgba(255,255,255,0.08)] bg-[rgba(15,15,21,0.9)] px-3 text-[#6B6B75]">
            <SearchIcon />
            <input
              value={historyQuery}
              onChange={(event) => setHistoryQuery(event.target.value)}
              placeholder="Search..."
              className="h-10 flex-1 bg-transparent text-sm text-[#F5F5F0] outline-none placeholder:text-[#6B6B75]"
            />
          </label>
        </div>

        <div className="commander-scrollbar flex-1 overflow-y-auto px-3 py-4">
          {(['pinned', 'today', 'previous'] as const).map((section) => {
            const items = groupedSessions[section];
            if (items.length === 0) return null;

            return (
              <div key={section} className="mb-5">
                <div className="px-3 pb-2 text-[11px] uppercase tracking-[0.24em] text-[#6B6B75]">
                  {section === 'today' ? 'Today' : section === 'previous' ? 'Previous Sessions' : 'Pinned'}
                </div>
                <div className="space-y-2">
                  {items.map((session, index) => {
                    const active = section === 'today' && index === 0;
                    return (
                      <button
                        key={session.id}
                        type="button"
                        className={`w-full rounded-2xl px-4 py-3 text-left transition ${
                          active
                            ? 'border-l-[3px] border-[#D4AF37] bg-[rgba(212,175,55,0.1)]'
                            : 'border-l-[3px] border-transparent hover:bg-[rgba(255,255,255,0.03)]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2 text-sm font-medium text-[#F5F5F0]">
                              <span>⏳</span>
                              <span>{session.title}</span>
                            </div>
                            <p className="mt-1 text-xs text-[#9A9AA3]">{session.messageCount} messages • {formatRelative(session.updatedAt)}</p>
                          </div>
                          {session.unread ? <span className="mt-1 h-2 w-2 rounded-full bg-[#D4AF37]" /> : null}
                        </div>
                        <p className="mt-2 line-clamp-2 text-xs text-[#6B6B75]">{session.preview}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {filteredSessions.length === 0 ? (
            <div className="mx-3 mt-6 rounded-3xl border border-[rgba(212,175,55,0.12)] bg-[rgba(255,255,255,0.02)] px-6 py-10 text-center">
              <div className="mb-4 text-4xl">🏛️</div>
              <p className={`${cinzel.className} text-lg text-[#F5F5F0]`}>The chamber awaits your first command</p>
            </div>
          ) : null}
        </div>
      </aside>

      {sidebarOpen ? (
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="absolute inset-0 z-20 bg-black/45 md:hidden"
          aria-label="Close sidebar overlay"
        />
      ) : null}

      <div className="relative flex min-w-0 flex-1 flex-col">
        <div className="flex h-full min-w-0 flex-col">
          <div className="flex h-16 items-center justify-between border-b border-[rgba(212,175,55,0.08)] px-4 md:hidden">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[rgba(255,255,255,0.08)] bg-[rgba(18,18,26,0.9)] text-[#D4AF37]"
              aria-label="Open history sidebar"
            >
              <MenuIcon />
            </button>
            <span className={`${cinzel.className} text-sm tracking-[0.18em] text-[#D4AF37]`}>Commander's Chamber</span>
            <div className="w-10" />
          </div>

          <div className="mx-auto flex h-full w-full max-w-[1200px] min-w-0 flex-col">
            <div className="mx-4 my-4 flex min-h-0 flex-1 flex-col overflow-hidden rounded-[28px] border border-[rgba(212,175,55,0.18)] bg-[rgba(10,10,15,0.72)] shadow-[0_30px_80px_rgba(0,0,0,0.45)] backdrop-blur-sm">
              <ChatHeader status={status} />
              <MessageList messages={messages} isTyping={typing} />
              <AgentToolbar agents={agents} onSpawn={spawnAgent} />
              <ChatInput
                value={input}
                onChange={setInput}
                onSubmit={() => void submitMessage(input)}
                suggestions={filteredSuggestions}
                selectedSuggestion={Math.min(selectedSuggestion, Math.max(filteredSuggestions.length - 1, 0))}
                onSuggestionSelect={setSelectedSuggestion}
                onSuggestionApply={handleSuggestionApply}
                onAttach={() => setMessages((current) => [...current, buildSystemMessage('Attachments will pass through the gateway in a later rite.')])}
                canSend={Boolean(input.trim())}
              />
              <div
                className="flex h-8 items-center justify-between border-t border-[rgba(255,255,255,0.05)] bg-[#0A0A0F] px-6 text-xs text-[#6B6B75]"
                aria-label="Connection status"
              >
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#22C55E]" />
                  <span>Gateway Connected</span>
                </div>
                <div>{Math.min(3, agents.length - 1)} Agents Active</div>
                <div className={jetbrainsMono.className}>Last sync: {lastSync}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

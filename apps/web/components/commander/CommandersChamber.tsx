'use client';

import { FormEvent, KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react';

type Message = {
  id: string;
  role: 'kronos' | 'user' | 'system';
  author: string;
  avatar: string;
  content: string;
  createdAt: string;
  status?: 'sent' | 'delivered' | 'processing';
};

type Session = {
  id: string;
  title: string;
  preview: string;
  updatedAt: string;
  messageCount: number;
  pinned?: boolean;
  unread?: boolean;
};

type CommanderState = {
  sessionId: string;
  messages: Message[];
  sessions: Session[];
  wsReady: boolean;
  activeAgents: number;
  gatewayStatus: 'connected' | 'degraded';
  lastSyncAt: string;
};

type Suggestion = {
  command: string;
  hint: string;
  completion: string;
};

const suggestions: Suggestion[] = [
  { command: '/spawn', hint: 'Spawn agent', completion: '/spawn zeus ' },
  { command: '/status', hint: 'Fleet status', completion: '/status' },
  { command: '/deploy', hint: 'Deploy task', completion: '/deploy ' },
];

const quickSpawnAgents = [
  { id: 'zeus', label: 'Zeus', avatar: '🌩', role: 'Command', glow: 'rgba(255, 215, 0, 0.35)' },
  { id: 'hermes', label: 'Hermes', avatar: '⚡', role: 'Messaging', glow: 'rgba(0, 212, 170, 0.35)' },
  { id: 'athena', label: 'Athena', avatar: '🦉', role: 'Security', glow: 'rgba(139, 92, 246, 0.35)' },
];

function formatMessageTime(value: string) {
  return new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

function formatRelativeTime(value: string) {
  const date = new Date(value);
  const diffMinutes = Math.max(Math.round((Date.now() - date.getTime()) / 60000), 0);
  if (diffMinutes < 1) return 'Now';
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.round(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function CommandersChamber() {
  const [state, setState] = useState<CommanderState | null>(null);
  const [draft, setDraft] = useState('');
  const [typing, setTyping] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedSuggestion, setSelectedSuggestion] = useState(0);
  const messageEndRef = useRef<HTMLDivElement | null>(null);

  const filteredSuggestions = useMemo(() => {
    if (!draft.startsWith('/')) return [];
    return suggestions.filter((suggestion) => suggestion.command.startsWith(draft) || draft.startsWith(suggestion.command));
  }, [draft]);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        const response = await fetch('/api/commander', { cache: 'no-store' });
        const data = (await response.json()) as CommanderState;
        if (mounted) {
          setState(data);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    load();
    const interval = window.setInterval(load, 5000);

    return () => {
      mounted = false;
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state?.messages, typing]);

  useEffect(() => {
    setSelectedSuggestion(0);
  }, [filteredSuggestions.length]);

  const visibleSessions = useMemo(() => {
    if (!state) return [];
    if (!search.trim()) return state.sessions;

    const query = search.toLowerCase();
    return state.sessions.filter((session) =>
      [session.title, session.preview].some((value) => value.toLowerCase().includes(query)),
    );
  }, [search, state]);

  async function refreshState() {
    const response = await fetch('/api/commander', { cache: 'no-store' });
    const data = (await response.json()) as CommanderState;
    setState(data);
  }

  async function submitMessage(content: string) {
    const trimmed = content.trim();
    if (!trimmed) return;

    setSubmitting(true);
    setTyping(true);

    try {
      const response = await fetch('/api/commander', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'message', content: trimmed }),
      });

      const data = await response.json();
      setState(data.state as CommanderState);
      setDraft('');
    } finally {
      window.setTimeout(() => setTyping(false), 450);
      setSubmitting(false);
    }
  }

  async function handleQuickSpawn(agentId: string) {
    setSubmitting(true);
    setTyping(true);

    try {
      const response = await fetch('/api/commander', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'spawn',
          agentId,
          prompt: `Report to the Commander's Chamber and confirm readiness.`,
        }),
      });

      const data = await response.json();
      setState(data.state as CommanderState);
    } finally {
      window.setTimeout(() => setTyping(false), 450);
      setSubmitting(false);
    }
  }

  function applySuggestion(suggestion: Suggestion) {
    setDraft(suggestion.completion);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await submitMessage(draft);
  }

  async function onInputKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (filteredSuggestions.length > 0) {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setSelectedSuggestion((current) => (current + 1) % filteredSuggestions.length);
        return;
      }

      if (event.key === 'ArrowUp') {
        event.preventDefault();
        setSelectedSuggestion((current) => (current - 1 + filteredSuggestions.length) % filteredSuggestions.length);
        return;
      }

      if (event.key === 'Enter' && !event.shiftKey) {
        if (draft.startsWith('/') && filteredSuggestions[selectedSuggestion] && !draft.includes(' ')) {
          event.preventDefault();
          applySuggestion(filteredSuggestions[selectedSuggestion]);
          return;
        }
      }
    }

    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      await submitMessage(draft);
    }
  }

  if (loading || !state) {
    return (
      <div className="commander-shell flex h-full min-h-[calc(100vh-4rem)] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full border border-[#D4AF37]/30 bg-[rgba(18,18,26,0.9)] text-4xl gold-pulse">
            ⏳
          </div>
          <p className="font-serif text-sm uppercase tracking-[0.35em] text-[#D4AF37]">Opening the Chamber of Time</p>
        </div>
      </div>
    );
  }

  return (
    <div className="commander-shell -m-8 h-[calc(100vh-4rem)] overflow-hidden rounded-none border-0" aria-label="Commander's Chamber - Chat with Kronos">
      <div className="grid h-full min-h-0 grid-cols-[280px_minmax(0,1fr)]">
        <aside className="hidden border-r border-[#D4AF37]/10 bg-[linear-gradient(180deg,rgba(7,7,12,0.92),rgba(12,12,18,0.96))] lg:flex lg:flex-col">
          <div className="border-b border-[#D4AF37]/10 px-5 py-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.35em] text-[#D4AF37]/70">History</p>
                <h2 className="mt-2 font-serif text-xl text-[#F5F5F0]">Chamber Logs</h2>
              </div>
              <button
                type="button"
                onClick={() => setSearch('')}
                className="rounded-full border border-[#D4AF37]/20 px-2 py-1 text-xs text-[#9A9AA3] transition hover:border-[#D4AF37]/40 hover:text-[#F5F5F0]"
              >
                ✕
              </button>
            </div>
            <label className="flex items-center gap-2 rounded-full border border-white/8 bg-white/4 px-3 py-2 text-sm text-[#9A9AA3]">
              <span>🔍</span>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search the omens..."
                className="w-full bg-transparent outline-none placeholder:text-[#6B6B75]"
              />
            </label>
          </div>

          <div className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
            <div>
              <p className="px-3 pb-2 text-[11px] uppercase tracking-[0.32em] text-[#6B6B75]">Today</p>
              <div className="space-y-2">
                {visibleSessions.map((session) => (
                  <button
                    key={session.id}
                    type="button"
                    onClick={refreshState}
                    className={`w-full rounded-2xl border px-4 py-3 text-left transition ${
                      session.id === state.sessionId
                        ? 'border-[#D4AF37]/40 bg-[#D4AF37]/10 shadow-[inset_3px_0_0_0_#D4AF37]'
                        : 'border-transparent bg-white/[0.02] hover:border-[#D4AF37]/20 hover:bg-white/[0.04]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#F5F5F0]">{session.title}</p>
                        <p className="mt-1 line-clamp-2 text-xs text-[#9A9AA3]">{session.preview}</p>
                      </div>
                      {session.unread ? <span className="mt-1 h-2 w-2 rounded-full bg-[#D4AF37]" /> : null}
                    </div>
                    <div className="mt-3 flex items-center justify-between text-[11px] uppercase tracking-[0.22em] text-[#6B6B75]">
                      <span>{session.messageCount} messages</span>
                      <span>{formatRelativeTime(session.updatedAt)}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>

        <section className="flex min-h-0 flex-col">
          <header className="relative flex h-16 items-center justify-between border-b border-[#D4AF37]/10 bg-[rgba(18,18,26,0.88)] px-6 backdrop-blur-sm">
            <div className="flex items-center gap-4">
              <div className="commander-avatar-glow flex h-10 w-10 items-center justify-center rounded-full border border-[#D4AF37]/40 bg-[radial-gradient(circle_at_30%_30%,rgba(244,208,63,0.3),rgba(10,10,15,0.96)_72%)] text-xl">
                ⏳
              </div>
              <div>
                <h1 className="font-serif text-xl tracking-[0.08em] text-[#F5F5F0]">Chamber of Time</h1>
                <p className="text-[11px] uppercase tracking-[0.3em] text-[#9A9AA3]">Keeper of Moments</p>
              </div>
            </div>

            <div className="flex items-center gap-4 text-sm text-[#9A9AA3]">
              <div className="flex items-center gap-2 rounded-full border border-[#D4AF37]/20 bg-[#D4AF37]/5 px-3 py-1.5">
                <span className={`h-2.5 w-2.5 rounded-full ${state.gatewayStatus === 'connected' ? 'bg-emerald-400 shadow-[0_0_14px_rgba(74,222,128,0.9)]' : 'bg-amber-400 shadow-[0_0_14px_rgba(251,191,36,0.75)]'}`} />
                <span>{state.gatewayStatus === 'connected' ? 'Gateway online' : 'Gateway degraded'}</span>
              </div>
              <button type="button" className="rounded-full border border-white/10 p-2 transition hover:border-[#D4AF37]/35 hover:text-[#F5F5F0]">
                ⚙
              </button>
            </div>
          </header>

          <div className="relative flex-1 overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.08),transparent_45%),linear-gradient(180deg,rgba(10,10,15,0.96),rgba(16,16,22,0.98))]" />
            <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'radial-gradient(circle at 20% 25%, rgba(255,255,255,0.035), transparent 0 25%), radial-gradient(circle at 75% 70%, rgba(212,175,55,0.05), transparent 0 22%)' }} />

            <div className="relative flex h-full min-h-0 flex-col">
              <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6" aria-live="polite" aria-label="Message history">
                <div className="mx-auto flex max-w-5xl flex-col gap-4">
                  {state.messages.map((message) => {
                    const isUser = message.role === 'user';
                    const isSystem = message.role === 'system';

                    return (
                      <article
                        key={message.id}
                        className={`flex items-end gap-3 ${isUser ? 'justify-end' : 'justify-start'} ${isSystem ? 'justify-center' : ''}`}
                        aria-label={`Message from ${message.author} at ${formatMessageTime(message.createdAt)}`}
                      >
                        {!isUser && !isSystem ? (
                          <div className="commander-avatar-glow mb-1 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border border-[#D4AF37]/30 bg-[rgba(18,18,26,0.92)] text-lg">
                            {message.avatar}
                          </div>
                        ) : null}

                        <div
                          className={`max-w-[70%] transition duration-200 hover:-translate-y-0.5 ${
                            isSystem
                              ? 'rounded-full border border-[#D4AF37]/15 bg-white/[0.03] px-4 py-2 text-xs uppercase tracking-[0.28em] text-[#9A9AA3]'
                              : isUser
                                ? 'commander-user-bubble rounded-[18px_18px_4px_18px] border px-4 py-3 text-[#F8F3E4] shadow-[0_10px_30px_rgba(212,175,55,0.08)]'
                                : 'commander-kronos-bubble rounded-[18px_18px_18px_4px] border px-4 py-3 text-[#F5F5F0] shadow-[0_10px_30px_rgba(0,0,0,0.28)]'
                          }`}
                        >
                          <p className="whitespace-pre-wrap text-[15px] leading-7">{message.content}</p>
                          {!isSystem ? (
                            <div className="mt-3 flex items-center justify-end gap-2 text-[11px] uppercase tracking-[0.22em] text-[#6B6B75]">
                              <span>{formatMessageTime(message.createdAt)}</span>
                              {message.status === 'delivered' ? <span>✓</span> : null}
                            </div>
                          ) : null}
                        </div>

                        {isUser ? (
                          <div className="mb-1 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border border-[#D4AF37]/30 bg-[radial-gradient(circle_at_30%_30%,rgba(212,175,55,0.2),rgba(20,14,10,0.96)_72%)] text-lg shadow-[0_0_24px_rgba(212,175,55,0.2)]">
                            {message.avatar}
                          </div>
                        ) : null}
                      </article>
                    );
                  })}

                  {typing ? (
                    <div className="flex items-center gap-3">
                      <div className="commander-avatar-glow flex h-10 w-10 items-center justify-center rounded-full border border-[#D4AF37]/30 bg-[rgba(18,18,26,0.92)] text-lg">
                        ⏳
                      </div>
                      <div className="rounded-[18px_18px_18px_4px] border border-[#D4AF37]/20 bg-[rgba(18,18,26,0.94)] px-4 py-3">
                        <p className="mb-2 text-sm text-[#D4AF37]">Kronos is thinking...</p>
                        <div className="flex gap-2">
                          <span className="commander-dot h-2 w-2 rounded-full bg-[#D4AF37]" />
                          <span className="commander-dot h-2 w-2 rounded-full bg-[#D4AF37]" style={{ animationDelay: '0.2s' }} />
                          <span className="commander-dot h-2 w-2 rounded-full bg-[#D4AF37]" style={{ animationDelay: '0.4s' }} />
                        </div>
                      </div>
                    </div>
                  ) : null}

                  <div ref={messageEndRef} />
                </div>
              </div>

              <div className="border-t border-white/6 bg-[linear-gradient(180deg,rgba(10,10,15,0.8),rgba(8,8,12,0.95))] px-6 py-3" aria-label="Quick spawn agent toolbar">
                <div className="mx-auto flex max-w-5xl items-center gap-3 overflow-x-auto">
                  <span className="whitespace-nowrap pr-2 text-xs uppercase tracking-[0.35em] text-[#6B6B75]">Spawn Agent</span>
                  {quickSpawnAgents.map((agent) => (
                    <button
                      key={agent.id}
                      type="button"
                      onClick={() => handleQuickSpawn(agent.id)}
                      disabled={submitting}
                      className="flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-[#F5F5F0] transition hover:scale-[1.03] hover:border-[#D4AF37]/35 disabled:opacity-60"
                      style={{ boxShadow: `0 0 0 rgba(0,0,0,0), 0 0 24px ${agent.glow}` }}
                      aria-label={`Spawn ${agent.label} - ${agent.role}`}
                      title={`${agent.label} · ${agent.role}`}
                    >
                      <span className="text-lg">{agent.avatar}</span>
                      <span className="font-medium">{agent.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative border-t border-[#D4AF37]/10 bg-[rgba(18,18,26,0.92)] px-6 py-4">
                <div className="mx-auto max-w-5xl">
                  {filteredSuggestions.length > 0 ? (
                    <div className="absolute bottom-[calc(100%+0.75rem)] left-6 right-6 mx-auto max-w-xl rounded-2xl border border-[#D4AF37]/20 bg-[rgba(12,12,18,0.98)] p-2 shadow-[0_18px_50px_rgba(0,0,0,0.45)]">
                      {filteredSuggestions.map((suggestion, index) => (
                        <button
                          key={suggestion.command}
                          type="button"
                          onClick={() => applySuggestion(suggestion)}
                          className={`flex w-full items-center justify-between rounded-xl px-3 py-3 text-left transition ${
                            index === selectedSuggestion
                              ? 'border-l-3 border-[#D4AF37] bg-[#D4AF37]/12 text-[#F4D03F]'
                              : 'text-[#C8C8CF] hover:bg-white/[0.04]'
                          }`}
                        >
                          <span className="font-mono text-sm">{suggestion.command}</span>
                          <span className="text-xs uppercase tracking-[0.22em] text-[#8F8F99]">{suggestion.hint}</span>
                        </button>
                      ))}
                    </div>
                  ) : null}

                  <form onSubmit={onSubmit} className="flex items-end gap-3">
                    <label className="flex min-h-14 flex-1 items-end rounded-[28px] border border-white/8 bg-[rgba(15,15,21,0.95)] px-5 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]">
                      <textarea
                        value={draft}
                        onChange={(event) => setDraft(event.target.value)}
                        onKeyDown={onInputKeyDown}
                        rows={1}
                        placeholder="Type a command..."
                        className="max-h-36 min-h-8 w-full resize-none bg-transparent text-[15px] text-[#F5F5F0] outline-none placeholder:text-[#6B6B75]"
                        aria-label="Type your command"
                      />
                    </label>
                    <button
                      type="button"
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-[#9A9AA3] transition hover:scale-105 hover:border-[#D4AF37]/30 hover:text-[#F5F5F0]"
                      aria-label="Attach file"
                    >
                      📎
                    </button>
                    <button
                      type="submit"
                      disabled={submitting || !draft.trim()}
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#F4D03F] via-[#D4AF37] to-[#B8941F] text-[#14110B] shadow-[0_0_25px_rgba(212,175,55,0.3)] transition hover:scale-105 disabled:cursor-not-allowed disabled:opacity-50"
                      aria-label="Send message"
                    >
                      ⬆
                    </button>
                  </form>
                </div>
              </div>

              <footer className="flex h-8 items-center justify-between border-t border-white/6 bg-[rgba(10,10,15,0.96)] px-6 text-[11px] uppercase tracking-[0.28em] text-[#6B6B75]" aria-label="Connection status">
                <div className="flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${state.gatewayStatus === 'connected' ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                  <span>{state.gatewayStatus === 'connected' ? 'Gateway Connected' : 'Gateway Syncing'}</span>
                </div>
                <span>{state.activeAgents} Agents Active</span>
                <span>{state.wsReady ? 'WebSocket Ready' : 'Polling'} · Sync {formatRelativeTime(state.lastSyncAt)}</span>
              </footer>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

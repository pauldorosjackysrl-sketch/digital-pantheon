'use client';

import { useEffect, useRef, useState } from 'react';
import { MessageBubble } from './MessageBubble';
import type { ChamberMessage } from './types';

interface MessageListProps {
  messages: ChamberMessage[];
  isTyping: boolean;
}

export function MessageList({ messages, isTyping }: MessageListProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [showNewIndicator, setShowNewIndicator] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const nearBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 80;
    if (nearBottom) {
      container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
      setShowNewIndicator(false);
      return;
    }

    setShowNewIndicator(true);
  }, [messages, isTyping]);

  function handleScroll() {
    const container = containerRef.current;
    if (!container) return;

    const nearBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 80;
    if (nearBottom) {
      setShowNewIndicator(false);
    }
  }

  return (
    <section className="relative flex-1 overflow-hidden" aria-label="Message history" aria-live="polite">
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="commander-scrollbar flex h-full flex-col gap-4 overflow-y-auto px-6 py-6"
      >
        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}

        {isTyping ? (
          <div className="ml-12 flex items-center gap-3 text-sm text-[#9A9AA3]">
            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-[rgba(212,175,55,0.25)] bg-[rgba(10,10,15,0.88)] text-sm text-[#D4AF37] animate-[divine-glow_2s_ease-in-out_infinite]">
              ⏳
            </div>
            <div>
              <div className="mb-1">Kronos is thinking...</div>
              <div className="flex gap-2">
                <span className="h-2 w-2 rounded-full bg-[#D4AF37] animate-[typing-bounce_0.6s_ease-in-out_infinite]" />
                <span className="h-2 w-2 rounded-full bg-[#D4AF37] animate-[typing-bounce_0.6s_ease-in-out_0.2s_infinite]" />
                <span className="h-2 w-2 rounded-full bg-[#D4AF37] animate-[typing-bounce_0.6s_ease-in-out_0.4s_infinite]" />
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {showNewIndicator ? (
        <button
          type="button"
          onClick={() => containerRef.current?.scrollTo({ top: containerRef.current.scrollHeight, behavior: 'smooth' })}
          className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full border border-[rgba(212,175,55,0.25)] bg-[rgba(18,18,26,0.95)] px-3 py-1.5 text-xs text-[#D4AF37] shadow-[0_12px_30px_rgba(0,0,0,0.35)] transition hover:bg-[rgba(212,175,55,0.12)] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
        >
          New Messages
        </button>
      ) : null}
    </section>
  );
}

'use client';

import type { ChamberMessage } from './types';

interface MessageBubbleProps {
  message: ChamberMessage;
}

function CheckIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-none stroke-current stroke-2">
      <path d="m5 12 4 4L19 6" />
    </svg>
  );
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.sender === 'user';
  const isSystem = message.sender === 'system';

  if (isSystem) {
    return (
      <div className="flex justify-center">
        <div className="rounded-full border border-[rgba(212,175,55,0.18)] bg-[rgba(10,10,15,0.82)] px-4 py-2 text-xs text-[#9A9AA3] shadow-[0_10px_25px_rgba(0,0,0,0.22)]">
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <article
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} ${isUser ? 'animate-[message-in-right_300ms_cubic-bezier(0.4,0,0.2,1)]' : 'animate-[message-in-left_300ms_cubic-bezier(0.4,0,0.2,1)]'}`}
      aria-label={`Message from ${isUser ? 'You' : 'Kronos'} at ${message.timestamp}`}
    >
      <div className={`flex max-w-[70%] items-end gap-3 ${isUser ? 'flex-row-reverse mr-12' : 'ml-12'}`}>
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[rgba(212,175,55,0.25)] bg-[rgba(10,10,15,0.88)] text-sm shadow-[0_6px_18px_rgba(0,0,0,0.28)]">
          <span aria-hidden="true">{isUser ? '👑' : '⏳'}</span>
        </div>

        <div
          className={[
            'relative px-4 py-4 text-[15px] leading-[1.5] text-[#F5F5F0] transition duration-200 hover:-translate-y-0.5',
            'before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit] before:bg-[radial-gradient(ellipse_at_20%_30%,rgba(255,255,255,0.03)_0%,transparent_50%),radial-gradient(ellipse_at_80%_70%,rgba(212,175,55,0.02)_0%,transparent_50%)] before:content-[""]',
            isUser
              ? 'rounded-[18px_18px_4px_18px] border border-[rgba(212,175,55,0.3)] bg-[linear-gradient(145deg,rgba(45,35,20,0.9)_0%,rgba(35,25,15,0.95)_100%)] shadow-[0_2px_8px_rgba(212,175,55,0.1),inset_0_1px_0_rgba(255,255,255,0.08)]'
              : 'rounded-[18px_18px_18px_4px] border border-[rgba(212,175,55,0.2)] bg-[linear-gradient(145deg,rgba(26,26,37,0.95)_0%,rgba(18,18,26,0.98)_100%)] shadow-[0_2px_8px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.05)]',
          ].join(' ')}
        >
          <p className="relative whitespace-pre-wrap">{message.content}</p>
          <div className="relative mt-3 flex items-center justify-end gap-1 text-[11px] text-[#6B6B75]">
            <span>── {message.timestamp}</span>
            {message.edited ? <span>(edited)</span> : null}
            {isUser && message.read ? <CheckIcon /> : null}
          </div>
        </div>
      </div>
    </article>
  );
}

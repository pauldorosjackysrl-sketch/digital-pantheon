'use client';

import { useEffect, useRef } from 'react';

interface Suggestion {
  command: string;
  description: string;
}

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  suggestions: Suggestion[];
  selectedSuggestion: number;
  onSuggestionSelect: (index: number) => void;
  onSuggestionApply: (command: string) => void;
  onAttach: () => void;
  canSend: boolean;
}

function AttachIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-2">
      <path d="M16.5 6.5 9 14a3.5 3.5 0 1 0 5 5l8-8a5.5 5.5 0 1 0-7.8-7.8l-8.3 8.3a7.5 7.5 0 0 0 10.6 10.6L19 19" />
    </svg>
  );
}

function SendIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-2">
      <path d="M12 19V5m0 0-5 5m5-5 5 5" />
    </svg>
  );
}

export function ChatInput({
  value,
  onChange,
  onSubmit,
  suggestions,
  selectedSuggestion,
  onSuggestionSelect,
  onSuggestionApply,
  onAttach,
  canSend,
}: ChatInputProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const showSuggestions = value.startsWith('/') && suggestions.length > 0;

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (showSuggestions && event.key === 'ArrowDown') {
      event.preventDefault();
      onSuggestionSelect((selectedSuggestion + 1) % suggestions.length);
      return;
    }

    if (showSuggestions && event.key === 'ArrowUp') {
      event.preventDefault();
      onSuggestionSelect((selectedSuggestion - 1 + suggestions.length) % suggestions.length);
      return;
    }

    if (showSuggestions && event.key === 'Enter') {
      event.preventDefault();
      onSuggestionApply(suggestions[selectedSuggestion].command);
      return;
    }

    if (event.key === 'Enter') {
      event.preventDefault();
      onSubmit();
    }
  }

  return (
    <div className="relative h-[72px] border-t border-[rgba(212,175,55,0.1)] bg-[rgba(18,18,26,0.96)] px-6 py-4">
      {showSuggestions ? (
        <div className="absolute bottom-[74px] left-6 w-[320px] overflow-hidden rounded-2xl border border-[rgba(212,175,55,0.18)] bg-[rgba(18,18,26,0.98)] shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
          {suggestions.map((suggestion, index) => {
            const selected = selectedSuggestion === index;

            return (
              <button
                key={suggestion.command}
                type="button"
                onClick={() => onSuggestionApply(suggestion.command)}
                onMouseEnter={() => onSuggestionSelect(index)}
                className={`flex w-full items-center justify-between px-4 py-3 text-left text-sm transition ${
                  selected
                    ? 'border-l-[3px] border-[#D4AF37] bg-[rgba(212,175,55,0.15)] text-[#F4D03F]'
                    : 'border-l-[3px] border-transparent text-[#F5F5F0] hover:bg-[rgba(255,255,255,0.03)]'
                }`}
              >
                <span className="font-medium">{suggestion.command}</span>
                <span className="text-xs text-[#9A9AA3]">{suggestion.description}</span>
              </button>
            );
          })}
        </div>
      ) : null}

      <div className="flex h-10 items-center rounded-full border border-[rgba(255,255,255,0.08)] bg-[#0F0F15] px-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]">
        <input
          ref={inputRef}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          className="h-full flex-1 bg-transparent px-4 text-[15px] text-[#F5F5F0] outline-none placeholder:text-[#6B6B75]"
          placeholder="Type a command..."
          aria-label="Type your command"
        />
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onAttach}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.03)] text-[#9A9AA3] transition duration-200 hover:scale-105 hover:text-[#F5F5F0] active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
            aria-label="Attach file"
          >
            <AttachIcon />
          </button>
          <button
            type="button"
            onClick={onSubmit}
            disabled={!canSend}
            className={`flex h-9 w-9 items-center justify-center rounded-full border transition duration-200 active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#D4AF37] ${
              canSend
                ? 'border-[#D4AF37] bg-[#D4AF37] text-[#0A0A0F] hover:scale-105 hover:bg-[#F4D03F]'
                : 'border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.03)] text-[#6B6B75]'
            }`}
            aria-label="Send command"
          >
            <SendIcon />
          </button>
        </div>
      </div>
    </div>
  );
}

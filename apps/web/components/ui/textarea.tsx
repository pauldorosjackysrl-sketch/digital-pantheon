import * as React from 'react';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  className?: string;
}

export function Textarea({ className = '', ...props }: TextareaProps) {
  return (
    <textarea
      className={`w-full px-3 py-2 rounded-lg bg-[#0D0D12]/80 border border-[#D4AF37]/30 text-[#F8F6F0] placeholder:text-[#4A4A5A] focus:border-[#D4AF37]/60 focus:outline-none focus:ring-1 focus:ring-[#D4AF37]/20 transition-all resize-none ${className}`}
      {...props}
    />
  );
}

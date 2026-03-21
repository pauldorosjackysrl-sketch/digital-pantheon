"use client";

import * as React from "react";

const SelectContext = React.createContext<{
  value: string;
  onChange: (value: string) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
} | null>(null);

export function Select({ children, value, onValueChange }: { children: React.ReactNode; value: string; onValueChange: (value: string) => void }) {
  const [open, setOpen] = React.useState(false);
  return (
    <SelectContext.Provider value={{ value, onChange: onValueChange, open, setOpen }}>
      <div className="relative">{children}</div>
    </SelectContext.Provider>
  );
}

export function SelectTrigger({ children, className, id }: { children: React.ReactNode; className?: string; id?: string }) {
  const ctx = React.useContext(SelectContext);
  return (
    <button
      id={id}
      onClick={() => ctx?.setOpen(!ctx.open)}
      className={`w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-left flex justify-between items-center ${className}`}
    >
      {children}
      <span>▼</span>
    </button>
  );
}

export function SelectValue({ placeholder }: { placeholder: string }) {
  const ctx = React.useContext(SelectContext);
  return <span className="text-gray-300">{ctx?.value || placeholder}</span>;
}

export function SelectContent({ children, className }: { children: React.ReactNode; className?: string }) {
  const ctx = React.useContext(SelectContext);
  if (!ctx?.open) return null;
  return (
    <div className={`absolute top-full left-0 right-0 mt-1 bg-gray-800 border border-gray-700 rounded-lg shadow-lg z-50 ${className}`}>
      {children}
    </div>
  );
}

export function SelectItem({ value, children, className }: { value: string; children: React.ReactNode; className?: string }) {
  const ctx = React.useContext(SelectContext);
  return (
    <div
      onClick={() => {
        ctx?.onChange(value);
        ctx?.setOpen(false);
      }}
      className={`px-3 py-2 cursor-pointer hover:bg-gray-700 ${ctx?.value === value ? 'bg-gray-700' : ''} ${className}`}
    >
      {children}
    </div>
  );
}
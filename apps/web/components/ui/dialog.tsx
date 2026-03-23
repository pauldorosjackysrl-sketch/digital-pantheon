import * as React from 'react';

interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}

export function Dialog({ open, onOpenChange, children }: DialogProps) {
  if (!open) return null;
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-[rgba(13,17,23,0.95)] backdrop-blur-sm"
        onClick={() => onOpenChange(false)}
        style={{
          background: 'radial-gradient(ellipse at center, rgba(26,31,46,0.98) 0%, rgba(13,17,23,0.99) 100%)',
        }}
      />
      
      {/* Ambient glow */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div 
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] opacity-30"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(212,175,55,0.15) 0%, transparent 70%)',
          }}
        />
      </div>
      
      {children}
    </div>
  );
}

interface DialogContentProps {
  children: React.ReactNode;
  className?: string;
}

export function DialogContent({ children, className = '' }: DialogContentProps) {
  return (
    <div className={`relative w-full max-w-lg max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in duration-300 ${className}`}>
      {/* Top Pediment */}
      <div className="relative h-12">
        <div 
          className="absolute inset-x-0 top-0 h-full"
          style={{
            background: 'linear-gradient(180deg, rgba(212,175,55,0.3) 0%, rgba(212,175,55,0.1) 100%)',
            clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)',
          }}
        />
        <div 
          className="absolute inset-x-4 top-1 h-[calc(100%-4px)]"
          style={{
            background: 'linear-gradient(180deg, rgba(212,175,55,0.5) 0%, rgba(26,31,46,0.95) 100%)',
            clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)',
          }}
        />
      </div>

      {/* Main Body */}
      <div 
        className="relative px-6 pb-6 pt-2"
        style={{
          background: 'linear-gradient(180deg, rgba(26,31,46,0.98) 0%, rgba(13,17,23,0.99) 100%)',
          borderLeft: '1px solid rgba(212,175,55,0.3)',
          borderRight: '1px solid rgba(212,175,55,0.3)',
        }}
      >
        {children}
      </div>

      {/* Bottom Base */}
      <div 
        className="h-3 rounded-b-lg"
        style={{
          background: 'linear-gradient(180deg, rgba(139,115,85,0.3) 0%, rgba(139,115,85,0.1) 100%)',
          borderLeft: '1px solid rgba(212,175,55,0.2)',
          borderRight: '1px solid rgba(212,175,55,0.2)',
          borderBottom: '1px solid rgba(212,175,55,0.2)',
        }}
      />
    </div>
  );
}

interface DialogTriggerProps {
  children: React.ReactNode;
  asChild?: boolean;
}

export function DialogTrigger({ children, asChild }: DialogTriggerProps) {
  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children as React.ReactElement, {
      onClick: (e: React.MouseEvent) => {
        e.stopPropagation();
        (children as React.ReactElement).props.onClick?.(e);
      },
    });
  }
  return <>{children}</>;
}

interface DialogHeaderProps {
  children: React.ReactNode;
}

export function DialogHeader({ children }: DialogHeaderProps) {
  return <div className="mb-4">{children}</div>;
}

interface DialogTitleProps {
  children: React.ReactNode;
  className?: string;
}

export function DialogTitle({ children, className = '' }: DialogTitleProps) {
  return <h2 className={className}>{children}</h2>;
}

import * as React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'default' | 'sm' | 'lg';
  children: React.ReactNode;
}

export function Button({ 
  variant = 'default', 
  size = 'default',
  className = '',
  children,
  ...props 
}: ButtonProps) {
  const baseStyles = 'inline-flex items-center justify-center rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30 disabled:opacity-50 disabled:cursor-not-allowed';
  
  const variantStyles = {
    default: 'bg-gradient-to-r from-[#D4AF37] to-[#B8860B] text-[#0D0D12] hover:shadow-[0_0_20px_rgba(212,175,55,0.4)]',
    outline: 'border border-[#4A4A5A] bg-transparent text-[#8A8A9A] hover:text-[#F8F6F0] hover:border-[#8A8A9A]',
    ghost: 'bg-transparent text-[#8A8A9A] hover:text-[#F8F6F0] hover:bg-[#4A4A5A]/20',
  };
  
  const sizeStyles = {
    default: 'px-4 py-2 text-sm',
    sm: 'px-3 py-1.5 text-xs',
    lg: 'px-6 py-3 text-base',
  };
  
  return (
    <button
      className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

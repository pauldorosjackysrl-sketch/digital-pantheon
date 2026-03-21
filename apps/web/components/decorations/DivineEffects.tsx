'use client';

import { useState, useRef, useCallback, useEffect, ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Hook for tracking mouse position relative to an element
export function useMousePosition(ref: React.RefObject<HTMLElement | null>) {
  const [position, setPosition] = useState({ x: 50, y: 50 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!ref.current) return;
    
    const rect = ref.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    
    setPosition({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) });
  }, [ref]);

  const handleMouseEnter = useCallback(() => {
    setIsHovered(true);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setIsHovered(false);
    setPosition({ x: 50, y: 50 });
  }, []);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    element.addEventListener('mousemove', handleMouseMove);
    element.addEventListener('mouseenter', handleMouseEnter);
    element.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      element.removeEventListener('mousemove', handleMouseMove);
      element.removeEventListener('mouseenter', handleMouseEnter);
      element.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [ref, handleMouseMove, handleMouseEnter, handleMouseLeave]);

  return { position, isHovered };
}

interface DivineCardProps {
  children: ReactNode;
  className?: string;
  glowColor?: string;
  glowIntensity?: number;
  enableSparkles?: boolean;
  enableGlow?: boolean;
  onClick?: () => void;
  href?: string;
}

// Sparkle component for hover effects
function Sparkle({ delay = 0 }: { delay?: number }) {
  const size = Math.random() * 4 + 2;
  const x = Math.random() * 100;
  const y = Math.random() * 100;
  
  return (
    <motion.div
      className="absolute rounded-full pointer-events-none"
      style={{
        width: size,
        height: size,
        left: `${x}%`,
        top: `${y}%`,
        background: `radial-gradient(circle, #FFD700 0%, #FFA500 50%, transparent 100%)`,
        boxShadow: '0 0 6px #FFD700, 0 0 12px #FFA500',
      }}
      initial={{ opacity: 0, scale: 0 }}
      animate={{ 
        opacity: [0, 1, 0],
        scale: [0, 1, 0],
        rotate: [0, 180, 360],
      }}
      transition={{
        duration: 1.5,
        delay,
        repeat: Infinity,
        repeatDelay: Math.random() * 2,
      }}
    />
  );
}

export function DivineCard({
  children,
  className = '',
  glowColor = '#D4AF37',
  glowIntensity = 0.15,
  enableSparkles = true,
  enableGlow = true,
  onClick,
  href,
}: DivineCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const { position, isHovered } = useMousePosition(cardRef);
  const [sparkles, setSparkles] = useState<number[]>([]);

  // Generate sparkles on hover
  useEffect(() => {
    if (isHovered && enableSparkles) {
      setSparkles([0, 1, 2, 3, 4]);
    } else {
      setSparkles([]);
    }
  }, [isHovered, enableSparkles]);

  const cardContent = (
    <>
      {/* Mouse-following glow */}
      {enableGlow && (
        <motion.div
          className="absolute inset-0 rounded-xl pointer-events-none transition-opacity duration-300"
          style={{
            background: `radial-gradient(circle at ${position.x}% ${position.y}%, 
              ${glowColor}${Math.round(glowIntensity * 100).toString(16).padStart(2, '0')} 0%, 
              transparent 50%)`,
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: isHovered ? 1 : 0 }}
          transition={{ duration: 0.3 }}
        />
      )}

      {/* Sparkle effects */}
      <AnimatePresence>
        {sparkles.map((_, i) => (
          <motion.div
            key={i}
            className="absolute inset-0 pointer-events-none overflow-hidden rounded-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Sparkle delay={i * 0.2} />
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Border glow on hover */}
      <motion.div
        className="absolute inset-0 rounded-xl pointer-events-none"
        style={{
          border: `1px solid ${glowColor}`,
          boxShadow: `0 0 20px ${glowColor}30, inset 0 0 20px ${glowColor}10`,
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: isHovered ? 0.6 : 0 }}
        transition={{ duration: 0.3 }}
      />

      {/* Content */}
      <div className="relative z-10">{children}</div>
    </>
  );

  const baseClasses = `
    relative overflow-hidden rounded-xl
    bg-gradient-to-br from-[rgba(26,31,46,0.95)] to-[rgba(13,17,23,0.98)]
    border border-[rgba(212,175,55,0.15)]
    transition-all duration-300
    ${className}
  `;

  if (href) {
    return (
      <a
        ref={cardRef as any}
        href={href}
        className={`${baseClasses} block cursor-pointer hover:border-[rgba(212,175,55,0.4)]`}
      >
        {cardContent}
      </a>
    );
  }

  return (
    <div
      ref={cardRef}
      className={`${baseClasses} ${onClick ? 'cursor-pointer hover:border-[rgba(212,175,55,0.4)]' : ''}`}
      onClick={onClick}
    >
      {cardContent}
    </div>
  );
}

// Enhanced button with glow and sparkle effects
interface DivineButtonProps {
  children: ReactNode;
  className?: string;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
}

export function DivineButton({
  children,
  className = '',
  variant = 'primary',
  size = 'md',
  onClick,
  disabled = false,
  type = 'button',
}: DivineButtonProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [ripples, setRipples] = useState<Array<{ x: number; y: number; id: number }>>([]);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = Date.now();
    
    setRipples(prev => [...prev, { x, y, id }]);
    
    setTimeout(() => {
      setRipples(prev => prev.filter(r => r.id !== id));
    }, 600);

    onClick?.();
  };

  const variantClasses = {
    primary: `
      bg-gradient-to-r from-[#B8941F] via-[#D4AF37] to-[#B8941F]
      text-[#0D1117] font-bold
      shadow-[0_0_20px_rgba(212,175,55,0.3)]
      hover:shadow-[0_0_30px_rgba(212,175,55,0.5)]
    `,
    secondary: `
      bg-[rgba(26,31,46,0.8)]
      border border-[rgba(212,175,55,0.3)]
      text-[#D4AF37]
      hover:border-[rgba(212,175,55,0.5)]
      hover:bg-[rgba(212,175,55,0.1)]
    `,
    ghost: `
      bg-transparent
      text-[#8B7355]
      hover:text-[#D4AF37]
    `,
  };

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  return (
    <motion.button
      type={type}
      onClick={handleClick}
      disabled={disabled}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`
        relative overflow-hidden rounded-lg
        transition-all duration-300
        divine-heading tracking-wider
        disabled:opacity-50 disabled:cursor-not-allowed
        ${variantClasses[variant]}
        ${sizeClasses[size]}
        ${className}
      `}
      whileHover={disabled ? {} : { scale: 1.02 }}
      whileTap={disabled ? {} : { scale: 0.98 }}
    >
      {/* Hover glow effect */}
      {variant === 'primary' && (
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)',
          }}
          animate={{
            x: isHovered ? ['0%', '100%'] : '0%',
          }}
          transition={{
            duration: 0.6,
            ease: "easeInOut",
          }}
        />
      )}

      {/* Ripple effects */}
      {ripples.map(ripple => (
        <motion.span
          key={ripple.id}
          className="absolute rounded-full pointer-events-none"
          style={{
            left: ripple.x,
            top: ripple.y,
            backgroundColor: variant === 'primary' ? 'rgba(255,255,255,0.4)' : 'rgba(212,175,55,0.4)',
          }}
          initial={{ width: 0, height: 0, x: 0, y: 0, opacity: 1 }}
          animate={{ 
            width: 300, 
            height: 300, 
            x: -150, 
            y: -150, 
            opacity: 0 
          }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        />
      ))}

      <span className="relative z-10">{children}</span>
    </motion.button>
  );
}

export default DivineCard;

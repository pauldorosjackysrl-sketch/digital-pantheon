'use client';

import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface GreekKeyBorderProps {
  children?: ReactNode;
  className?: string;
  variant?: 'full' | 'top' | 'bottom' | 'left' | 'right' | 'top-bottom';
  color?: string;
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
}

const sizeConfig = {
  sm: { strokeWidth: 1, patternSize: 8, cornerSize: 16 },
  md: { strokeWidth: 1.5, patternSize: 12, cornerSize: 24 },
  lg: { strokeWidth: 2, patternSize: 16, cornerSize: 32 },
};

// Greek Key (Meander) pattern path generator
function generateGreekKeyPath(width: number, height: number, size: number): string {
  const segments: string[] = [];
  const stepsX = Math.floor(width / size);
  const stepsY = Math.floor(height / size);
  
  // Top border
  for (let i = 0; i < stepsX; i++) {
    const x = i * size;
    segments.push(`M ${x + size/2} 0 L ${x + size/2} ${size/2} L ${x + size} ${size/2}`);
  }
  
  return segments.join(' ');
}

// SVG Greek Key Pattern Component
function GreekKeyPattern({ 
  width, 
  height, 
  size, 
  strokeWidth, 
  color 
}: { 
  width: number; 
  height: number; 
  size: number; 
  strokeWidth: number; 
  color: string;
}) {
  const patternId = `greek-key-${Math.random().toString(36).substr(2, 9)}`;
  
  return (
    <svg
      width={width}
      height={height}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ overflow: 'visible' }}
    >
      <defs>
        <pattern
          id={patternId}
          width={size * 2}
          height={size * 2}
          patternUnits="userSpaceOnUse"
        >
          {/* Greek meander pattern */}
          <path
            d={`
              M 0 ${size/2} L ${size/2} ${size/2} L ${size/2} 0
              M ${size/2} ${size} L ${size/2} ${size * 1.5} L ${size} ${size * 1.5}
              M ${size} ${size/2} L ${size * 1.5} ${size/2} L ${size * 1.5} 0
              M ${size * 1.5} ${size} L ${size * 1.5} ${size * 1.5} L ${size * 2} ${size * 1.5}
            `}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="square"
          />
        </pattern>
        
        {/* Gradient for glow effect */}
        <linearGradient id={`${patternId}-glow`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={color} stopOpacity="0.2" />
          <stop offset="50%" stopColor={color} stopOpacity="0.8" />
          <stop offset="100%" stopColor={color} stopOpacity="0.2" />
        </linearGradient>
      </defs>
      
      {/* Render the pattern */}
      <rect
        width="100%"
        height="100%"
        fill={`url(#${patternId})`}
        opacity={0.6}
      />
    </svg>
  );
}

// Corner ornament for intersections
function GreekCorner({ 
  position, 
  size, 
  color, 
  strokeWidth 
}: { 
  position: 'tl' | 'tr' | 'bl' | 'br';
  size: number;
  color: string;
  strokeWidth: number;
}) {
  const rotations = {
    tl: 0,
    tr: 90,
    bl: -90,
    br: 180,
  };

  return (
    <motion.div
      className="absolute"
      style={{
        width: size * 3,
        height: size * 3,
        [position.includes('t') ? 'top' : 'bottom']: -strokeWidth,
        [position.includes('l') ? 'left' : 'right']: -strokeWidth,
        transform: `rotate(${rotations[position]}deg)`,
        transformOrigin: position.includes('t') ? 'top' : 'bottom' + ' ' + position.includes('l') ? 'left' : 'right',
      }}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, delay: 0.1 }}
    >
      <svg width={size * 3} height={size * 3} className="overflow-visible">
        <path
          d={`
            M ${size} ${size/2} L ${size/2} ${size/2} L ${size/2} ${size}
            L ${size} ${size} L ${size} ${size * 1.5} L ${size * 1.5} ${size * 1.5}
            L ${size * 1.5} ${size} L ${size * 2} ${size}
          `}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="square"
          filter={`drop-shadow(0 0 2px ${color}40)`}
        />
      </svg>
    </motion.div>
  );
}

export function GreekKeyBorder({
  children,
  className = '',
  variant = 'full',
  color = '#D4AF37',
  size = 'md',
  animated = true,
}: GreekKeyBorderProps) {
  const config = sizeConfig[size];
  const borderWidth = config.patternSize;

  const containerClasses = `
    relative 
    ${variant === 'full' || variant === 'top' || variant === 'top-bottom' ? 'pt-4' : ''}
    ${variant === 'full' || variant === 'bottom' || variant === 'top-bottom' ? 'pb-4' : ''}
    ${variant === 'full' || variant === 'left' ? 'pl-4' : ''}
    ${variant === 'full' || variant === 'right' ? 'pr-4' : ''}
    ${className}
  `;

  return (
    <div className={containerClasses}>
      {/* Top border */}
      {(variant === 'full' || variant === 'top' || variant === 'top-bottom') && (
        <div 
          className="absolute top-0 left-4 right-4 h-3 overflow-hidden"
          style={{ opacity: 0.7 }}
        >
          <motion.div
            className="w-full h-full"
            style={{
              backgroundImage: `
                repeating-linear-gradient(
                  90deg,
                  transparent,
                  transparent ${borderWidth/2}px,
                  ${color} ${borderWidth/2}px,
                  ${color} ${borderWidth/2 + config.strokeWidth}px,
                  transparent ${borderWidth/2 + config.strokeWidth}px,
                  transparent ${borderWidth}px,
                  ${color} ${borderWidth}px,
                  ${color} ${borderWidth + config.strokeWidth}px,
                  transparent ${borderWidth + config.strokeWidth}px,
                  transparent ${borderWidth * 1.5}px
                )
              `,
              backgroundSize: `${borderWidth * 2}px 100%`,
            }}
            animate={animated ? {
              backgroundPosition: ['0px 0px', `${borderWidth * 2}px 0px`],
            } : {}}
            transition={{
              duration: 20,
              repeat: Infinity,
              ease: "linear",
            }}
          />
        </div>
      )}

      {/* Bottom border */}
      {(variant === 'full' || variant === 'bottom' || variant === 'top-bottom') && (
        <div 
          className="absolute bottom-0 left-4 right-4 h-3 overflow-hidden"
          style={{ opacity: 0.7 }}
        >
          <motion.div
            className="w-full h-full"
            style={{
              backgroundImage: `
                repeating-linear-gradient(
                  90deg,
                  transparent,
                  transparent ${borderWidth/2}px,
                  ${color} ${borderWidth/2}px,
                  ${color} ${borderWidth/2 + config.strokeWidth}px,
                  transparent ${borderWidth/2 + config.strokeWidth}px,
                  transparent ${borderWidth}px,
                  ${color} ${borderWidth}px,
                  ${color} ${borderWidth + config.strokeWidth}px,
                  transparent ${borderWidth + config.strokeWidth}px,
                  transparent ${borderWidth * 1.5}px
                )
              `,
              backgroundSize: `${borderWidth * 2}px 100%`,
            }}
            animate={animated ? {
              backgroundPosition: [`${borderWidth * 2}px 0px`, '0px 0px'],
            } : {}}
            transition={{
              duration: 20,
              repeat: Infinity,
              ease: "linear",
            }}
          />
        </div>
      )}

      {/* Left border */}
      {(variant === 'full' || variant === 'left') && (
        <div 
          className="absolute left-0 top-4 bottom-4 w-3 overflow-hidden"
          style={{ opacity: 0.7 }}
        >
          <motion.div
            className="w-full h-full"
            style={{
              backgroundImage: `
                repeating-linear-gradient(
                  0deg,
                  transparent,
                  transparent ${borderWidth/2}px,
                  ${color} ${borderWidth/2}px,
                  ${color} ${borderWidth/2 + config.strokeWidth}px,
                  transparent ${borderWidth/2 + config.strokeWidth}px,
                  transparent ${borderWidth}px,
                  ${color} ${borderWidth}px,
                  ${color} ${borderWidth + config.strokeWidth}px,
                  transparent ${borderWidth + config.strokeWidth}px,
                  transparent ${borderWidth * 1.5}px
                )
              `,
              backgroundSize: `100% ${borderWidth * 2}px`,
            }}
            animate={animated ? {
              backgroundPosition: ['0px 0px', `0px ${borderWidth * 2}px`],
            } : {}}
            transition={{
              duration: 20,
              repeat: Infinity,
              ease: "linear",
            }}
          />
        </div>
      )}

      {/* Right border */}
      {(variant === 'full' || variant === 'right') && (
        <div 
          className="absolute right-0 top-4 bottom-4 w-3 overflow-hidden"
          style={{ opacity: 0.7 }}
        >
          <motion.div
            className="w-full h-full"
            style={{
              backgroundImage: `
                repeating-linear-gradient(
                  0deg,
                  transparent,
                  transparent ${borderWidth/2}px,
                  ${color} ${borderWidth/2}px,
                  ${color} ${borderWidth/2 + config.strokeWidth}px,
                  transparent ${borderWidth/2 + config.strokeWidth}px,
                  transparent ${borderWidth}px,
                  ${color} ${borderWidth}px,
                  ${color} ${borderWidth + config.strokeWidth}px,
                  transparent ${borderWidth + config.strokeWidth}px,
                  transparent ${borderWidth * 1.5}px
                )
              `,
              backgroundSize: `100% ${borderWidth * 2}px`,
            }}
            animate={animated ? {
              backgroundPosition: [`0px ${borderWidth * 2}px`, '0px 0px'],
            } : {}}
            transition={{
              duration: 20,
              repeat: Infinity,
              ease: "linear",
            }}
          />
        </div>
      )}

      {/* Corner ornaments */}
      {(variant === 'full' || variant === 'top' || variant === 'left') && (
        <GreekCorner position="tl" size={borderWidth/2} color={color} strokeWidth={config.strokeWidth} />
      )}
      {(variant === 'full' || variant === 'top' || variant === 'right') && (
        <GreekCorner position="tr" size={borderWidth/2} color={color} strokeWidth={config.strokeWidth} />
      )}
      {(variant === 'full' || variant === 'bottom' || variant === 'left') && (
        <GreekCorner position="bl" size={borderWidth/2} color={color} strokeWidth={config.strokeWidth} />
      )}
      {(variant === 'full' || variant === 'bottom' || variant === 'right') && (
        <GreekCorner position="br" size={borderWidth/2} color={color} strokeWidth={config.strokeWidth} />
      )}

      {/* Content */}
      <div className="relative z-10">{children}</div>
    </div>
  );
}

// Simplified divider with laurel wreath style
export function GreekDivider({ 
  color = '#D4AF37',
  className = '' 
}: { 
  color?: string;
  className?: string;
}) {
  return (
    <div className={`flex items-center gap-4 my-6 ${className}`}>
      <div 
        className="flex-1 h-px"
        style={{
          background: `linear-gradient(90deg, transparent, ${color}60, transparent)`,
        }}
      />
      <motion.div
        className="text-lg"
        animate={{ rotate: [0, 10, -10, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      >
        🌿
      </motion.div>
      <div 
        className="flex-1 h-px"
        style={{
          background: `linear-gradient(90deg, transparent, ${color}60, transparent)`,
        }}
      />
    </div>
  );
}

export default GreekKeyBorder;

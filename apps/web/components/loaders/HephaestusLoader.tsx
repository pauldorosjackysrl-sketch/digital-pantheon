'use client';

import { motion } from 'framer-motion';

interface HephaestusLoaderProps {
  size?: 'sm' | 'md' | 'lg';
  text?: string;
  showText?: boolean;
}

const sizeConfig = {
  sm: { container: 'w-16 h-16', anvil: 'w-10 h-5', hammer: 'text-xl', spark: 'w-0.5 h-0.5' },
  md: { container: 'w-24 h-24', anvil: 'w-16 h-8', hammer: 'text-3xl', spark: 'w-1 h-1' },
  lg: { container: 'w-32 h-32', anvil: 'w-20 h-10', hammer: 'text-4xl', spark: 'w-1.5 h-1.5' },
};

export function HephaestusLoader({ 
  size = 'md', 
  text = 'Forging...', 
  showText = true 
}: HephaestusLoaderProps) {
  const config = sizeConfig[size];

  return (
    <div className="flex flex-col items-center justify-center">
      <div className={`relative ${config.container}`}>
        {/* Anvil base */}
        <div 
          className={`absolute bottom-0 left-1/2 -translate-x-1/2 ${config.anvil} 
                      bg-gradient-to-b from-[#4A4A4A] to-[#2A2A2A] 
                      rounded-sm border-t-2 border-[#D4AF37]
                      shadow-[0_0_15px_rgba(212,175,55,0.3)]`}
        >
          {/* Anvil highlight */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-px bg-[rgba(212,175,55,0.5)]" />
        </div>

        {/* Animated hammer */}
        <motion.div
          className={`absolute top-0 left-1/2 -translate-x-1/2 ${config.hammer} cursor-default select-none`}
          animate={{ 
            rotate: [0, -35, 0], 
            y: [0, 6, 0],
          }}
          transition={{ 
            duration: 0.8, 
            repeat: Infinity, 
            ease: [0.4, 0, 0.2, 1],
            times: [0, 0.4, 1]
          }}
          style={{ originX: 0.5, originY: 1 }}
        >
          🔨
        </motion.div>

        {/* Spark particles */}
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className={`absolute bottom-2 left-1/2 ${config.spark} rounded-full`}
            style={{
              background: `radial-gradient(circle, #FFD700 0%, #FF8C00 50%, transparent 100%)`,
              boxShadow: '0 0 4px #FFD700, 0 0 8px #FF8C00',
            }}
            initial={{ 
              opacity: 0, 
              scale: 0, 
              x: 0, 
              y: 0 
            }}
            animate={{ 
              opacity: [0, 1, 1, 0],
              scale: [0, 1.2, 0.8, 0],
              x: [
                0, 
                (Math.random() - 0.5) * 40, 
                (Math.random() - 0.5) * 60
              ],
              y: [
                0, 
                -Math.random() * 20 - 10, 
                -Math.random() * 40 - 20
              ],
            }}
            transition={{ 
              duration: 0.7, 
              repeat: Infinity, 
              delay: i * 0.12,
              ease: "easeOut",
              times: [0, 0.3, 0.6, 1]
            }}
          />
        ))}

        {/* Additional spark burst on hammer strike */}
        <motion.div
          className="absolute bottom-2 left-1/2 w-2 h-2 rounded-full"
          style={{
            background: 'radial-gradient(circle, #FFF 0%, #FFD700 30%, transparent 70%)',
            filter: 'blur(1px)',
          }}
          animate={{
            opacity: [0, 0, 1, 0],
            scale: [0, 0, 1.5, 0],
          }}
          transition={{
            duration: 0.8,
            repeat: Infinity,
            ease: "easeOut",
            times: [0, 0.35, 0.5, 0.8]
          }}
        />

        {/* Glow effect on anvil strike */}
        <motion.div
          className="absolute bottom-0 left-1/2 -translate-x-1/2 w-20 h-10 rounded-full pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse, rgba(255,215,0,0.4) 0%, rgba(255,140,0,0.2) 30%, transparent 70%)',
          }}
          animate={{
            opacity: [0.1, 0.1, 0.6, 0.1],
            scale: [0.8, 0.8, 1.2, 0.8],
          }}
          transition={{
            duration: 0.8,
            repeat: Infinity,
            ease: "easeOut",
            times: [0, 0.35, 0.5, 1]
          }}
        />
      </div>

      {/* Loading text */}
      {showText && (
        <motion.p 
          className="text-[#B8941F] divine-heading text-sm tracking-widest mt-4"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        >
          {text}
        </motion.p>
      )}
    </div>
  );
}

// Full-screen loading overlay
export function HephaestusLoaderOverlay({ 
  text = 'Summoning the Forge...' 
}: { 
  text?: string 
}) {
  return (
    <div className="flex items-center justify-center h-full min-h-[400px]">
      <HephaestusLoader size="lg" text={text} />
    </div>
  );
}

// Inline loading for cards/small areas
export function HephaestusLoaderInline({ 
  text 
}: { 
  text?: string 
}) {
  return (
    <div className="flex items-center justify-center py-8">
      <HephaestusLoader size="sm" text={text} showText={!!text} />
    </div>
  );
}

export default HephaestusLoader;

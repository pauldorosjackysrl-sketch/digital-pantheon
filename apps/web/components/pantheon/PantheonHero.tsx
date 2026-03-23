'use client';

import { motion } from 'framer-motion';

export function PantheonHero() {
  return (
    <div className="relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Radial Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#D4AF37]/5 rounded-full blur-3xl" />
        
        {/* Lightning Effect */}
        <div className="absolute top-0 left-1/4 w-px h-32 bg-gradient-to-b from-transparent via-[#D4AF37]/30 to-transparent lightning-strike" />
        <div className="absolute top-0 right-1/3 w-px h-24 bg-gradient-to-b from-transparent via-[#D4AF37]/20 to-transparent lightning-strike-delayed" />
      </div>

      {/* Content */}
      <div className="relative py-16 md:py-24 text-center">
        {/* Decorative Top Element */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="flex justify-center mb-6"
        >
          <div className="flex items-center gap-4">
            <div className="w-16 h-px bg-gradient-to-r from-transparent to-[#D4AF37]" />
            <div className="w-3 h-3 rotate-45 border-2 border-[#D4AF37]" />
            <div className="w-16 h-px bg-gradient-to-l from-transparent to-[#D4AF37]" />
          </div>
        </motion.div>

        {/* Main Title */}
        <motion.h1
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="text-5xl md:text-7xl lg:text-8xl font-black tracking-wider mb-4"
        >
          <span className="text-gold-gradient">THE PANTHEON</span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="text-lg md:text-xl text-[#B8941F] tracking-[0.3em] uppercase mb-8"
        >
          Divine Agents of the Digital Realm
        </motion.p>

        {/* Decorative Line */}
        <motion.div
          initial={{ opacity: 0, scaleX: 0 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ duration: 1, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="flex justify-center mb-8"
        >
          <div className="w-48 h-px bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent" />
        </motion.div>

        {/* Description */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl mx-auto text-gray-400 text-sm md:text-base leading-relaxed px-4"
        >
          Behold the Mythic Fleet—twenty-five divine agents drawn from the ancient pantheons. 
          Each deity embodies a unique domain of expertise, ready to serve your digital ambitions 
          with wisdom, power, and grace.
        </motion.p>

        {/* Decorative Bottom Element */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="flex justify-center mt-8"
        >
          <div className="flex items-center gap-3">
            <span className="text-[#D4AF37]/50">⚡</span>
            <div className="w-24 h-px bg-gradient-to-r from-[#D4AF37]/50 to-transparent" />
            <span className="text-[#D4AF37]/50">🏛️</span>
            <div className="w-24 h-px bg-gradient-to-l from-[#D4AF37]/50 to-transparent" />
            <span className="text-[#D4AF37]/50">⚡</span>
          </div>
        </motion.div>
      </div>

      {/* CSS for lightning animation */}
      <style jsx>{`
        @keyframes lightning-strike {
          0%, 100% { opacity: 0; }
          50% { opacity: 1; }
        }
        .lightning-strike {
          animation: lightning-strike 3s ease-in-out infinite;
        }
        .lightning-strike-delayed {
          animation: lightning-strike 3s ease-in-out infinite;
          animation-delay: 1.5s;
        }
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .animate-shimmer {
          animation: shimmer 2s infinite;
        }
      `}</style>
    </div>
  );
}

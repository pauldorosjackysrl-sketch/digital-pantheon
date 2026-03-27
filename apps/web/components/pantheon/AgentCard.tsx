'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { Agent } from '@/lib/agents-data';

interface AgentCardProps {
  agent: Agent;
  index?: number;
}

export function AgentCard({ agent, index = 0 }: AgentCardProps) {
  const getPantheonColor = (pantheon: string) => {
    switch (pantheon) {
      case 'Greek': return 'from-blue-500/20 to-purple-500/20';
      case 'Roman': return 'from-red-500/20 to-orange-500/20';
      case 'Norse': return 'from-cyan-500/20 to-blue-500/20';
      case 'Egyptian': return 'from-yellow-500/20 to-amber-500/20';
      case 'Literary': return 'from-emerald-500/20 to-teal-500/20';
      default: return 'from-gray-500/20 to-slate-500/20';
    }
  };

  const getPantheonBorder = (pantheon: string) => {
    switch (pantheon) {
      case 'Greek': return 'border-blue-500/30';
      case 'Roman': return 'border-red-500/30';
      case 'Norse': return 'border-cyan-500/30';
      case 'Egyptian': return 'border-yellow-500/30';
      case 'Literary': return 'border-emerald-500/30';
      default: return 'border-gray-500/30';
    }
  };

  const getPantheonGlow = (pantheon: string) => {
    switch (pantheon) {
      case 'Greek': return 'shadow-[0_0_30px_rgba(59,130,246,0.5)]';
      case 'Roman': return 'shadow-[0_0_30px_rgba(239,68,68,0.5)]';
      case 'Norse': return 'shadow-[0_0_30px_rgba(6,182,212,0.5)]';
      case 'Egyptian': return 'shadow-[0_0_30px_rgba(234,179,8,0.5)]';
      case 'Literary': return 'shadow-[0_0_30px_rgba(16,185,129,0.5)]';
      default: return 'shadow-[0_0_30px_rgba(212,175,55,0.5)]';
    }
  };

  const getPantheonRingColor = (pantheon: string) => {
    switch (pantheon) {
      case 'Greek': return 'from-blue-400 via-purple-400 to-blue-400';
      case 'Roman': return 'from-red-400 via-orange-400 to-red-400';
      case 'Norse': return 'from-cyan-400 via-blue-400 to-cyan-400';
      case 'Egyptian': return 'from-yellow-400 via-amber-400 to-yellow-400';
      case 'Literary': return 'from-emerald-400 via-teal-400 to-emerald-400';
      default: return 'from-[#D4AF37] via-[#F4E4A6] to-[#D4AF37]';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ 
        duration: 0.5, 
        delay: index * 0.05,
        ease: [0.16, 1, 0.3, 1]
      }}
      whileHover={{ y: -8, transition: { duration: 0.2 } }}
    >
      <Link href={`/dashboard/pantheon/${agent.id}`}>
        <div className={`
          relative group cursor-pointer
          bg-gradient-to-br from-[#1a1f2e] to-[#0D1117]
          border ${getPantheonBorder(agent.pantheon)}
          rounded-xl overflow-hidden
          transition-all duration-300
          hover:border-[#D4AF37]/50
          hover:shadow-[0_0_30px_rgba(212,175,55,0.2)]
          card-depth
        `}>
          {/* Divine Glow Effect */}
          <div className={`
            absolute inset-0 bg-gradient-to-br ${getPantheonColor(agent.pantheon)}
            opacity-0 group-hover:opacity-100 transition-opacity duration-500
          `} />
          
          {/* Card Content */}
          <div className="relative p-5">
            {/* Header with Sigil and Emoji */}
            <div className="flex items-start gap-4 mb-4">
              <div className="relative">
                {/* Glow Ring Effect */}
                <div className={`
                  absolute inset-0 rounded-full blur-md
                  bg-gradient-to-r ${getPantheonRingColor(agent.pantheon)}
                  opacity-0 group-hover:opacity-100
                  transition-all duration-500
                  scale-110
                `} />
                
                {/* Sigil Container */}
                <div className={`
                  relative w-20 h-20 rounded-full overflow-hidden
                  border-2 border-[#D4AF37]/30 
                  group-hover:border-[#D4AF37] 
                  group-hover:${getPantheonGlow(agent.pantheon)}
                  transition-all duration-300
                  bg-[#0D1117]
                `}>
                  <Image
                    src={agent.sigil}
                    alt={agent.name}
                    width={80}
                    height={80}
                    className="w-full h-full object-cover"
                  />
                </div>
                
                {/* Emoji Badge */}
                <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#1a1f2e] border border-[#D4AF37]/30 flex items-center justify-center text-sm">
                  {agent.emoji}
                </div>
              </div>
              
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-bold text-[#F4E4A6] group-hover:text-[#D4AF37] transition-colors truncate">
                  {agent.name}
                </h3>
                <p className="text-xs text-[#B8941F] uppercase tracking-wider truncate">
                  {agent.title}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs px-2 py-0.5 rounded-full bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/20">
                    {agent.pantheon}
                  </span>
                </div>
              </div>
            </div>

            {/* Domain */}
            <div className="mb-3">
              <p className="text-sm text-gray-400 line-clamp-2">
                {agent.domain}
              </p>
            </div>

            {/* Tagline */}
            <p className="text-xs text-[#D4AF37]/70 italic line-clamp-1 mb-4">
              "{agent.tagline}"
            </p>

            {/* Stats Preview */}
            <div className="grid grid-cols-4 gap-2 pt-3 border-t border-[#D4AF37]/10">
              <StatBadge label="PWR" value={agent.stats.power} />
              <StatBadge label="WIS" value={agent.stats.wisdom} />
              <StatBadge label="SPD" value={agent.stats.speed} />
              <StatBadge label="DEF" value={agent.stats.defense} />
            </div>
          </div>

          {/* Hover Shine Effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
        </div>
      </Link>
    </motion.div>
  );
}

function StatBadge({ label, value }: { label: string; value: number }) {
  const getColor = (v: number) => {
    if (v >= 90) return 'text-green-400';
    if (v >= 75) return 'text-[#D4AF37]';
    if (v >= 60) return 'text-orange-400';
    return 'text-gray-400';
  };

  return (
    <div className="text-center">
      <p className="text-[10px] text-gray-500 uppercase">{label}</p>
      <p className={`text-sm font-bold ${getColor(value)}`}>{value}</p>
    </div>
  );
}

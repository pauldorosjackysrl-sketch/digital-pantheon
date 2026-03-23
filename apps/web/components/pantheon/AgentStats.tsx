'use client';

import { motion } from 'framer-motion';
import { AgentStats as Stats } from '@/lib/agents-data';

interface AgentStatsProps {
  stats: Stats;
  animated?: boolean;
}

export function AgentStats({ stats, animated = true }: AgentStatsProps) {
  const statConfig = [
    { key: 'power', label: 'Power', icon: '⚡', color: 'from-red-500 to-orange-500' },
    { key: 'wisdom', label: 'Wisdom', icon: '📖', color: 'from-blue-500 to-cyan-500' },
    { key: 'speed', label: 'Speed', icon: '💨', color: 'from-green-500 to-emerald-500' },
    { key: 'defense', label: 'Defense', icon: '🛡️', color: 'from-purple-500 to-pink-500' },
  ] as const;

  return (
    <div className="space-y-4">
      {statConfig.map((stat, index) => {
        const value = stats[stat.key as keyof Stats];
        return (
          <motion.div
            key={stat.key}
            initial={animated ? { opacity: 0, x: -20 } : {}}
            animate={animated ? { opacity: 1, x: 0 } : {}}
            transition={{ 
              duration: 0.5, 
              delay: index * 0.1,
              ease: [0.16, 1, 0.3, 1]
            }}
            className="group"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-lg">{stat.icon}</span>
                <span className="text-sm font-medium text-gray-300 group-hover:text-[#F4E4A6] transition-colors">
                  {stat.label}
                </span>
              </div>
              <span className="text-sm font-bold text-[#D4AF37]">{value}</span>
            </div>
            
            {/* Progress Bar Background */}
            <div className="h-2 bg-[#1a1f2e] rounded-full overflow-hidden border border-[#D4AF37]/10">
              {/* Progress Bar Fill */}
              <motion.div
                initial={animated ? { width: 0 } : { width: `${value}%` }}
                animate={{ width: `${value}%` }}
                transition={{ 
                  duration: 1, 
                  delay: 0.3 + index * 0.1,
                  ease: [0.16, 1, 0.3, 1]
                }}
                className={`
                  h-full rounded-full bg-gradient-to-r ${stat.color}
                  relative overflow-hidden
                `}
              >
                {/* Shimmer Effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
              </motion.div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

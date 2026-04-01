'use client';

import { motion } from 'framer-motion';
import { Zap, Brain, Target, Shield } from 'lucide-react';
import { AgentStats as Stats } from '@/lib/agents-data';

interface AgentStatsProps {
  stats: Stats;
  animated?: boolean;
}

export function AgentStats({ stats, animated = true }: AgentStatsProps) {
  const statConfig = [
    { key: 'power', label: 'Power', Icon: Zap },
    { key: 'wisdom', label: 'Wisdom', Icon: Brain },
    { key: 'speed', label: 'Speed', Icon: Target },
    { key: 'defense', label: 'Defense', Icon: Shield },
  ] as const;

  const maxStat = Math.max(...Object.values(stats));

  return (
    <div className="grid grid-cols-2 gap-4">
      {statConfig.map((stat, index) => {
        const value = stats[stat.key as keyof Stats];
        const percentage = (value / maxStat) * 100;
        const Icon = stat.Icon;

        return (
          <motion.div
            key={stat.key}
            initial={animated ? { scale: 0.8, opacity: 0 } : {}}
            animate={animated ? { scale: 1, opacity: 1 } : {}}
            transition={{ delay: 0.4 + index * 0.1, duration: 0.5 }}
            className="marble-card p-4"
          >
            <div className="flex items-center gap-2 mb-2">
              <Icon className="w-4 h-4 text-gold" />
              <span className="text-xs text-gray-500 uppercase tracking-wider font-inter">
                {stat.label}
              </span>
            </div>

            <div className="flex items-end gap-2">
              <span className="text-2xl font-cinzel font-bold text-white">
                {value}
              </span>
              <div className="flex-1 h-2 bg-gray-800 rounded-full overflow-hidden">
                <motion.div
                  initial={animated ? { width: 0 } : { width: `${percentage}%` }}
                  animate={{ width: `${percentage}%` }}
                  transition={{ duration: 1, delay: 0.5 + index * 0.1 }}
                  className="h-full bg-gradient-to-r from-yellow-600 to-yellow-400 rounded-full"
                />
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

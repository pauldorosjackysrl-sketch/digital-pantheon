'use client';

import { memo } from 'react';
import Link from 'next/link';
import { Agent } from '@/lib/agents-data';
import { AgentArtwork } from '@/components/pantheon/AgentArtwork';
import { AgentPortrait } from '@/components/pantheon/AgentPortrait';

interface AgentCardProps {
  agent: Agent;
}

const pantheonColors: Record<string, string> = {
  Greek: 'from-blue-500/20 via-purple-500/20 to-pink-500/20',
  Roman: 'from-red-500/20 via-orange-500/20 to-yellow-500/20',
  Norse: 'from-cyan-500/20 via-blue-500/20 to-indigo-500/20',
  Egyptian: 'from-yellow-500/20 via-orange-500/20 to-red-500/20',
  Literary: 'from-emerald-500/20 via-teal-500/20 to-cyan-500/20',
};

export const AgentCard = memo(function AgentCard({ agent }: AgentCardProps) {
  return (
    <Link href={`/dashboard/pantheon/${agent.id}`} className="group block h-full">
      <article
        className="pantheon-card relative h-full overflow-hidden rounded-[2rem] border border-yellow-400/22 bg-[linear-gradient(160deg,rgba(26,31,46,0.92),rgba(18,24,38,0.88)_55%,rgba(13,17,23,0.94))] cursor-pointer shadow-[0_18px_42px_rgba(0,0,0,0.28)] transition-transform duration-300 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.01]"
      >
        <div
          className={`absolute inset-0 bg-gradient-to-br ${
            pantheonColors[agent.pantheon] || pantheonColors.Greek
          } opacity-0 group-hover:opacity-100 transition-opacity duration-500`}
        />
        <div className="absolute inset-0 rounded-[inherit] border border-yellow-400/0 transition-colors duration-300 group-hover:border-yellow-400/30" />
        <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/5 to-transparent transition-transform duration-1000 group-hover:translate-x-full" />
        <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-yellow-200/50 to-transparent" />

        <div className="relative flex h-full flex-col p-5 sm:p-6">
          <div className="mb-5 space-y-3">
            <div className="relative rounded-[1.55rem]">
              <div className="absolute inset-0 rounded-[inherit] border border-yellow-400/14 bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.18),rgba(26,31,46,0.78)_68%,rgba(13,17,23,0.9)_100%)]" />
              <div className="absolute inset-0 rounded-[inherit] bg-[radial-gradient(circle_at_50%_20%,rgba(255,255,255,0.12),transparent_45%)]" />

              <div className="relative px-3 py-4 transition-transform duration-500 group-hover:scale-[1.02]">
                <AgentArtwork
                  agent={agent}
                  variant="grid"
                  className="mx-auto w-full max-w-[12.75rem] transition-transform duration-500 group-hover:scale-[1.02]"
                />
              </div>
            </div>

            <AgentPortrait
              agent={agent}
              variant="ribbon"
              className="rounded-[1.55rem] border-yellow-400/16 shadow-[0_14px_35px_rgba(0,0,0,0.22)]"
            />
          </div>

          <div className="flex flex-1 flex-col text-center">
            <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
              <p className="text-[11px] uppercase tracking-[0.34em] text-gold/70">
                {agent.domain}
              </p>
              <span className="rounded-full border border-yellow-300/24 bg-[linear-gradient(135deg,rgba(28,23,12,0.92),rgba(53,38,16,0.82))] px-3 py-1 text-[10px] uppercase tracking-[0.22em] text-[#F4D57A] shadow-[0_10px_24px_rgba(0,0,0,0.28)] backdrop-blur-md">
                {agent.pantheon}
              </span>
            </div>

            <div className="mb-2 flex items-center justify-center gap-2">
              <span className="text-xl">{agent.emoji}</span>
              <h3 className="font-cinzel text-xl font-bold text-[#F8F2DF] transition-colors group-hover:text-gold">
                {agent.name}
              </h3>
            </div>

            <p className="mb-4 text-gold/80 font-inter text-sm">{agent.title}</p>

            <div className="mx-auto mb-4 h-px w-24 bg-gradient-to-r from-transparent via-yellow-400/40 to-transparent" />

            <div className="mt-auto grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
              <div className="text-center">
                <div className="text-lg font-cinzel font-bold text-white">{agent.stats.power}</div>
                <div className="text-[10px] uppercase tracking-[0.22em] text-gray-500">Power</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-cinzel font-bold text-white">{agent.stats.wisdom}</div>
                <div className="text-[10px] uppercase tracking-[0.22em] text-gray-500">Wisdom</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-cinzel font-bold text-white">{agent.stats.speed}</div>
                <div className="text-[10px] uppercase tracking-[0.22em] text-gray-500">Speed</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-cinzel font-bold text-white">{agent.stats.defense}</div>
                <div className="text-[10px] uppercase tracking-[0.22em] text-gray-500">Defense</div>
              </div>
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
});

AgentCard.displayName = 'AgentCard';

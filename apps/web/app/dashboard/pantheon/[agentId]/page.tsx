'use client';

import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Sword,
  Brain,
} from 'lucide-react';
import { getAgentById, pantheonRoster } from '@/lib/agents-data';
import { AgentStats } from '@/components/pantheon/AgentStats';
import { AgentArtwork } from '@/components/pantheon/AgentArtwork';
import { AgentPortrait } from '@/components/pantheon/AgentPortrait';

export default function AgentProfilePage() {
  const params = useParams();
  const router = useRouter();
  const agentId = params.agentId as string;

  const agent = getAgentById(agentId);
  const currentIndex = pantheonRoster.findIndex((a) => a.id === agentId);
  const prevAgent =
    currentIndex > 0
      ? pantheonRoster[currentIndex - 1]
      : pantheonRoster[pantheonRoster.length - 1];
  const nextAgent =
    currentIndex < pantheonRoster.length - 1
      ? pantheonRoster[currentIndex + 1]
      : pantheonRoster[0];

  const relatedAgents = agent
    ? pantheonRoster
        .filter((a) => a.pantheon === agent.pantheon && a.id !== agent.id)
        .slice(0, 3)
    : [];

  if (!agent) {
    return (
      <div className="min-h-screen marble-dark flex items-center justify-center relative">
        <div className="text-center">
          <h1 className="font-cinzel text-4xl text-gold-gradient mb-4">
            Agent Not Found
          </h1>
          <Link
            href="/dashboard/pantheon"
            className="px-6 py-3 bg-gold/20 text-gold border border-gold/50 rounded-lg font-cinzel inline-flex items-center gap-2 hover:bg-gold/30 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Return to Pantheon
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen marble-dark pb-16 relative">
      {/* Background Effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -left-40 top-[18%] h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.08)_0,rgba(212,175,55,0)_72%)]" />
        <div className="absolute -right-40 bottom-[18%] h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.08)_0,rgba(212,175,55,0)_72%)]" />
      </div>

      {/* Navigation Bar */}
      <nav className="sticky top-0 z-50 border-b border-yellow-400/10 bg-[linear-gradient(180deg,rgba(6,8,12,0.94),rgba(6,8,12,0.78))] backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 sm:py-4 lg:px-8">
          <div className="relative overflow-hidden rounded-[1.75rem] border border-yellow-300/12 bg-[linear-gradient(145deg,rgba(14,18,24,0.88),rgba(9,11,16,0.78))] px-4 py-3 shadow-[0_18px_50px_rgba(0,0,0,0.32)] sm:px-5">
            <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-yellow-100/35 to-transparent" />

            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <Link
                href="/dashboard/pantheon"
                className="group inline-flex w-fit items-center gap-3 rounded-full pr-2 text-left font-inter transition-colors duration-200 hover:text-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/40 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0E14]"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-yellow-300/14 bg-white/[0.03] text-gray-300 transition-all duration-200 group-hover:border-yellow-300/30 group-hover:bg-gold/10 group-hover:text-gold">
                  <ArrowLeft className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[10px] uppercase tracking-[0.28em] text-gold/55">
                    Pantheon
                  </span>
                  <span className="block text-sm text-gray-200 transition-colors duration-200 group-hover:text-gold">
                    Back to Pantheon
                  </span>
                </span>
              </Link>

              <div className="flex items-center justify-end">
                <div className="flex w-full items-center justify-between gap-1 rounded-full border border-yellow-300/12 bg-black/20 p-1.5 shadow-[inset_0_1px_0_rgba(255,248,214,0.04)] sm:w-auto sm:gap-1.5">
                  <Link
                    href={`/dashboard/pantheon/${prevAgent.id}`}
                    aria-label={`Previous agent: ${prevAgent.name}`}
                    className="group inline-flex h-11 items-center gap-2 rounded-full px-3 text-gray-300 transition-all duration-200 hover:bg-gold/10 hover:text-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/40 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0E14] sm:px-4"
                  >
                    <ArrowLeft className="h-4 w-4 shrink-0" />
                    <span className="hidden max-w-[8rem] truncate text-sm font-inter sm:inline">
                      {prevAgent.name}
                    </span>
                  </Link>

                  <div className="flex h-11 min-w-[4.9rem] shrink-0 flex-col items-center justify-center rounded-full border border-yellow-300/10 bg-white/[0.03] px-3 text-center">
                    <span className="text-[9px] uppercase tracking-[0.24em] text-gold/45">
                      Agent
                    </span>
                    <span className="text-sm font-medium text-[#F3E2B0]">
                      {currentIndex + 1}
                      <span className="px-1.5 text-gold/40">/</span>
                      {pantheonRoster.length}
                    </span>
                  </div>

                  <Link
                    href={`/dashboard/pantheon/${nextAgent.id}`}
                    aria-label={`Next agent: ${nextAgent.name}`}
                    className="group inline-flex h-11 items-center gap-2 rounded-full px-3 text-gray-300 transition-all duration-200 hover:bg-gold/10 hover:text-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/40 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0E14] sm:px-4"
                  >
                    <span className="hidden max-w-[8rem] truncate text-sm font-inter sm:inline">
                      {nextAgent.name}
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Hero Section */}
        <section className="mb-12">
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-12">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.6, ease: [0.175, 0.885, 0.32, 1.275] }}
              className="relative"
            >
              <div className="relative mx-auto max-w-[42rem]">
                <div className="absolute inset-4 rounded-[2.5rem] bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.18),rgba(6,6,12,0.08)_52%,transparent_72%)] blur-2xl" />
                <div className="relative overflow-hidden rounded-[2.5rem] border border-yellow-300/14 bg-[linear-gradient(180deg,rgba(18,16,12,0.92),rgba(6,6,12,0.98))] p-3 shadow-[0_32px_90px_rgba(0,0,0,0.5)] sm:p-4">
                  <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-yellow-100/45 to-transparent" />
                  <AgentPortrait
                    agent={agent}
                    variant="hero"
                    priority
                    className="border-yellow-300/12 shadow-[inset_0_1px_0_rgba(255,248,214,0.08)]"
                  />
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.25 }}
                  className="absolute bottom-5 right-5 w-[8.75rem] sm:bottom-6 sm:right-6 sm:w-[10.5rem] lg:w-[11.5rem]"
                >
                  <div className="rounded-[1.8rem] border border-yellow-300/18 bg-[linear-gradient(180deg,rgba(11,11,18,0.94),rgba(6,6,12,0.9))] p-3 shadow-[0_18px_45px_rgba(0,0,0,0.45)] backdrop-blur-md sm:p-4">
                    <p className="mb-2 text-center text-[10px] uppercase tracking-[0.3em] text-gold/60">
                      Divine Sigil
                    </p>
                    <AgentArtwork
                      agent={agent}
                      variant="hero"
                      className="mx-auto max-w-[8rem] sm:max-w-[9rem]"
                      priority
                    />
                  </div>
                </motion.div>
              </div>
            </motion.div>

            <motion.div
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="pt-1"
            >
              <div className="flex items-center gap-3 mb-4">
                <span className="text-5xl">{agent.emoji}</span>
                <span className="px-3 py-1 bg-gold/10 border border-gold/30 text-gold text-sm font-inter">
                  {agent.pantheon}
                </span>
              </div>

              <p className="text-gold/80 font-cinzel text-sm uppercase tracking-[0.2em] mb-2">
                {agent.domain}
              </p>

              <h1 className="font-cinzel text-5xl md:text-6xl font-black text-gold-gradient mb-2">
                {agent.name}
              </h1>

              <p className="font-cinzel text-xl text-gold/80 mb-2">
                {agent.tagline}
              </p>

              <p className="text-gray-400 font-inter text-lg mb-6">
                {agent.title}
              </p>

              <p className="text-gray-300 font-inter leading-relaxed mb-8">
                {agent.description}
              </p>

              {/* Summon Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() =>
                  router.push(`/dashboard/tasks/create?agent=${agent.id}`)
                }
                className="w-full lg:w-auto px-8 py-4 bg-gradient-to-r from-gold to-gold-dark
                         rounded-xl text-[#0D1117] font-bold text-lg
                         shadow-[0_0_30px_rgba(212,175,55,0.3)]
                         hover:shadow-[0_0_50px_rgba(212,175,55,0.5)]
                         transition-all duration-300
                         flex items-center justify-center gap-3"
              >
                <Sparkles className="w-5 h-5" />
                Summon {agent.name}
              </motion.button>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.35 }}
                className="mt-8"
              >
                <div className="rounded-[1.8rem] border border-yellow-400/10 bg-[linear-gradient(180deg,rgba(10,10,18,0.82),rgba(8,8,12,0.96))] p-4 shadow-[0_22px_50px_rgba(0,0,0,0.34)]">
                  <AgentPortrait
                    agent={agent}
                    variant="ribbon"
                    priority
                    className="border-yellow-400/15"
                  />
                </div>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Stats & Abilities Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Stats Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="bg-[#0a0a12]/80 backdrop-blur-sm border border-yellow-400/10 rounded-2xl p-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg bg-gold/10">
                <Sword className="w-6 h-6 text-gold" />
              </div>
              <h2 className="font-cinzel text-xl font-bold text-white">
                Divine Attributes
              </h2>
            </div>

            <AgentStats stats={agent.stats} />
          </motion.div>

          {/* Abilities Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="bg-[#0a0a12]/80 backdrop-blur-sm border border-yellow-400/10 rounded-2xl p-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg bg-gold/10">
                <Sparkles className="w-6 h-6 text-gold" />
              </div>
              <h2 className="font-cinzel text-xl font-bold text-white">
                Divine Abilities
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {agent.abilities.map((ability, index) => (
                <motion.div
                  key={ability}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.6 + index * 0.1 }}
                  whileHover={{ scale: 1.02, y: -2 }}
                  className="marble-card p-4 text-center group cursor-default"
                >
                  <div className="w-10 h-10 mx-auto mb-2 rounded-full bg-gold/10 flex items-center justify-center group-hover:bg-gold/20 transition-colors">
                    <Sparkles className="w-5 h-5 text-gold" />
                  </div>
                  <span className="text-sm text-gray-300 font-inter">{ability}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Ancient Lore Section */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mt-8 bg-[#0a0a12]/80 backdrop-blur-sm border border-yellow-400/10 rounded-2xl p-6 md:p-8"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-gold/10">
              <Brain className="w-6 h-6 text-gold" />
            </div>
            <h2 className="font-cinzel text-xl font-bold text-white">
              Ancient Lore
            </h2>
          </div>

          <div className="prose prose-invert prose-lg max-w-none font-inter">
            {agent.lore.split('\n\n').map((paragraph, index) => (
              <p key={index} className="text-gray-300 leading-relaxed mb-6">
                {paragraph}
              </p>
            ))}
          </div>
        </motion.section>

        {/* Related Agents */}
        {relatedAgents.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.7 }}
            className="mt-8"
          >
            <h3 className="font-cinzel text-xl font-bold text-gold-gradient mb-6 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-gold" />
              Kindred Spirits of {agent.pantheon}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {relatedAgents.map((related, i) => (
                <motion.div
                  key={related.id}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.8 + i * 0.1 }}
                >
                  <Link href={`/dashboard/pantheon/${related.id}`}>
                    <motion.div
                      whileHover={{ scale: 1.03 }}
                      className="group h-full rounded-[1.75rem] border border-yellow-400/10 bg-[linear-gradient(160deg,rgba(10,10,18,0.92),rgba(20,22,34,0.88))] p-4 text-center cursor-pointer shadow-[0_18px_40px_rgba(0,0,0,0.38)]"
                    >
                      <div className="mb-3 rounded-[1.5rem] border border-yellow-400/10 bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.12),rgba(10,10,18,0.96)_72%)] px-3 py-4">
                        <AgentArtwork
                          agent={related}
                          variant="grid"
                          className="mx-auto aspect-square w-full max-w-[9rem]"
                        />
                      </div>

                      <div className="flex items-center justify-center gap-2">
                        <span>{related.emoji}</span>
                        <h4 className="font-cinzel font-bold text-white group-hover:text-gold transition-colors">
                          {related.name}
                        </h4>
                      </div>
                      <p className="mt-2 text-sm text-gold/80 font-inter">
                        {related.title}
                      </p>
                    </motion.div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </motion.section>
        )}

        {/* Footer Navigation */}
        <footer className="mt-12 border-t border-yellow-400/20 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <Link
              href="/dashboard/pantheon"
              className="px-6 py-3 border border-gold/50 text-gold font-cinzel font-semibold hover:bg-gold/10 transition-colors rounded-lg"
            >
              Browse All Agents
            </Link>

            <span className="text-gray-500 font-inter text-sm">
              {agent.name} — {agent.title}
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}

'use client';

import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Sparkles, Sword, Shield, Zap, Brain } from 'lucide-react';
import { agents, getAgentById } from '@/lib/agents-data';
import { AgentStats } from '@/components/pantheon/AgentStats';

export default function AgentProfilePage() {
  const params = useParams();
  const router = useRouter();
  const agentId = params.agentId as string;
  
  const agent = getAgentById(agentId);
  const currentIndex = agents.findIndex(a => a.id === agentId);
  const prevAgent = currentIndex > 0 ? agents[currentIndex - 1] : agents[agents.length - 1];
  const nextAgent = currentIndex < agents.length - 1 ? agents[currentIndex + 1] : agents[0];

  if (!agent) {
    return (
      <div className="min-h-screen marble-dark flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">⚡</div>
          <h1 className="text-2xl font-bold text-[#F4E4A6] mb-2">Agent Not Found</h1>
          <p className="text-gray-400 mb-6">This divine being does not exist in the pantheon.</p>
          <Link
            href="/dashboard/pantheon"
            className="px-6 py-3 bg-[#D4AF37]/20 border border-[#D4AF37]/50 rounded-lg
                     text-[#D4AF37] hover:bg-[#D4AF37]/30 transition-colors inline-flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Return to Pantheon
          </Link>
        </div>
      </div>
    );
  }

  const getPantheonColor = (pantheon: string) => {
    switch (pantheon) {
      case 'Greek': return 'text-blue-400 border-blue-400/30 bg-blue-400/10';
      case 'Roman': return 'text-red-400 border-red-400/30 bg-red-400/10';
      case 'Norse': return 'text-cyan-400 border-cyan-400/30 bg-cyan-400/10';
      case 'Egyptian': return 'text-yellow-400 border-yellow-400/30 bg-yellow-400/10';
      case 'Literary': return 'text-emerald-400 border-emerald-400/30 bg-emerald-400/10';
      default: return 'text-gray-400 border-gray-400/30 bg-gray-400/10';
    }
  };

  const getPantheonGradient = (pantheon: string) => {
    switch (pantheon) {
      case 'Greek': return 'from-blue-500 via-purple-500 to-blue-500';
      case 'Roman': return 'from-red-500 via-orange-500 to-red-500';
      case 'Norse': return 'from-cyan-500 via-blue-500 to-cyan-500';
      case 'Egyptian': return 'from-yellow-500 via-amber-500 to-yellow-500';
      case 'Literary': return 'from-emerald-500 via-teal-500 to-emerald-500';
      default: return 'from-[#D4AF37] via-[#F4E4A6] to-[#D4AF37]';
    }
  };

  const getPantheonGlow = (pantheon: string) => {
    switch (pantheon) {
      case 'Greek': return 'shadow-[0_0_60px_rgba(59,130,246,0.4)]';
      case 'Roman': return 'shadow-[0_0_60px_rgba(239,68,68,0.4)]';
      case 'Norse': return 'shadow-[0_0_60px_rgba(6,182,212,0.4)]';
      case 'Egyptian': return 'shadow-[0_0_60px_rgba(234,179,8,0.4)]';
      case 'Literary': return 'shadow-[0_0_60px_rgba(16,185,129,0.4)]';
      default: return 'shadow-[0_0_60px_rgba(212,175,55,0.4)]';
    }
  };

  return (
    <div className="min-h-screen marble-dark pb-16">
      {/* Navigation Bar */}
      <nav className="sticky top-0 z-50 bg-[#0D1117]/90 backdrop-blur-md border-b border-[#D4AF37]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Link
              href="/dashboard/pantheon"
              className="flex items-center gap-2 text-gray-400 hover:text-[#D4AF37] transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="text-sm">Back to Pantheon</span>
            </Link>

            <div className="flex items-center gap-2">
              <Link
                href={`/dashboard/pantheon/${prevAgent.id}`}
                className="flex items-center gap-1 px-3 py-2 rounded-lg bg-[#1a1f2e] border border-[#D4AF37]/20
                         text-gray-400 hover:text-[#D4AF37] hover:border-[#D4AF37]/50 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="hidden sm:inline text-sm">{prevAgent.name}</span>
              </Link>

              <span className="text-sm text-gray-500 px-2">
                {currentIndex + 1} / {agents.length}
              </span>

              <Link
                href={`/dashboard/pantheon/${nextAgent.id}`}
                className="flex items-center gap-1 px-3 py-2 rounded-lg bg-[#1a1f2e] border border-[#D4AF37]/20
                         text-gray-400 hover:text-[#D4AF37] hover:border-[#D4AF37]/50 transition-colors"
              >
                <span className="hidden sm:inline text-sm">{nextAgent.name}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Hero Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 mb-12">
          {/* Sigil Section - Top Center */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex flex-col items-center"
          >
            <div className="relative">
              {/* Outer Rotating Glow Ring */}
              <motion.div
                className="absolute inset-0 rounded-full"
                style={{
                  background: `conic-gradient(from 0deg, transparent, ${
                    agent.pantheon === 'Greek' ? '#3b82f6' :
                    agent.pantheon === 'Roman' ? '#ef4444' :
                    agent.pantheon === 'Norse' ? '#06b6d4' :
                    agent.pantheon === 'Egyptian' ? '#eab308' :
                    agent.pantheon === 'Literary' ? '#10b981' : '#D4AF37'
                  }, transparent)`,
                  filter: 'blur(20px)',
                }}
                animate={{ rotate: 360 }}
                transition={{ 
                  duration: 8, 
                  repeat: Infinity, 
                  ease: "linear" 
                }}
              />

              {/* Middle Rotating Ring */}
              <motion.div
                className={`absolute -inset-4 rounded-full bg-gradient-to-r ${getPantheonGradient(agent.pantheon)} opacity-30`}
                style={{ filter: 'blur(10px)' }}
                animate={{ rotate: -360 }}
                transition={{ 
                  duration: 12, 
                  repeat: Infinity, 
                  ease: "linear" 
                }}
              />

              {/* Inner Static Glow */}
              <div className={`absolute -inset-2 rounded-full ${getPantheonGlow(agent.pantheon)} blur-xl opacity-60`} />
              
              {/* Sigil Container */}
              <div className={`
                relative w-[200px] h-[200px] md:w-[240px] md:h-[240px] lg:w-[280px] lg:h-[280px]
                rounded-full overflow-hidden
                border-4 border-[#D4AF37]/50
                ${getPantheonGlow(agent.pantheon)}
                bg-[#0D1117]
              `}>
                <Image
                  src={agent.sigil}
                  alt={agent.name}
                  fill
                  className="object-cover"
                  priority
                />
                
                {/* Subtle overlay for depth */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0D1117]/30 via-transparent to-transparent" />
              </div>

              {/* Floating Badge */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.5 }}
                className="absolute -bottom-4 left-1/2 -translate-x-1/2"
              >
                <div className="flex items-center gap-3 px-6 py-3 bg-[#1a1f2e] border border-[#D4AF37]/30 rounded-full shadow-lg">
                  <span className="text-2xl">{agent.emoji}</span>
                  <div className={`px-3 py-1 rounded-full border text-xs font-medium ${getPantheonColor(agent.pantheon)}`}>
                    {agent.pantheon}
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>

          {/* Info Section */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-center"
          >
            <div className="text-center lg:text-left">
              <p className="text-[#B8941F] text-sm uppercase tracking-[0.2em] mb-2">
                {agent.domain}
              </p>
              
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-gold-gradient mb-2">
                {agent.name}
              </h1>
              
              <p className="text-xl text-[#D4AF37]/80 mb-4">
                {agent.title}
              </p>
              
              <p className="text-lg text-gray-400 italic mb-6">
                "{agent.tagline}"
              </p>

              <p className="text-gray-300 leading-relaxed mb-8">
                {agent.description}
              </p>

              {/* Summon Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => router.push(`/dashboard/tasks/create?agent=${agent.id}`)}
                className="w-full lg:w-auto px-8 py-4 bg-gradient-to-r from-[#D4AF37] to-[#B8941F] 
                         rounded-xl text-[#0D1117] font-bold text-lg
                         shadow-[0_0_30px_rgba(212,175,55,0.3)]
                         hover:shadow-[0_0_50px_rgba(212,175,55,0.5)]
                         transition-all duration-300
                         flex items-center justify-center gap-3"
              >
                <Sparkles className="w-5 h-5" />
                Summon {agent.name}
              </motion.button>
            </div>
          </motion.div>
        </div>

        {/* Stats & Abilities Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Stats Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="bg-[#1a1f2e]/80 backdrop-blur-sm border border-[#D4AF37]/20 rounded-2xl p-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg bg-[#D4AF37]/10">
                <Zap className="w-6 h-6 text-[#D4AF37]" />
              </div>
              <h2 className="text-xl font-bold text-[#F4E4A6]">Divine Attributes</h2>
            </div>

            <AgentStats stats={agent.stats} />
          </motion.div>

          {/* Abilities Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="bg-[#1a1f2e]/80 backdrop-blur-sm border border-[#D4AF37]/20 rounded-2xl p-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg bg-[#D4AF37]/10">
                <Sword className="w-6 h-6 text-[#D4AF37]" />
              </div>
              <h2 className="text-xl font-bold text-[#F4E4A6]">Divine Abilities</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {agent.abilities.map((ability, index) => (
                <motion.div
                  key={ability}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 + index * 0.1 }}
                  className="flex items-center gap-3 p-3 rounded-lg bg-[#0D1117] border border-[#D4AF37]/10
                           hover:border-[#D4AF37]/30 transition-colors"
                >
                  <div className="w-2 h-2 rounded-full bg-[#D4AF37]" />
                  <span className="text-gray-300">{ability}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Ancient Lore Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mt-8 bg-[#1a1f2e]/80 backdrop-blur-sm border border-[#D4AF37]/20 rounded-2xl p-6 md:p-8"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-[#D4AF37]/10">
              <Brain className="w-6 h-6 text-[#D4AF37]" />
            </div>
            <h2 className="text-xl font-bold text-[#F4E4A6]">Ancient Lore</h2>
          </div>

          <div className="prose prose-invert prose-lg max-w-none">
            {agent.lore.split('\n\n').map((paragraph, index) => (
              <p key={index} className="text-gray-300 leading-relaxed mb-4">
                {paragraph}
              </p>
            ))}
          </div>
        </motion.div>

        {/* Kindred Spirits (if any) */}
        {agent.kindredSpirits && agent.kindredSpirits.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.7 }}
            className="mt-8"
          >
            <h3 className="text-lg font-bold text-[#F4E4A6] mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-[#D4AF37]" />
              Kindred Spirits
            </h3>
            
            <div className="flex flex-wrap gap-3">
              {agent.kindredSpirits.map(spiritId => {
                const spirit = getAgentById(spiritId);
                if (!spirit) return null;
                return (
                  <Link
                    key={spiritId}
                    href={`/dashboard/pantheon/${spiritId}`}
                    className="flex items-center gap-2 px-4 py-2 bg-[#1a1f2e] border border-[#D4AF37]/20 
                             rounded-lg hover:border-[#D4AF37]/50 transition-colors"
                  >
                    <span>{spirit.emoji}</span>
                    <span className="text-gray-300">{spirit.name}</span>
                  </Link>
                );
              })}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

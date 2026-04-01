'use client';

import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { AgentCard } from '@/components/pantheon/AgentCard';
import { PantheonHero } from '@/components/pantheon/PantheonHero';
import { agents, getAllPantheons, getAllDomains, pantheonRoster } from '@/lib/agents-data';

export default function PantheonPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPantheon, setSelectedPantheon] = useState('All');
  const [selectedDomain, setSelectedDomain] = useState('All');
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const pantheons = ['All', ...getAllPantheons()];
  const domains = ['All', ...getAllDomains()];

  const filteredAgents = useMemo(() => {
    return pantheonRoster.filter((agent) => {
      const matchesSearch =
        normalizedQuery === '' ||
        agent.name.toLowerCase().includes(normalizedQuery) ||
        agent.domain.toLowerCase().includes(normalizedQuery) ||
        agent.title.toLowerCase().includes(normalizedQuery) ||
        agent.abilities.some((ability) => ability.toLowerCase().includes(normalizedQuery));

      const matchesPantheon =
        selectedPantheon === 'All' || agent.pantheon === selectedPantheon;
      const matchesDomain = selectedDomain === 'All' || agent.domain === selectedDomain;

      return matchesSearch && matchesPantheon && matchesDomain;
    });
  }, [normalizedQuery, selectedDomain, selectedPantheon]);

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedPantheon('All');
    setSelectedDomain('All');
  };

  return (
    <div className="min-h-screen marble-dark">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <PantheonHero />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mb-10"
        >
          <div className="bg-[#1a1f2e]/80 backdrop-blur-sm border border-[#D4AF37]/20 rounded-2xl p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <label className="block text-xs text-[#B8941F] uppercase tracking-wider mb-2">
                  Search Agents
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Search by name, domain, or ability..."
                    className="w-full bg-[#0D1117] border border-[#D4AF37]/30 rounded-lg px-4 py-3 pl-10
                             text-[#F4E4A6] placeholder-gray-500
                             focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/50
                             transition-all duration-300"
                  />
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[#D4AF37]/50">
                    🔍
                  </div>
                </div>
              </div>

              <div className="md:w-48">
                <label className="block text-xs text-[#B8941F] uppercase tracking-wider mb-2">
                  Pantheon
                </label>
                <select
                  value={selectedPantheon}
                  onChange={(event) => setSelectedPantheon(event.target.value)}
                  className="w-full bg-[#0D1117] border border-[#D4AF37]/30 rounded-lg px-4 py-3
                           text-[#F4E4A6] appearance-none cursor-pointer
                           focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/50
                           transition-all duration-300"
                >
                  {pantheons.map((pantheon) => (
                    <option key={pantheon} value={pantheon}>
                      {pantheon}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:w-56">
                <label className="block text-xs text-[#B8941F] uppercase tracking-wider mb-2">
                  Domain
                </label>
                <select
                  value={selectedDomain}
                  onChange={(event) => setSelectedDomain(event.target.value)}
                  className="w-full bg-[#0D1117] border border-[#D4AF37]/30 rounded-lg px-4 py-3
                           text-[#F4E4A6] appearance-none cursor-pointer
                           focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/50
                           transition-all duration-300"
                >
                  {domains.map((domain) => (
                    <option key={domain} value={domain}>
                      {domain}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <p className="text-sm text-gray-400">
                Showing <span className="text-[#D4AF37] font-bold">{filteredAgents.length}</span> of {agents.length} divine agents
              </p>

              {(searchQuery || selectedPantheon !== 'All' || selectedDomain !== 'All') && (
                <button
                  onClick={clearFilters}
                  className="text-xs text-[#D4AF37] hover:text-[#F4E4A6] transition-colors underline"
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredAgents.map((agent, index) => (
            <motion.div
              key={agent.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.5,
                delay: index * 0.05,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="h-full"
            >
              <AgentCard agent={agent} />
            </motion.div>
          ))}
        </div>

        {filteredAgents.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <div className="mb-4 text-6xl">🏛️</div>
            <h3 className="text-xl font-bold text-[#F4E4A6] mb-2">No Agents Found</h3>
            <p className="text-gray-400 mb-6">No divine beings match your search criteria.</p>
            <button
              onClick={clearFilters}
              className="px-6 py-3 bg-[#D4AF37]/20 border border-[#D4AF37]/50 rounded-lg
                       text-[#D4AF37] hover:bg-[#D4AF37]/30 transition-colors"
            >
              Clear Filters
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}

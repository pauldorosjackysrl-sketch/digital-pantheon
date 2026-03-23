'use client';

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { PantheonHero } from '@/components/pantheon/PantheonHero';
import { AgentCard } from '@/components/pantheon/AgentCard';
import { agents, getAllPantheons, getAllDomains } from '@/lib/agents-data';

export default function PantheonPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPantheon, setSelectedPantheon] = useState('All');
  const [selectedDomain, setSelectedDomain] = useState('All');

  const pantheons = ['All', ...getAllPantheons()];
  const domains = ['All', ...getAllDomains()];

  const filteredAgents = useMemo(() => {
    return agents.filter(agent => {
      const matchesSearch = 
        searchQuery === '' ||
        agent.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        agent.domain.toLowerCase().includes(searchQuery.toLowerCase()) ||
        agent.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        agent.abilities.some(a => a.toLowerCase().includes(searchQuery.toLowerCase()));
      
      const matchesPantheon = 
        selectedPantheon === 'All' || 
        agent.pantheon === selectedPantheon;
      
      const matchesDomain = 
        selectedDomain === 'All' || 
        agent.domain === selectedDomain;
      
      return matchesSearch && matchesPantheon && matchesDomain;
    });
  }, [searchQuery, selectedPantheon, selectedDomain]);

  return (
    <div className="min-h-screen marble-dark">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        {/* Hero Section */}
        <PantheonHero />

        {/* Filters Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mb-10"
        >
          <div className="bg-[#1a1f2e]/80 backdrop-blur-sm border border-[#D4AF37]/20 rounded-2xl p-6">
            <div className="flex flex-col md:flex-row gap-4">
              {/* Search Input */}
              <div className="flex-1">
                <label className="block text-xs text-[#B8941F] uppercase tracking-wider mb-2">
                  Search Agents
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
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

              {/* Pantheon Filter */}
              <div className="md:w-48">
                <label className="block text-xs text-[#B8941F] uppercase tracking-wider mb-2">
                  Pantheon
                </label>
                <select
                  value={selectedPantheon}
                  onChange={(e) => setSelectedPantheon(e.target.value)}
                  className="w-full bg-[#0D1117] border border-[#D4AF37]/30 rounded-lg px-4 py-3
                           text-[#F4E4A6] appearance-none cursor-pointer
                           focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/50
                           transition-all duration-300"
                >
                  {pantheons.map(p => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>

              {/* Domain Filter */}
              <div className="md:w-56">
                <label className="block text-xs text-[#B8941F] uppercase tracking-wider mb-2">
                  Domain
                </label>
                <select
                  value={selectedDomain}
                  onChange={(e) => setSelectedDomain(e.target.value)}
                  className="w-full bg-[#0D1117] border border-[#D4AF37]/30 rounded-lg px-4 py-3
                           text-[#F4E4A6] appearance-none cursor-pointer
                           focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/50
                           transition-all duration-300"
                >
                  {domains.map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Results Count */}
            <div className="mt-4 flex items-center justify-between">
              <p className="text-sm text-gray-400">
                Showing <span className="text-[#D4AF37] font-bold">{filteredAgents.length}</span> of {agents.length} divine agents
              </p>
              
              {(searchQuery || selectedPantheon !== 'All' || selectedDomain !== 'All') && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedPantheon('All');
                    setSelectedDomain('All');
                  }}
                  className="text-xs text-[#D4AF37] hover:text-[#F4E4A6] transition-colors underline"
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>
        </motion.div>

        {/* Agents Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredAgents.map((agent, index) => (
            <AgentCard key={agent.id} agent={agent} index={index} />
          ))}
        </div>

        {/* Empty State */}
        {filteredAgents.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <div className="text-6xl mb-4">🏛️</div>
            <h3 className="text-xl font-bold text-[#F4E4A6] mb-2">No Agents Found</h3>
            <p className="text-gray-400 mb-6">No divine beings match your search criteria.</p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedPantheon('All');
                setSelectedDomain('All');
              }}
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

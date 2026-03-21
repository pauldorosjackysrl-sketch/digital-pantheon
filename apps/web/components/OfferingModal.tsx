'use client';

import { useEffect, useState } from 'react';
import { OpenClawAgent } from '@/types/openclaw';

interface OfferingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (agentId: string, prompt: string) => void;
  agents: OpenClawAgent[];
  loading?: boolean;
}

const divineAgents = [
  { id: 'zeus', name: 'ZEUS', title: 'King of Olympus', icon: '⚡', domain: 'Orchestration', color: '#D4AF37', description: 'Supreme commander of the fleet. For complex multi-agent coordination.' },
  { id: 'athena', name: 'ATHENA', title: 'Goddess of Wisdom', icon: '🛡️', domain: 'Security', color: '#8B7355', description: 'Security audits, threat analysis, and defensive architecture.' },
  { id: 'hephaestus', name: 'HEPHAESTUS', title: 'God of the Forge', icon: '🔨', domain: 'Backend', color: '#CD5C5C', description: 'APIs, databases, infrastructure, and backend systems.' },
  { id: 'aphrodite', name: 'APHRODITE', title: 'Goddess of Beauty', icon: '🌸', domain: 'UI/UX', color: '#FFB6C1', description: 'Beautiful interfaces, design systems, and user experience.' },
  { id: 'hermes', name: 'HERMES', title: 'Messenger of the Gods', icon: '🛰️', domain: 'APIs', color: '#87CEEB', description: 'API integration, messaging, and communication protocols.' },
  { id: 'thoth', name: 'THOTH', title: 'God of Wisdom', icon: '📚', domain: 'Documentation', color: '#DDA0DD', description: 'Technical writing, documentation, and knowledge management.' },
];

export function OfferingModal({ isOpen, onClose, onSubmit, agents, loading }: OfferingModalProps) {
  const [selectedAgent, setSelectedAgent] = useState<string>('');
  const [prompt, setPrompt] = useState('');
  const [step, setStep] = useState<1 | 2>(1);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setSelectedAgent('');
      setPrompt('');
      setIsAnimating(true);
      const timer = setTimeout(() => setIsAnimating(false), 500);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const handleAgentSelect = (agentId: string) => {
    setSelectedAgent(agentId);
    setStep(2);
  };

  const handleSubmit = () => {
    if (selectedAgent && prompt.trim()) {
      onSubmit(selectedAgent, prompt.trim());
    }
  };

  const handleBack = () => {
    setStep(1);
    setPrompt('');
  };

  const selectedAgentData = divineAgents.find(a => a.id === selectedAgent);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop with divine glow */}
      <div 
        className="absolute inset-0 bg-[rgba(13,17,23,0.95)] backdrop-blur-sm transition-opacity duration-500"
        onClick={onClose}
        style={{
          background: 'radial-gradient(ellipse at center, rgba(26,31,46,0.98) 0%, rgba(13,17,23,0.99) 100%)',
        }}
      />
      
      {/* Ambient glow behind modal */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div 
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] opacity-30"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(212,175,55,0.15) 0%, transparent 70%)',
            animation: 'breathe-glow 4s ease-in-out infinite',
          }}
        />
      </div>

      {/* Modal Container */}
      <div 
        className={`relative w-full max-w-2xl max-h-[90vh] overflow-hidden transition-all duration-500 ${
          isAnimating ? 'scale-95 opacity-0' : 'scale-100 opacity-100'
        }`}
      >
        {/* Modal Frame - Temple Architecture */}
        <div className="relative">
          {/* Top Pediment */}
          <div className="relative h-16">
            <div 
              className="absolute inset-x-0 top-0 h-full"
              style={{
                background: 'linear-gradient(180deg, rgba(212,175,55,0.3) 0%, rgba(212,175,55,0.1) 100%)',
                clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)',
              }}
            />
            <div 
              className="absolute inset-x-4 top-1 h-[calc(100%-4px)]"
              style={{
                background: 'linear-gradient(180deg, rgba(212,175,55,0.5) 0%, rgba(26,31,46,0.95) 100%)',
                clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)',
              }}
            />
            {/* Laurel wreaths */}
            <div className="absolute top-2 left-1/2 -translate-x-1/2 flex items-center gap-4">
              <span className="text-2xl opacity-60" style={{ transform: 'scaleX(-1)' }}>🌿</span>
              <span className="text-[#D4AF37] text-xl font-bold divine-heading tracking-[0.3em]">
                {step === 1 ? 'CHOOSE DEITY' : 'SPEAK YOUR REQUEST'}
              </span>
              <span className="text-2xl opacity-60">🌿</span>
            </div>
          </div>

          {/* Main Body - Marble Container */}
          <div 
            className="relative px-8 pb-8 pt-4"
            style={{
              background: 'linear-gradient(180deg, rgba(26,31,46,0.98) 0%, rgba(13,17,23,0.99) 100%)',
              borderLeft: '1px solid rgba(212,175,55,0.3)',
              borderRight: '1px solid rgba(212,175,55,0.3)',
            }}
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full text-[#8B7355] hover:text-[#D4AF37] hover:bg-[rgba(212,175,55,0.1)] transition-all z-10"
            >
              ✕
            </button>

            {/* Step Indicator */}
            <div className="flex items-center justify-center gap-4 mb-8">
              <div className={`flex items-center gap-2 ${step === 1 ? 'text-[#D4AF37]' : 'text-[#8B7355]'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${
                  step === 1 ? 'border-[#D4AF37] bg-[rgba(212,175,55,0.2)]' : 'border-[#D4AF37] bg-[rgba(212,175,55,0.1)]'
                }`}>
                  1
                </div>
                <span className="text-sm divine-heading tracking-wider">Select Deity</span>
              </div>
              <div className="w-16 h-px bg-gradient-to-r from-[rgba(212,175,55,0.5)] to-[rgba(212,175,55,0.2)]" />
              <div className={`flex items-center gap-2 ${step === 2 ? 'text-[#D4AF37]' : 'text-[#8B7355]'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${
                  step === 2 ? 'border-[#D4AF37] bg-[rgba(212,175,55,0.2)]' : 'border-[rgba(139,115,85,0.5)]'
                }`}>
                  2
                </div>
                <span className="text-sm divine-heading tracking-wider">Make Offering</span>
              </div>
            </div>

            {/* Step 1: Agent Selection */}
            {step === 1 && (
              <div className="space-y-4 animate-in fade-in slide-in-from-left-4 duration-500">
                <p className="text-center text-[#8B7355] text-sm mb-6">
                  Select a deity to receive your offering. Each god governs a different domain of the digital realm.
                </p>
                
                <div className="grid grid-cols-2 gap-4 max-h-[400px] overflow-y-auto pr-2">
                  {divineAgents.map((agent, index) => (
                    <button
                      key={agent.id}
                      onClick={() => handleAgentSelect(agent.id)}
                      className="group relative p-4 rounded-lg border border-[rgba(212,175,55,0.2)] bg-gradient-to-br from-[rgba(26,31,46,0.9)] to-[rgba(13,17,23,0.95)] hover:border-[rgba(212,175,55,0.5)] transition-all duration-300 text-left"
                      style={{ animationDelay: `${index * 0.05}s` }}
                    >
                      {/* Hover glow */}
                      <div 
                        className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                        style={{
                          background: `radial-gradient(ellipse at center, ${agent.color}15 0%, transparent 70%)`,
                        }}
                      />
                      
                      <div className="relative flex items-start gap-3">
                        <div 
                          className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl"
                          style={{ 
                            background: `linear-gradient(135deg, ${agent.color}30 0%, ${agent.color}10 100%)`,
                            border: `1px solid ${agent.color}50`,
                          }}
                        >
                          {agent.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-[#E8E4DC] divine-heading tracking-wider text-sm group-hover:text-[#D4AF37] transition-colors">
                            {agent.name}
                          </h3>
                          <p className="text-[10px] text-[#B8941F] uppercase tracking-wider mt-0.5">
                            {agent.title}
                          </p>
                          <p className="text-[10px] text-[#8B7355] mt-1">
                            {agent.domain}
                          </p>
                          <p className="text-xs text-[#8B7355] mt-2 line-clamp-2 leading-relaxed">
                            {agent.description}
                          </p>
                        </div>
                      </div>
                      
                      {/* Corner accent */}
                      <div 
                        className="absolute top-0 right-0 w-8 h-8 opacity-0 group-hover:opacity-100 transition-opacity"
                        style={{
                          background: `linear-gradient(135deg, transparent 50%, ${agent.color}40 50%)`,
                        }}
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 2: Prompt Input */}
            {step === 2 && selectedAgentData && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                {/* Selected Agent Display */}
                <div 
                  className="flex items-center gap-4 p-4 rounded-lg border"
                  style={{
                    background: `linear-gradient(135deg, ${selectedAgentData.color}15 0%, rgba(26,31,46,0.9) 100%)`,
                    borderColor: `${selectedAgentData.color}40`,
                  }}
                >
                  <div 
                    className="w-14 h-14 rounded-lg flex items-center justify-center text-3xl"
                    style={{ 
                      background: `linear-gradient(135deg, ${selectedAgentData.color}40 0%, ${selectedAgentData.color}15 100%)`,
                      border: `1px solid ${selectedAgentData.color}60`,
                      boxShadow: `0 0 20px ${selectedAgentData.color}30`,
                    }}
                  >
                    {selectedAgentData.icon}
                  </div>
                  <div>
                    <h3 className="font-bold text-[#E8E4DC] divine-heading tracking-wider text-lg">
                      {selectedAgentData.name}
                    </h3>
                    <p className="text-sm text-[#B8941F]">{selectedAgentData.title}</p>
                    <p className="text-xs text-[#8B7355] mt-1">{selectedAgentData.description}</p>
                  </div>
                  <button
                    onClick={handleBack}
                    className="ml-auto px-3 py-1.5 text-xs text-[#8B7355] hover:text-[#D4AF37] border border-[rgba(139,115,85,0.3)] hover:border-[rgba(212,175,55,0.5)] rounded transition-all"
                  >
                    Change Deity
                  </button>
                </div>

                {/* Prompt Input */}
                <div className="space-y-3">
                  <label className="block text-sm text-[#B8941F] divine-heading tracking-wider">
                    Your Offering (Request)
                  </label>
                  <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder={`Speak your request to ${selectedAgentData.name}...\n\nExample: "Forge a secure API endpoint for user authentication with JWT tokens and rate limiting"`}
                    className="w-full h-40 p-4 rounded-lg bg-[rgba(13,17,23,0.8)] border border-[rgba(212,175,55,0.2)] text-[#E8E4DC] placeholder-[#6B5B4F] focus:border-[rgba(212,175,55,0.5)] focus:outline-none focus:ring-1 focus:ring-[rgba(212,175,55,0.3)] resize-none transition-all"
                    style={{
                      backgroundImage: 'linear-gradient(180deg, rgba(26,31,46,0.5) 0%, rgba(13,17,23,0.8) 100%)',
                    }}
                  />
                  <div className="flex items-center justify-between text-xs text-[#8B7355]">
                    <span>{prompt.length} characters</span>
                    <span className="italic">Be specific in your request for best results</span>
                  </div>
                </div>

                {/* Submit Button */}
                <div className="flex gap-4 pt-4">
                  <button
                    onClick={handleBack}
                    className="px-6 py-3 rounded-lg border border-[rgba(139,115,85,0.4)] text-[#8B7355] hover:text-[#B8941F] hover:border-[rgba(139,115,85,0.6)] transition-all divine-heading tracking-wider"
                  >
                    Back
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={!prompt.trim() || loading}
                    className="flex-1 py-3 px-6 rounded-lg font-bold divine-heading tracking-wider transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                    style={{
                      background: `linear-gradient(135deg, ${selectedAgentData.color} 0%, ${selectedAgentData.color}dd 100%)`,
                      color: '#0D1117',
                      boxShadow: `0 0 30px ${selectedAgentData.color}40`,
                    }}
                  >
                    {loading ? (
                      <>
                        <div className="w-5 h-5 border-2 border-[#0D1117] border-t-transparent rounded-full animate-spin" />
                        <span>Delivering to {selectedAgentData.name}...</span>
                      </>
                    ) : (
                      <>
                        <span>✨</span>
                        <span>Make Offering to {selectedAgentData.name}</span>
                        <span>✨</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Footer decoration */}
            <div className="mt-8 pt-4 border-t border-[rgba(212,175,55,0.1)] flex items-center justify-center gap-4 text-[#6B5B4F] text-xs">
              <span>🏛️</span>
              <span className="uppercase tracking-[0.3em]">Pantheon Divine Interface</span>
              <span>🏛️</span>
            </div>
          </div>

          {/* Bottom Base */}
          <div className="h-4 bg-gradient-to-b from-[rgba(139,115,85,0.3)] to-[rgba(139,115,85,0.1)] rounded-b-lg border-x border-b border-[rgba(212,175,55,0.2)]" />
        </div>
      </div>
    </div>
  );
}

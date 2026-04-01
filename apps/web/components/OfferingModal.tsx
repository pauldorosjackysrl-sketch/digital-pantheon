'use client';

import { useEffect, useState } from 'react';
import { OpenClawAgent } from '@/types/openclaw';

interface OfferingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (agentId: string, prompt: string, project: string | null) => void;
  agents: OpenClawAgent[];
  loading?: boolean;
}

// Available projects from /data/repos/
const availableProjects = [
  { path: '/data/repos/pantheon/', label: 'Pantheon (This Project)' },
  { path: '/data/repos/factory-repos/', label: 'Factory Repos' },
  { path: '/data/repos/projects/', label: 'Projects' },
  { path: '/data/repos/mythic-fleet/', label: 'Mythic Fleet' },
];

const divineAgents = [
  // Command
  { 
    id: 'kronos', 
    name: 'KRONOS', 
    title: 'Fleet Commander', 
    icon: '⏳', 
    domain: 'Command', 
    color: '#D4AF37', 
    tier: 'Command',
    description: 'Fleet orchestration, strategy, and coordination. That\'s you!',
    workflow: 'Auto-branch: feature/kronos-{task} → QA → Merge'
  },
  
  // Olympian Council
  { 
    id: 'zeus', 
    name: 'ZEUS', 
    title: 'Coding Orchestrator', 
    icon: '⚡', 
    domain: 'Orchestration', 
    color: '#D4AF37', 
    tier: 'Olympian',
    description: 'Complex builds, multi-file changes, architecture decisions.',
    workflow: 'Branch: feature/zeus-{task} → TALOS QA → Merge'
  },
  { 
    id: 'athena', 
    name: 'ATHENA', 
    title: 'Security & Strategy', 
    icon: '🛡️', 
    domain: 'Security', 
    color: '#A09080', 
    tier: 'Olympian',
    description: 'Security audits, threat analysis, defensive architecture.',
    workflow: 'Branch: feature/athena-{task} → TALOS QA → Merge'
  },
  { 
    id: 'hephaestus', 
    name: 'HEPHAESTUS', 
    title: 'Infrastructure & DevOps', 
    icon: '🔨', 
    domain: 'Infrastructure', 
    color: '#CD5C5C', 
    tier: 'Olympian',
    description: 'CI/CD, servers, deployments, automation.',
    workflow: 'Branch: feature/hephaestus-{task} → TALOS QA → Merge'
  },
  { 
    id: 'hermes', 
    name: 'HERMES', 
    title: 'Research & Intelligence', 
    icon: '📡', 
    domain: 'Research', 
    color: '#87CEEB', 
    tier: 'Olympian',
    description: 'Information gathering, market research, competitive analysis.',
    workflow: 'Branch: feature/hermes-{task} → TALOS QA → Merge'
  },
  { 
    id: 'thoth', 
    name: 'THOTH', 
    title: 'Documentation & Synthesis', 
    icon: '📚', 
    domain: 'Documentation', 
    color: '#DDA0DD', 
    tier: 'Olympian',
    description: 'Knowledge bases, reports, wikis, documentation.',
    workflow: 'Branch: feature/thoth-{task} → TALOS QA → Merge'
  },
  { 
    id: 'aphrodite', 
    name: 'APHRODITE', 
    title: 'Design & UX', 
    icon: '🌸', 
    domain: 'UI/UX', 
    color: '#FFB6C1', 
    tier: 'Olympian',
    description: 'UI/UX design, visual identity, user experience.',
    workflow: 'Branch: feature/aphrodite-{task} → TALOS QA → Merge'
  },
  
  // Specialist Division
  { 
    id: 'talos', 
    name: 'TALOS', 
    title: 'Quality & Certification', 
    icon: '🛡️', 
    domain: 'QA', 
    color: '#B8860B', 
    tier: 'Specialist',
    description: 'Code review, testing, standards enforcement.',
    workflow: 'Branch: qa/talos-{review} → Report → Approval'
  },
  { 
    id: 'argus', 
    name: 'ARGUS', 
    title: 'Monitoring & Observability', 
    icon: '👁️', 
    domain: 'Monitoring', 
    color: '#4169E1', 
    tier: 'Specialist',
    description: 'System monitoring, alerts, logging, health checks.',
    workflow: 'Branch: feature/argus-{task} → TALOS QA → Merge'
  },
  { 
    id: 'daedalus', 
    name: 'DAEDALUS', 
    title: 'Engineering & Architecture', 
    icon: '🔧', 
    domain: 'Architecture', 
    color: '#708090', 
    tier: 'Specialist',
    description: 'Low-level systems, performance, technical architecture.',
    workflow: 'Branch: feature/daedalus-{task} → TALOS QA → Merge'
  },
  { 
    id: 'prometheus', 
    name: 'PROMETHEUS', 
    title: 'Planning & Prediction', 
    icon: '🔥', 
    domain: 'Planning', 
    color: '#FF4500', 
    tier: 'Specialist',
    description: 'Roadmapping, forecasting, risk assessment.',
    workflow: 'Branch: feature/prometheus-{task} → TALOS QA → Merge'
  },
  { 
    id: 'heimdall', 
    name: 'HEIMDALL', 
    title: 'Gateway & Access', 
    icon: '🌈', 
    domain: 'Security', 
    color: '#FFD700', 
    tier: 'Specialist',
    description: 'Authentication, authorization, API gateways.',
    workflow: 'Branch: feature/heimdall-{task} → TALOS QA → Merge'
  },
  { 
    id: 'helios', 
    name: 'HELIOS', 
    title: 'Visibility & Analytics', 
    icon: '☀️', 
    domain: 'Analytics', 
    color: '#FFA500', 
    tier: 'Specialist',
    description: 'Dashboards, metrics, data visualization.',
    workflow: 'Branch: feature/helios-{task} → TALOS QA → Merge'
  },
  { 
    id: 'heracles', 
    name: 'HERACLES', 
    title: 'Heavy Lifting', 
    icon: '💪', 
    domain: 'Processing', 
    color: '#8B4513', 
    tier: 'Specialist',
    description: 'Large-scale migrations, data processing, batch jobs.',
    workflow: 'Branch: feature/heracles-{task} → TALOS QA → Merge'
  },
  { 
    id: 'minerva', 
    name: 'MINERVA', 
    title: 'Strategic Analysis', 
    icon: '🦉', 
    domain: 'Strategy', 
    color: '#4B0082', 
    tier: 'Specialist',
    description: 'Business analysis, market strategy, competitive intelligence.',
    workflow: 'Branch: feature/minerva-{task} → TALOS QA → Merge'
  },
  { 
    id: 'vulcan', 
    name: 'VULCAN', 
    title: 'Refactoring & Modernization', 
    icon: '🔥', 
    domain: 'Refactoring', 
    color: '#DC143C', 
    tier: 'Specialist',
    description: 'Refactoring, legacy modernization, breaking changes.',
    workflow: 'Branch: feature/vulcan-{task} → TALOS QA → Merge'
  },
  { 
    id: 'fortuna', 
    name: 'FORTUNA', 
    title: 'Risk & Probability', 
    icon: '🎲', 
    domain: 'Risk', 
    color: '#32CD32', 
    tier: 'Specialist',
    description: 'A/B testing, probabilistic models, risk analysis.',
    workflow: 'Branch: feature/fortuna-{task} → TALOS QA → Merge'
  },
  { 
    id: 'plutus', 
    name: 'PLUTUS', 
    title: 'Cost & Resources', 
    icon: '💰', 
    domain: 'Cost', 
    color: '#228B22', 
    tier: 'Specialist',
    description: 'Cost optimization, resource management, budgeting.',
    workflow: 'Branch: feature/plutus-{task} → TALOS QA → Merge'
  },
  
  // CLI Harness
  { 
    id: 'odin', 
    name: 'ODIN', 
    title: 'Claude CLI', 
    icon: '👁️', 
    domain: 'Code Review', 
    color: '#4B0082', 
    tier: 'CLI',
    description: 'Careful code review, architecture decisions (Claude).',
    workflow: 'Direct CLI: claude --permission-mode bypassPermissions'
  },
  { 
    id: 'loki', 
    name: 'LOKI', 
    title: 'Codex CLI', 
    icon: '🎭', 
    domain: 'Quick Scripts', 
    color: '#32CD32', 
    tier: 'CLI',
    description: 'Quick scripts, web apps, prototyping (Codex).',
    workflow: 'Direct CLI: codex --yolo'
  },
  { 
    id: 'ra', 
    name: 'RA', 
    title: 'Kimi CLI', 
    icon: '☀️', 
    domain: 'Complex Refactor', 
    color: '#FFD700', 
    tier: 'CLI',
    description: 'Complex refactoring, large codebases (Kimi).',
    workflow: 'Direct CLI: kimi --print --yolo'
  },
  { 
    id: 'thor', 
    name: 'THOR', 
    title: 'Kimi Heavy Tasks', 
    icon: '🔨', 
    domain: 'Heavy Processing', 
    color: '#4169E1', 
    tier: 'CLI',
    description: 'Large-scale processing jobs (Kimi).',
    workflow: 'Direct CLI: kimi --print --yolo'
  },
  
  // Atmosphere
  { 
    id: 'aura', 
    name: 'AURA', 
    title: 'Environment & Context', 
    icon: '💨', 
    domain: 'Environment', 
    color: '#87CEFA', 
    tier: 'Atmosphere',
    description: 'Workspace optimization, ambient monitoring.',
    workflow: 'Branch: feature/aura-{task} → TALOS QA → Merge'
  },
  { 
    id: 'dante', 
    name: 'DANTE', 
    title: 'Navigation & Flow', 
    icon: '🧭', 
    domain: 'Workflow', 
    color: '#D2691E', 
    tier: 'Atmosphere',
    description: 'User journeys, workflow optimization.',
    workflow: 'Branch: feature/dante-{task} → TALOS QA → Merge'
  },
];

// Agent Card Component
interface AgentCardProps {
  agent: typeof divineAgents[0];
  index: number;
  onSelect: (id: string) => void;
}

function AgentCard({ agent, index, onSelect }: AgentCardProps) {
  return (
    <button
      onClick={() => onSelect(agent.id)}
      className="group relative p-3 rounded-lg border border-[rgba(212,175,55,0.2)] bg-gradient-to-br from-[rgba(26,31,46,0.9)] to-[rgba(13,17,23,0.95)] hover:border-[rgba(212,175,55,0.5)] transition-all duration-300 text-left"
      style={{ animationDelay: `${index * 0.05}s` }}
    >
      {/* Hover glow */}
      <div 
        className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{
          background: `radial-gradient(ellipse at center, ${agent.color}15 0%, transparent 70%)`,
        }}
      />
      
      <div className="relative flex items-start gap-2">
        <div 
          className="w-10 h-10 rounded-lg flex items-center justify-center text-xl flex-shrink-0"
          style={{ 
            background: `linear-gradient(135deg, ${agent.color}30 0%, ${agent.color}10 100%)`,
            border: `1px solid ${agent.color}50`,
          }}
        >
          {agent.icon}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-[#E8E4DC] divine-heading tracking-wider text-xs group-hover:text-[#D4AF37] transition-colors">
            {agent.name}
          </h3>
          <p className="text-[9px] text-[#B8941F] uppercase tracking-wider mt-0.5">
            {agent.domain}
          </p>
          <p className="text-[10px] text-[#8B7355] mt-1 line-clamp-2 leading-relaxed">
            {agent.description}
          </p>
          {/* Workflow hint */}
          <p className="text-[8px] text-[#4A4A5A] mt-1.5 italic">
            {agent.workflow}
          </p>
        </div>
      </div>
      
      {/* Corner accent */}
      <div 
        className="absolute top-0 right-0 w-6 h-6 opacity-0 group-hover:opacity-100 transition-opacity"
        style={{
          background: `linear-gradient(135deg, transparent 50%, ${agent.color}40 50%)`,
        }}
      />
    </button>
  );
}

export function OfferingModal({ isOpen, onClose, onSubmit, agents, loading }: OfferingModalProps) {
  const [selectedAgent, setSelectedAgent] = useState<string>('');
  const [prompt, setPrompt] = useState('');
  const [selectedProject, setSelectedProject] = useState<string | null>('/data/repos/pantheon/');
  const [step, setStep] = useState<1 | 2>(1);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setSelectedAgent('');
      setPrompt('');
      setSelectedProject('/data/repos/pantheon/');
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
      onSubmit(selectedAgent, prompt.trim(), selectedProject);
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
                  <span className="block mt-1 text-[#D4AF37]">All tasks follow: Branch → TALOS QA → Merge workflow</span>
                </p>
                
                <div className="max-h-[500px] overflow-y-auto pr-2 space-y-6">
                  {/* Command Tier */}
                  <div>
                    <h4 className="text-xs font-bold text-[#D4AF37] uppercase tracking-wider mb-3 flex items-center gap-2">
                      <span>⚡</span> Command
                    </h4>
                    <div className="grid grid-cols-2 gap-3">
                      {divineAgents.filter(a => a.tier === 'Command').map((agent, index) => (
                        <AgentCard key={agent.id} agent={agent} index={index} onSelect={handleAgentSelect} />
                      ))}
                    </div>
                  </div>
                  
                  {/* Olympian Tier */}
                  <div>
                    <h4 className="text-xs font-bold text-[#D4AF37] uppercase tracking-wider mb-3 flex items-center gap-2">
                      <span>🔱</span> Olympian Council
                    </h4>
                    <div className="grid grid-cols-2 gap-3">
                      {divineAgents.filter(a => a.tier === 'Olympian').map((agent, index) => (
                        <AgentCard key={agent.id} agent={agent} index={index} onSelect={handleAgentSelect} />
                      ))}
                    </div>
                  </div>
                  
                  {/* Specialists */}
                  <div>
                    <h4 className="text-xs font-bold text-[#87CEEB] uppercase tracking-wider mb-3 flex items-center gap-2">
                      <span>⚔️</span> Specialist Division
                    </h4>
                    <div className="grid grid-cols-2 gap-3">
                      {divineAgents.filter(a => a.tier === 'Specialist').slice(0, 6).map((agent, index) => (
                        <AgentCard key={agent.id} agent={agent} index={index} onSelect={handleAgentSelect} />
                      ))}
                    </div>
                    <div className="grid grid-cols-2 gap-3 mt-3">
                      {divineAgents.filter(a => a.tier === 'Specialist').slice(6).map((agent, index) => (
                        <AgentCard key={agent.id} agent={agent} index={index + 6} onSelect={handleAgentSelect} />
                      ))}
                    </div>
                  </div>
                  
                  {/* CLI Harness */}
                  <div>
                    <h4 className="text-xs font-bold text-[#98FB98] uppercase tracking-wider mb-3 flex items-center gap-2">
                      <span>🖥️</span> CLI Harness (Direct Execution)
                    </h4>
                    <div className="grid grid-cols-2 gap-3">
                      {divineAgents.filter(a => a.tier === 'CLI').map((agent, index) => (
                        <AgentCard key={agent.id} agent={agent} index={index} onSelect={handleAgentSelect} />
                      ))}
                    </div>
                  </div>
                  
                  {/* Atmosphere */}
                  <div>
                    <h4 className="text-xs font-bold text-[#DDA0DD] uppercase tracking-wider mb-3 flex items-center gap-2">
                      <span>🌬️</span> Atmosphere Division
                    </h4>
                    <div className="grid grid-cols-2 gap-3">
                      {divineAgents.filter(a => a.tier === 'Atmosphere').map((agent, index) => (
                        <AgentCard key={agent.id} agent={agent} index={index} onSelect={handleAgentSelect} />
                      ))}
                    </div>
                  </div>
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
                  <div className="flex-1">
                    <h3 className="font-bold text-[#E8E4DC] divine-heading tracking-wider text-lg">
                      {selectedAgentData.name}
                    </h3>
                    <p className="text-sm text-[#B8941F]">{selectedAgentData.title}</p>
                    <p className="text-xs text-[#8B7355] mt-1">{selectedAgentData.description}</p>
                    {/* Workflow info */}
                    <div className="mt-2 px-2 py-1 rounded bg-[rgba(212,175,55,0.1)] border border-[rgba(212,175,55,0.2)]">
                      <p className="text-[10px] text-[#D4AF37]">
                        <span className="font-bold">Workflow:</span> {selectedAgentData.workflow}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleBack}
                    className="ml-auto px-3 py-1.5 text-xs text-[#8B7355] hover:text-[#D4AF37] border border-[rgba(139,115,85,0.3)] hover:border-[rgba(212,175,55,0.5)] rounded transition-all"
                  >
                    Change Deity
                  </button>
                </div>

                {/* Project Selector - Required */}
                <div className="space-y-2">
                  <label className="block text-sm text-[#B8941F] divine-heading tracking-wider">
                    Project Context <span className="text-red-400">*</span>
                  </label>
                  <select
                    value={selectedProject || ''}
                    onChange={(e) => setSelectedProject(e.target.value || null)}
                    className="w-full p-3 rounded-lg bg-[rgba(13,17,23,0.8)] border border-[rgba(212,175,55,0.2)] text-[#E8E4DC] focus:border-[rgba(212,175,55,0.5)] focus:outline-none transition-all"
                    required
                  >
                    <option value="" disabled>Select a project...</option>
                    {availableProjects.map((proj) => (
                      <option key={proj.path} value={proj.path}>
                        {proj.label}
                      </option>
                    ))}
                  </select>
                  <p className="text-[10px] text-amber-400/80">
                    ⚠️ Required: All tasks must target a specific project under /data/repos/
                  </p>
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
                    disabled={!prompt.trim() || !selectedProject || loading}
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

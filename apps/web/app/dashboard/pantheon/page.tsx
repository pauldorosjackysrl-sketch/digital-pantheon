'use client';

import { useOpenClawRealtime } from '@/hooks/useOpenClaw';

export default function PantheonPage() {
  const { agents, loading, error, lastUpdate, wsConnected, refresh } = useOpenClawRealtime(15000);

  const getStatusEffect = (status: string) => {
    switch (status) {
      case 'working': return 'bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.6)]';
      case 'standby': return 'bg-amber-400 shadow-[0_0_15px_rgba(251,191,36,0.6)]';
      case 'offline': return 'bg-stone-500 shadow-none';
      case 'error': return 'bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.6)] animate-pulse';
      default: return 'bg-stone-500';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'working': return 'Channeling Divine Power';
      case 'standby': return 'Awaiting Invocation';
      case 'offline': return 'In Slumber';
      case 'error': return 'Wrath of the Titans';
      default: return 'Unknown';
    }
  };

  const getDivineBorder = (status: string) => {
    switch (status) {
      case 'working': return 'border-emerald-500/50 shadow-[0_0_30px_rgba(16,185,129,0.2)]';
      case 'standby': return 'border-amber-400/50 shadow-[0_0_30px_rgba(251,191,36,0.2)]';
      case 'error': return 'border-red-500/50 shadow-[0_0_30px_rgba(239,68,68,0.3)]';
      default: return 'border-[rgba(212,175,55,0.2)]';
    }
  };

  const workingCount = agents.filter(a => a.status === 'working').length;
  const standbyCount = agents.filter(a => a.status === 'standby').length;

  if (loading && agents.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          {/* Divine loading spinner */}
          <div className="relative w-20 h-20 mx-auto mb-6">
            <div className="absolute inset-0 rounded-full border-2 border-[rgba(212,175,55,0.2)]" />
            <div className="absolute inset-0 rounded-full border-t-2 border-[#D4AF37] animate-spin" />
            <div className="absolute inset-2 rounded-full border-2 border-[rgba(212,175,55,0.3)] animate-spin" style={{ animationDirection: 'reverse', animationDuration: '2s' }} />
            <div className="absolute inset-0 flex items-center justify-center text-2xl">⚡</div>
          </div>
          <p className="text-[#B8941F] divine-heading text-sm tracking-widest">Connecting to Mount Olympus...</p>
        </div>
      </div>
    );
  }

  if (error && agents.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center max-w-md">
          {/* Error temple icon */}
          <div className="text-6xl mb-4">🏛️💥</div>
          <h2 className="text-2xl font-bold text-[#D4AF37] divine-heading mb-2 tracking-wider">The Oracle is Silent</h2>
          <p className="text-[#A09080] mb-6">{error}</p>
          <button 
            onClick={refresh}
            className="px-8 py-3 bg-gradient-to-r from-[#B8941F] via-[#D4AF37] to-[#B8941F] text-[#0D1117] font-bold rounded-lg hover:shadow-[0_0_30px_rgba(212,175,55,0.5)] transition-all duration-300 divine-heading tracking-wider"
          >
            🔥 Invoke the Gods 🔥
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header - Temple Pediment Style */}
      <div className="relative mb-10 pediment-enhanced">
        <div className="flex items-center justify-between pt-8">
          <div className="text-center flex-1">
            <h1 className="text-5xl font-bold text-gold-gradient divine-heading tracking-[0.25em] mb-3">
              ⚡ THE PANTHEON ⚡
            </h1>
            <p className="text-[#A09080] text-sm tracking-widest">
              {wsConnected ? '🌟 Connected to Divine Realm' : '⏳ Awaiting Divine Presence'} 
              <span className="mx-2">•</span>
              {lastUpdate ? ` Last Oracle: ${lastUpdate.toLocaleTimeString()}` : ' Seeking the Gods...'}
            </p>
          </div>
        </div>
        
        {/* Status Bar */}
        <div className="flex items-center justify-center gap-8 mt-6">
          <div className="status-badge flex items-center gap-3 px-4 py-2 rounded-full bg-[rgba(16,185,129,0.1)] border border-emerald-500/30">
            <div className="w-3 h-3 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)] animate-pulse" />
            <span className="text-emerald-400 text-sm tracking-wide">Active Deities: {workingCount}</span>
          </div>
          <div className="status-badge flex items-center gap-3 px-4 py-2 rounded-full bg-[rgba(251,191,36,0.1)] border border-amber-400/30">
            <div className="w-3 h-3 rounded-full bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.8)]" />
            <span className="text-amber-400 text-sm tracking-wide">In Observance: {standbyCount}</span>
          </div>
          <button 
            onClick={refresh}
            disabled={loading}
            className="p-3 rounded-full bg-[rgba(212,175,55,0.1)] border border-[rgba(212,175,55,0.3)] text-[#D4AF37] hover:bg-[rgba(212,175,55,0.2)] hover:shadow-[0_0_20px_rgba(212,175,55,0.3)] transition-all disabled:opacity-50"
            title="Refresh Divine Connection"
          >
            {loading ? '⏳' : '🔄'}
          </button>
        </div>
      </div>

      {/* Agent Grid - Divine Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {agents.map((agent, index) => (
          <div
            key={agent.id}
            className={`
              card-entrance card-depth
              relative rounded-lg p-6 
              bg-gradient-to-br from-[rgba(26,31,46,0.9)] to-[rgba(13,17,23,0.95)]
              border transition-all duration-500 group
              hover:scale-[1.02] divine-aura
              ${getDivineBorder(agent.status)}
            `}
            style={{
              animationDelay: `${index * 0.1}s`,
            }}
          >
            {/* Corner decorations */}
            <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-[rgba(212,175,55,0.3)] rounded-tl-lg group-hover:border-[#D4AF37] transition-colors" />
            <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-[rgba(212,175,55,0.3)] rounded-tr-lg group-hover:border-[#D4AF37] transition-colors" />
            <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-[rgba(212,175,55,0.3)] rounded-bl-lg group-hover:border-[#D4AF37] transition-colors" />
            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-[rgba(212,175,55,0.3)] rounded-br-lg group-hover:border-[#D4AF37] transition-colors" />
            
            {/* Divine glow on hover */}
            <div className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
              style={{
                background: 'radial-gradient(ellipse at center, rgba(212,175,55,0.1) 0%, transparent 70%)',
              }}
            />

            {/* Card Header */}
            <div className="flex items-start justify-between mb-6 relative">
              <div className="flex items-center gap-4">
                {/* Divine Avatar */}
                <div className="relative">
                  <div className={`text-6xl relative z-10 transition-transform duration-300 ${agent.status === 'working' ? 'avatar-working' : 'group-hover:scale-110'}`}>
                    {agent.emoji}
                  </div>
                  {/* Glow behind avatar */}
                  <div className="absolute inset-0 blur-xl bg-[rgba(212,175,55,0.3)] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-[#F5F1E8] divine-heading tracking-wider group-hover:text-[#D4AF37] transition-colors">
                    {agent.name}
                  </h2>
                  <p className="text-[#A09080] text-sm italic">{agent.role}</p>
                </div>
              </div>
              
              {/* Status Badge */}
              <div className="flex flex-col items-end gap-2">
                {agent.enabled && (
                  <span className="text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-full uppercase tracking-wider">
                    Blessed
                  </span>
                )}
                <div className="flex items-center gap-2">
                  <div className={`w-4 h-4 rounded-full ${getStatusEffect(agent.status)}`} />
                </div>
              </div>
            </div>

            {/* Divine Status */}
            <div className="mb-4">
              <p className="text-xs text-[#A09080] uppercase tracking-[0.2em] mb-1">Current Invocation</p>
              <p className="text-[#E8E4DC] font-medium">{agent.currentTask || 'Meditating on Mount Olympus'}</p>
            </div>

            {/* Heartbeat */}
            {agent.heartbeatInterval && (
              <div className="mb-4">
                <p className="text-xs text-[#A09080] uppercase tracking-[0.2em] mb-1">Divine Pulse</p>
                <p className="text-sm text-[#B8941F]">{agent.heartbeatInterval}</p>
              </div>
            )}

            {/* Power Level (Load) */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-[#A09080] uppercase tracking-[0.2em]">Divine Power</span>
                <span className="text-sm text-[#D4AF37] font-bold">{agent.load || 0}%</span>
              </div>
              <div className="w-full h-3 bg-[rgba(0,0,0,0.4)] rounded-full overflow-hidden border border-[rgba(212,175,55,0.2)]">
                <div
                  className="load-bar-animated h-full rounded-full transition-all duration-700"
                  style={{ 
                    width: `${agent.load || 0}%`,
                    background: 'linear-gradient(90deg, #B8941F 0%, #D4AF37 50%, #F4E4A6 100%)',
                  }}
                />
              </div>
            </div>
            
            {/* Footer decoration */}
            <div className="mt-6 pt-4 border-t border-[rgba(212,175,55,0.1)] flex justify-center">
              <span className="text-[10px] text-[#A09080] uppercase tracking-[0.3em]">
                {getStatusLabel(agent.status)}
              </span>
            </div>
          </div>
        ))}
      </div>

      {agents.length === 0 && !loading && (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">🏛️</div>
          <p className="text-[#A09080] text-lg">The Pantheon stands empty. No deities have manifested.</p>
          <p className="text-[#B8941F] text-sm mt-2">Check your connection to the OpenClaw Gateway.</p>
        </div>
      )}
    </div>
  );
}
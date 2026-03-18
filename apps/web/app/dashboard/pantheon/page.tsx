export default function PantheonPage() {
  const agents = [
    { name: 'Zeus', emoji: '⚡', role: 'Orchestrator', status: 'working', task: 'Coordinating Digital Pantheon build', load: 85 },
    { name: 'Athena', emoji: '🛡️', role: 'Security', status: 'standby', task: 'Database schema complete', load: 45 },
    { name: 'Hephaestus', emoji: '🔨', role: 'Infrastructure', status: 'working', task: 'Setting up Supabase', load: 70 },
    { name: 'Aphrodite', emoji: '🎨', role: 'Design', status: 'working', task: 'Creating UI components', load: 60 },
    { name: 'Hermes', emoji: '📡', role: 'Integration', status: 'standby', task: 'Waiting for API', load: 20 },
    { name: 'Thoth', emoji: '📚', role: 'Documentation', status: 'standby', task: 'Writing docs', load: 30 },
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'working': return 'bg-green-500'
      case 'standby': return 'bg-yellow-500'
      case 'offline': return 'bg-gray-500'
      case 'error': return 'bg-red-500'
      default: return 'bg-gray-500'
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-[#D4AF37]">⚡ The Pantheon</h1>
        <div className="flex gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span className="text-gray-400">Working</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <span className="text-gray-400">Standby</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {agents.map((agent) => (
          <div
            key={agent.name}
            className="bg-gray-800 rounded-lg p-6 border border-gray-700 hover:border-[#D4AF37] transition-colors"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-4">
                <div className="text-5xl">{agent.emoji}</div>
                <div>
                  <h2 className="text-xl font-bold text-white">{agent.name}</h2>
                  <p className="text-gray-400">{agent.role}</p>
                </div>
              </div>
              <div className={`w-4 h-4 rounded-full ${getStatusColor(agent.status)}`} />
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-500 mb-1">Current Task</p>
                <p className="text-white">{agent.task}</p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-gray-500">Load</span>
                  <span className="text-sm text-white">{agent.load}%</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-[#D4AF37] h-2 rounded-full transition-all"
                    style={{ width: `${agent.load}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

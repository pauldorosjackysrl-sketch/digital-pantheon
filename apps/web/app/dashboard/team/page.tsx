export default function TeamPage() {
  const teamHierarchy = [
    {
      name: 'Paul Doros',
      role: 'Owner',
      emoji: '👑',
      level: 0,
    },
    {
      name: 'Kronos',
      role: 'Fleet Commander',
      emoji: '⏳',
      level: 1,
    },
    {
      name: 'Zeus',
      role: 'Orchestrator',
      emoji: '⚡',
      level: 2,
      subordinates: ['Athena', 'Hephaestus', 'Aphrodite', 'Hermes', 'Thoth'],
    },
    {
      name: 'Core Team',
      role: 'Specialists',
      emoji: '🏛️',
      level: 2,
      members: [
        { name: 'Athena', role: 'Strategy', emoji: '🛡️' },
        { name: 'Hephaestus', role: 'Infrastructure', emoji: '🔨' },
        { name: 'Aphrodite', role: 'Design', emoji: '🎨' },
        { name: 'Hermes', role: 'Integration', emoji: '📡' },
        { name: 'Thoth', role: 'Documentation', emoji: '📚' },
      ],
    },
  ]

  const agents = [
    { name: 'Zeus', role: 'Orchestrator', emoji: '⚡', active: true },
    { name: 'Athena', role: 'Security/DB', emoji: '🛡️', active: true },
    { name: 'Hephaestus', role: 'Infrastructure', emoji: '🔨', active: true },
    { name: 'Aphrodite', role: 'Design', emoji: '🎨', active: true },
    { name: 'Hermes', role: 'Integration', emoji: '📡', active: true },
    { name: 'Thoth', role: 'Documentation', emoji: '📚', active: true },
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-[#D4AF37]">👥 Team Structure</h1>
      </div>

      <div className="grid grid-cols-2 gap-8">
        {/* Hierarchy */}
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h2 className="text-xl font-semibold text-white mb-6">Hierarchy</h2>
          
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <span className="text-3xl">👑</span>
              <div>
                <p className="font-semibold text-white">Paul Doros</p>
                <p className="text-sm text-gray-400">Owner</p>
              </div>
            </div>
            
            <div className="ml-8 flex items-center gap-4">
              <span className="text-3xl">⏳</span>
              <div>
                <p className="font-semibold text-white">Kronos</p>
                <p className="text-sm text-gray-400">Fleet Commander</p>
              </div>
            </div>
            
            <div className="ml-16 flex items-center gap-4">
              <span className="text-3xl">⚡</span>
              <div>
                <p className="font-semibold text-white">Zeus</p>
                <p className="text-sm text-gray-400">Orchestrator</p>
              </div>
            </div>
          </div>
        </div>

        {/* Active Agents */}
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h2 className="text-xl font-semibold text-white mb-6">Active Agents</h2>
          
          <div className="grid grid-cols-2 gap-4">
            {agents.map((agent) => (
              <div
                key={agent.name}
                className="bg-gray-700 rounded-lg p-4 flex items-center gap-3"
              >
                <span className="text-2xl">{agent.emoji}</span>
                <div>
                  <p className="font-medium text-white">{agent.name}</p>
                  <p className="text-xs text-gray-400">{agent.role}</p>
                </div>
                {agent.active && (
                  <div className="ml-auto w-2 h-2 rounded-full bg-green-500"></div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

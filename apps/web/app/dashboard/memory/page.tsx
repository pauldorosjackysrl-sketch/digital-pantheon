export default function MemoryPage() {
  const memories = [
    { id: 1, title: 'Digital Pantheon Architecture', agent: 'Kronos', date: '2026-03-18', tags: ['architecture', 'design'] },
    { id: 2, title: 'Fleet Command Protocol', agent: 'Kronos', date: '2026-03-18', tags: ['protocol', 'critical'] },
    { id: 3, title: 'Security Audit Complete', agent: 'Athena', date: '2026-03-18', tags: ['security', 'audit'] },
    { id: 4, title: 'Supermemory Integration', agent: 'Hermes', date: '2026-03-18', tags: ['memory', 'integration'] },
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-[#D4AF37]">🧠 Memory Vault</h1>
        <div className="flex gap-4">
          <input
            type="text"
            placeholder="Search memories..."
            className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white w-64"
          />
        </div>
      </div>

      <div className="grid gap-4">
        {memories.map((memory) => (
          <div
            key={memory.id}
            className="bg-gray-800 rounded-lg p-6 border border-gray-700 hover:border-[#D4AF37] transition-colors"
          >
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-xl font-semibold text-white mb-2">{memory.title}</h2>
                <div className="flex items-center gap-4 text-sm text-gray-400">
                  <span>@{memory.agent}</span>
                  <span>•</span>
                  <span>{memory.date}</span>
                </div>
              </div>
              <div className="flex gap-2">
                {memory.tags.map((tag) => (
                  <span
                    key={tag}
                    className="bg-gray-700 text-gray-300 px-2 py-1 rounded text-xs"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

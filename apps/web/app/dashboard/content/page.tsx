export default function ContentPage() {
  const stages = [
    { id: 'ideas', title: 'Ideas', description: 'Brainstorm concepts', icon: '💡' },
    { id: 'script', title: 'Script', description: 'Full copy and scripts', icon: '📝' },
    { id: 'visuals', title: 'Visuals', description: 'Images and designs', icon: '🎨' },
    { id: 'review', title: 'Review', description: 'Approval workflow', icon: '👀' },
    { id: 'publish', title: 'Publish', description: 'Final output', icon: '🚀' },
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-[#D4AF37]">📝 Content Pipeline</h1>
        <button className="bg-[#D4AF37] text-gray-900 px-4 py-2 rounded-lg font-medium hover:bg-yellow-400 transition-colors">
          + New Project
        </button>
      </div>

      <div className="grid grid-cols-5 gap-4">
        {stages.map((stage) => (
          <div
            key={stage.id}
            className="bg-gray-800 rounded-lg p-6 border border-gray-700 hover:border-[#D4AF37] transition-colors"
          >
            <div className="text-4xl mb-4">{stage.icon}</div>
            <h2 className="text-xl font-semibold text-white mb-2">{stage.title}</h2>
            <p className="text-gray-400 text-sm">{stage.description}</p>
            
            <div className="mt-4 pt-4 border-t border-gray-700">
              <span className="text-xs text-gray-500">0 items</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

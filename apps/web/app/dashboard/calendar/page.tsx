export default function CalendarPage() {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  
  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-[#D4AF37]">📅 Calendar</h1>
        <div className="flex gap-2">
          <button className="bg-gray-800 text-white px-4 py-2 rounded-lg">←</button>
          <span className="bg-gray-800 text-white px-4 py-2 rounded-lg">March 2026</span>
          <button className="bg-gray-800 text-white px-4 py-2 rounded-lg">→</button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2">
        {days.map((day) => (
          <div key={day} className="text-center text-gray-400 font-medium py-2">
            {day}
          </div>
        ))}
        
        {Array.from({ length: 31 }, (_, i) => (
          <div
            key={i}
            className={`bg-gray-800 rounded-lg p-4 min-h-[100px] border border-gray-700 ${
              i === 17 ? 'border-[#D4AF37]' : ''
            }`}
          >
            <span className={`text-sm ${i === 17 ? 'text-[#D4AF37] font-bold' : 'text-gray-400'}`}>
              {i + 1}
            </span>
            {i === 17 && (
              <div className="mt-2 text-xs bg-[#D4AF37] text-gray-900 px-2 py-1 rounded">
                Pantheon Launch
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

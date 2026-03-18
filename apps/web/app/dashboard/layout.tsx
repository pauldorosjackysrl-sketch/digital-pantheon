import Link from 'next/link'

const navItems = [
  { href: '/dashboard/tasks', label: 'Tasks', icon: '📋' },
  { href: '/dashboard/content', label: 'Content', icon: '📝' },
  { href: '/dashboard/memory', label: 'Memory', icon: '🧠' },
  { href: '/dashboard/calendar', label: 'Calendar', icon: '📅' },
  { href: '/dashboard/pantheon', label: 'Pantheon', icon: '⚡' },
  { href: '/dashboard/team', label: 'Team', icon: '👥' },
]

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex h-screen bg-gray-900 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-800 border-r border-gray-700 flex-shrink-0 flex flex-col">
        <div className="p-6">
          <Link href="/" className="flex items-center gap-2 text-[#D4AF37] font-bold text-xl">
            <span>⚡</span>
            <span>Pantheon</span>
          </Link>
        </div>
        
        <nav className="flex-1 px-4 pb-6 overflow-y-auto">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-4 py-3 text-gray-300 hover:bg-gray-700 hover:text-white rounded-lg transition-colors mb-1"
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
      </aside>
      
      {/* Main content */}
      <main className="flex-1 p-8 overflow-hidden">
        {children}
      </main>
    </div>
  )
}

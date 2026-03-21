import Link from 'next/link'
import SidebarNav from './components/SidebarNav'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex h-screen marble-dark overflow-hidden">
      {/* Greek Column Sidebar */}
      <aside className="w-72 flex-shrink-0 flex flex-col relative">
        {/* Column Capital - Top */}
        <div className="h-4 column-capital flex-shrink-0" />
        
        {/* Fluted Column Body */}
        <div className="flex-1 column-texture relative overflow-hidden">
          {/* Fluting shadows */}
          <div className="absolute inset-0 pointer-events-none">
            {[...Array(9)].map((_, i) => (
              <div
                key={i}
                className="absolute top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-[rgba(180,175,165,0.3)] to-transparent"
                style={{ left: `${10 + i * 10}%` }}
              />
            ))}
          </div>
          
          {/* Shimmer overlay */}
          <div className="absolute inset-0 column-shimmer pointer-events-none" />
          
          {/* Sidebar Content */}
          <div className="relative z-10 flex flex-col h-full">
            {/* Logo Section */}
            <div className="p-6 border-b border-[rgba(139,115,85,0.3)]">
              <Link href="/" className="flex flex-col items-center gap-2 group">
                {/* Laurel wreath decoration */}
                <div className="text-4xl mb-1 divine-float">⚡</div>
                <span className="text-[#B8941F] font-bold text-xl tracking-widest divine-heading text-center group-hover:text-[#D4AF37] transition-colors">
                  MOUNT<br/>OLYMPUS
                </span>
                <span className="text-[8px] text-[#A09080] uppercase tracking-[0.3em]">Digital Pantheon</span>
              </Link>
            </div>
            
            {/* Navigation - Client Component */}
            <SidebarNav />
            
            {/* Footer - Temple Base */}
            <div className="p-4 border-t border-[rgba(139,115,85,0.3)]">
              <div className="text-center">
                <div className="text-[#A09080] text-[10px] uppercase tracking-[0.2em]">
                  🌿 Blessed by the Gods 🌿
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Column Base - Bottom */}
        <div className="h-6 bg-gradient-to-t from-[#A09080] via-[#B8941F] to-[#D4AF37] relative">
          <div className="absolute inset-x-4 top-1 h-1 bg-[rgba(0,0,0,0.2)] rounded-full" />
        </div>
      </aside>
      
      {/* Main content - Temple Interior */}
      <main className="flex-1 overflow-hidden relative">
        {/* Ambient divine glow */}
        <div className="absolute top-0 left-0 right-0 h-96 pointer-events-none">
          <div className="absolute top-[-200px] left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-[radial-gradient(ellipse,rgba(212,175,55,0.15)_0%,transparent_70%)]" />
        </div>
        
        {/* Content */}
        <div className="h-full p-8 overflow-auto relative z-10">
          {children}
        </div>
        
        {/* Decorative corner elements */}
        <div className="absolute top-4 right-4 w-16 h-16 border-t-2 border-r-2 border-[rgba(212,175,55,0.2)] pointer-events-none" />
        <div className="absolute bottom-4 left-4 w-16 h-16 border-b-2 border-l-2 border-[rgba(212,175,55,0.2)] pointer-events-none" />
      </main>
    </div>
  )
}

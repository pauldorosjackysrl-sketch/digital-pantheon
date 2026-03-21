'use client';

import Link from 'next/link';

const navItems = [
  { href: '/dashboard/commander', label: 'Commander\'s Chamber', icon: '⏳', divine: 'Kronos' },
  { href: '/dashboard/tasks', label: 'Scrolls of Labor', icon: '📜', divine: 'Hephaestus' },
  { href: '/dashboard/factory', label: 'Hephaestus\' Forge', icon: '🏭', divine: 'Hephaestus' },
  { href: '/dashboard/content', label: 'Oracle\'s Archives', icon: '🏛️', divine: 'Clio' },
  { href: '/dashboard/memory', label: 'Mnemosyne\'s Vault', icon: '💭', divine: 'Mnemosyne' },
  { href: '/dashboard/projects', label: 'Project Vault', icon: '📁', divine: 'Mnemosyne' },
  { href: '/dashboard/calendar', label: 'Celestial Cycle', icon: '☀️', divine: 'Helios' },
  { href: '/dashboard/pantheon', label: 'The Pantheon', icon: '⚡', divine: 'Zeus' },
  { href: '/dashboard/team', label: 'Divine Assembly', icon: '👑', divine: 'Athena' },
];

export default function SidebarNav() {
  return (
    <nav className="flex-1 px-4 py-6 overflow-y-auto">
      {navItems.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="nav-item flex items-center gap-3 px-4 py-3 mb-2 rounded-lg transition-all duration-300 group relative overflow-hidden"
        >
          {/* Hover glow effect */}
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-r from-transparent via-[rgba(212,175,55,0.1)] to-transparent" />
          
          <span className="text-2xl relative z-10 group-hover:scale-110 transition-transform">{item.icon}</span>
          <div className="flex flex-col relative z-10">
            <span className="text-[#E8E4DC] font-medium group-hover:text-[#D4AF37] transition-colors text-sm tracking-wide">
              {item.label}
            </span>
            <span className="text-[10px] text-[#A09080] group-hover:text-[#B8941F] transition-colors uppercase tracking-wider">
              Realm of {item.divine}
            </span>
          </div>
        </Link>
      ))}
    </nav>
  );
}

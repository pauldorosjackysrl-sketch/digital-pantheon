'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/dashboard/commander', label: 'Commander\'s Chamber', icon: '⏳', divine: 'Kronos' },
  { href: '/dashboard/tasks', label: 'Scrolls of Labor', icon: '📜', divine: 'Hephaestus' },
  { href: '/dashboard/factory', label: 'Hephaestus\' Forge', icon: '🏭', divine: 'Hephaestus' },
  { href: '/dashboard/content', label: 'Oracle\'s Archives', icon: '📚', divine: 'Clio' },
  { href: '/dashboard/memory', label: 'Mnemosyne\'s Vault', icon: '💭', divine: 'Mnemosyne' },
  { href: '/dashboard/projects', label: 'Project Vault', icon: '📁', divine: 'Mnemosyne' },
  { href: '/dashboard/calendar', label: 'Celestial Cycle', icon: '☀️', divine: 'Helios' },
  { href: '/dashboard/pantheon', label: 'The Pantheon', icon: '🏛️', divine: 'Zeus', featured: true },
  { href: '/dashboard/team', label: 'Divine Assembly', icon: '👑', divine: 'Athena' },
];

export default function SidebarNav() {
  const pathname = usePathname();

  return (
    <nav className="flex-1 px-4 py-6 overflow-y-auto">
      {navItems.map((item) => {
        const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
        const isFeatured = item.featured;

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`
              nav-item flex items-center gap-3 px-4 py-3 mb-2 rounded-lg transition-all duration-300 group relative overflow-hidden
              ${isActive ? 'active-nav-item' : ''}
              ${isFeatured ? 'featured-nav-item' : ''}
            `}
          >
            {/* Active state background glow */}
            <div className={`
              absolute inset-0 transition-opacity duration-300
              ${isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}
              bg-gradient-to-r from-transparent via-[rgba(212,175,55,0.15)] to-transparent
            `} />

            {/* Featured item special glow */}
            {isFeatured && (
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                <div className="absolute inset-0 bg-gradient-to-r from-[rgba(212,175,55,0.1)] via-[rgba(212,175,55,0.2)] to-[rgba(212,175,55,0.1)]" />
              </div>
            )}

            {/* Active indicator bar */}
            <div className={`
              absolute left-0 top-1/2 -translate-y-1/2 w-1 rounded-r-full transition-all duration-300
              ${isActive ? 'h-8 bg-[#D4AF37] shadow-[0_0_10px_rgba(212,175,55,0.8)]' : 'h-0 bg-transparent'}
            `} />

            <span className={`
              text-2xl relative z-10 transition-all duration-300
              ${isActive ? 'scale-110' : 'group-hover:scale-110'}
              ${isActive && isFeatured ? 'drop-shadow-[0_0_8px_rgba(212,175,55,0.8)]' : ''}
            `}>
              {item.icon}
            </span>

            <div className="flex flex-col relative z-10">
              <span className={`
                font-medium transition-colors text-sm tracking-wide
                ${isActive ? 'text-[#D4AF37]' : 'text-[#E8E4DC] group-hover:text-[#D4AF37]'}
                ${isActive && isFeatured ? 'drop-shadow-[0_0_4px_rgba(212,175,55,0.5)]' : ''}
              `}>
                {item.label}
              </span>
              <span className={`
                text-[10px] uppercase tracking-wider transition-colors
                ${isActive ? 'text-[#B8941F]' : 'text-[#A09080] group-hover:text-[#B8941F]'}
              `}>
                Realm of {item.divine}
              </span>
            </div>

            {/* Featured badge */}
            {isFeatured && (
              <div className="ml-auto relative z-10">
                <span className="text-[10px] text-[#D4AF37] opacity-60 group-hover:opacity-100 transition-opacity">
                  ✦
                </span>
              </div>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

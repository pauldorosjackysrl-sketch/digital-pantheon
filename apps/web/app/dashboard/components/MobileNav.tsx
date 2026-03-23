'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';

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

export default function MobileNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button 
          className="md:hidden fixed top-4 left-4 z-50 w-10 h-10 flex items-center justify-center rounded-lg bg-[rgba(26,31,46,0.9)] border border-[rgba(212,175,55,0.3)] text-[#D4AF37] shadow-[0_0_15px_rgba(212,175,55,0.2)]"
          aria-label="Open navigation"
        >
          <span className="text-xl">☰</span>
        </button>
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-[300px] p-0 bg-transparent border-none overflow-hidden">
        <div className="bg-[#1a1f2e] border border-[rgba(212,175,55,0.3)] rounded-xl overflow-hidden shadow-[0_0_40px_rgba(0,0,0,0.5)]">
          {/* Header */}
          <div className="p-4 border-b border-[rgba(212,175,55,0.2)] bg-gradient-to-b from-[rgba(212,175,55,0.1)] to-transparent">
            <div className="flex flex-col items-center gap-2">
              <span className="text-3xl">⚡</span>
              <span className="text-[#D4AF37] font-bold text-lg tracking-widest divine-heading text-center">
                MOUNT OLYMPUS
              </span>
              <span className="text-[10px] text-[#A09080] uppercase tracking-[0.3em]">
                Digital Pantheon
              </span>
            </div>
          </div>
          
          {/* Navigation Items */}
          <nav className="p-4 max-h-[60vh] overflow-y-auto">
            {navItems.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
              const isFeatured = item.featured;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`
                    flex items-center gap-3 px-4 py-3 mb-2 rounded-lg transition-all duration-300
                    ${isActive 
                      ? 'bg-[rgba(212,175,55,0.15)] border-l-2 border-[#D4AF37]' 
                      : 'bg-[rgba(26,31,46,0.6)] border-l-2 border-transparent hover:bg-[rgba(26,31,46,0.9)] hover:border-[rgba(212,175,55,0.4)]'
                    }
                    ${isFeatured ? 'ring-1 ring-[rgba(212,175,55,0.2)]' : ''}
                  `}
                >
                  <span className={`
                    text-xl transition-all duration-300
                    ${isActive ? 'scale-110 drop-shadow-[0_0_8px_rgba(212,175,55,0.8)]' : ''}
                  `}>
                    {item.icon}
                  </span>
                  <div className="flex flex-col">
                    <span className={`
                      font-medium text-sm tracking-wide
                      ${isActive ? 'text-[#D4AF37]' : 'text-[#E8E4DC]'}
                      ${isActive && isFeatured ? 'drop-shadow-[0_0_4px_rgba(212,175,55,0.5)]' : ''}
                    `}>
                      {item.label}
                    </span>
                    <span className={`
                      text-[10px] uppercase tracking-wider
                      ${isActive ? 'text-[#B8941F]' : 'text-[#A09080]'}
                    `}>
                      Realm of {item.divine}
                    </span>
                  </div>
                  {isFeatured && (
                    <span className="ml-auto text-[10px] text-[#D4AF37]">✦</span>
                  )}
                </Link>
              );
            })}
          </nav>
          
          {/* Footer */}
          <div className="p-3 border-t border-[rgba(212,175,55,0.1)] bg-gradient-to-t from-[rgba(212,175,55,0.05)] to-transparent">
            <div className="text-center text-[#A09080] text-[10px] uppercase tracking-[0.2em]">
              🌿 Blessed by the Gods 🌿
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

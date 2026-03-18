'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, 
  CheckSquare, 
  FileText, 
  Brain, 
  Calendar, 
  Users,
  Zap
} from 'lucide-react';
import { TabId } from '../../types/index';
import { cn } from '@lib/utils';

interface MobileLayoutShellProps {
  children: React.ReactNode;
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  agentStatus?: 'active' | 'idle' | 'busy';
}

const TABS: { id: TabId; label: string; icon: React.ElementType }[] = [
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'content', label: 'Content', icon: FileText },
  { id: 'memory', label: 'Memory', icon: Brain },
  { id: 'calendar', label: 'Calendar', icon: Calendar },
  { id: 'pantheon', label: 'Pantheon', icon: LayoutDashboard },
];

export function MobileLayoutShell({ 
  children, 
  activeTab, 
  onTabChange,
  agentStatus = 'active'
}: MobileLayoutShellProps) {
  const [isTeamDrawerOpen, setIsTeamDrawerOpen] = useState(false);

  return (
    <div className="flex flex-col h-screen bg-gray-50 safe-area-inset-bottom">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <AgentStatusIndicator status={agentStatus} />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">Pantheon</h1>
              <p className="text-xs text-gray-500">
                {agentStatus === 'active' ? 'Fleet Active' : 
                 agentStatus === 'busy' ? 'Processing...' : 'Idle'}
              </p>
            </div>
          </div>
          
          <button
            onClick={() => setIsTeamDrawerOpen(true)}
            className="p-2 rounded-full bg-gray-100 active:bg-gray-200 transition-colors"
            aria-label="Open team view"
          >
            <Users className="w-5 h-5 text-gray-700" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto scrollbar-hide">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="min-h-full"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <nav className="sticky bottom-0 z-40 bg-white border-t border-gray-200 pb-safe">
        <div className="flex justify-around items-center h-16">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={cn(
                  'flex flex-col items-center justify-center flex-1 h-full space-y-1 transition-colors',
                  isActive ? 'text-indigo-600' : 'text-gray-400'
                )}
              >
                <motion.div
                  whileTap={{ scale: 0.9 }}
                  className="relative"
                >
                  <Icon className={cn(
                    'w-5 h-5 transition-all',
                    isActive && 'stroke-[2.5px]'
                  )} />
                  {isActive && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-indigo-600 rounded-full"
                    />
                  )}
                </motion.div>
                <span className="text-[10px] font-medium">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Team Drawer */}
      <TeamDrawer 
        isOpen={isTeamDrawerOpen} 
        onClose={() => setIsTeamDrawerOpen(false)} 
      />
    </div>
  );
}

// ----------------------------------------------------------------------------
// Agent Status Indicator
// ----------------------------------------------------------------------------
interface AgentStatusIndicatorProps {
  status: 'active' | 'idle' | 'busy';
}

function AgentStatusIndicator({ status }: AgentStatusIndicatorProps) {
  const statusColors = {
    active: 'bg-green-500',
    idle: 'bg-yellow-500',
    busy: 'bg-orange-500 animate-pulse',
  };

  return (
    <span 
      className={cn(
        'absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-white',
        statusColors[status]
      )}
      aria-label={`Agent status: ${status}`}
    />
  );
}

// ----------------------------------------------------------------------------
// Team Drawer
// ----------------------------------------------------------------------------
interface TeamDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const TEAM_MEMBERS = [
  { id: 'user', name: 'Paul Doros', role: 'Owner', emoji: '👑', status: 'online' as const },
  { id: 'zeus', name: 'Zeus', role: 'Orchestrator', emoji: '⚡', status: 'online' as const },
  { id: 'hermes', name: 'Hermes', role: 'Research', emoji: '📡', status: 'online' as const },
  { id: 'athena', name: 'Athena', role: 'Security', emoji: '🛡️', status: 'online' as const },
  { id: 'hephaestus', name: 'Hephaestus', role: 'Infrastructure', emoji: '🔨', status: 'busy' as const },
  { id: 'aphrodite', name: 'Aphrodite', role: 'Design', emoji: '🎨', status: 'online' as const },
  { id: 'thoth', name: 'Thoth', role: 'Documentation', emoji: '📚', status: 'offline' as const },
  { id: 'apollo', name: 'Apollo', role: 'Code', emoji: '☀️', status: 'busy' as const },
];

function TeamDrawer({ isOpen, onClose }: TeamDrawerProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-50"
          />
          
          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-4/5 max-w-sm bg-white z-50 shadow-2xl"
          >
            <div className="flex flex-col h-full">
              {/* Header */}
              <div className="p-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-gray-900">Team</h2>
                  <button
                    onClick={onClose}
                    className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                  >
                    <span className="sr-only">Close</span>
                    <svg className="w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <p className="text-sm text-gray-500 mt-1">{TEAM_MEMBERS.length} members</p>
              </div>

              {/* Team List */}
              <div className="flex-1 overflow-y-auto p-4 space-y-2">
                {TEAM_MEMBERS.map((member, index) => (
                  <motion.div
                    key={member.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors"
                  >
                    <div className="relative">
                      <div className="w-12 h-12 bg-white rounded-full shadow-sm flex items-center justify-center text-2xl">
                        {member.emoji}
                      </div>
                      <span 
                        className={cn(
                          'absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-white',
                          member.status === 'online' && 'bg-green-500',
                          member.status === 'busy' && 'bg-orange-500',
                          member.status === 'offline' && 'bg-gray-400'
                        )}
                      />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{member.name}</p>
                      <p className="text-sm text-gray-500">{member.role}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
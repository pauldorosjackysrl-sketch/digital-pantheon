'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  AgentStatusGrid,
  ActivityFeed,
  ResourceUsageCharts,
  AgentDetailSheet,
  SystemHealthCard 
} from '@components/mobile/PantheonDashboardComponents';
import { Agent, ActivityFeedItem, ResourceUsage } from '../../types/index';

// Mock data for demo
const MOCK_AGENTS: Agent[] = [
  {
    id: 'zeus',
    name: 'Zeus',
    emoji: '⚡',
    role: 'Orchestrator',
    color: '#fbbf24',
    status: 'active',
    currentTask: 'Managing fleet coordination',
    queueLength: 5,
    loadPercentage: 68,
  },
  {
    id: 'aphrodite',
    name: 'Aphrodite',
    emoji: '🎨',
    role: 'Design',
    color: '#ec4899',
    status: 'busy',
    currentTask: 'Designing Mobile UI',
    queueLength: 1,
    loadPercentage: 80,
  },
  {
    id: 'athena',
    name: 'Athena',
    emoji: '🛡️',
    role: 'Security',
    color: '#8b5cf6',
    status: 'active',
    currentTask: 'Security audit review',
    queueLength: 2,
    loadPercentage: 60,
  },
  {
    id: 'hephaestus',
    name: 'Hephaestus',
    emoji: '🔨',
    role: 'Infrastructure',
    color: '#f97316',
    status: 'busy',
    currentTask: 'API Integration',
    queueLength: 3,
    loadPercentage: 75,
  },
  {
    id: 'hermes',
    name: 'Hermes',
    emoji: '📡',
    role: 'Research',
    color: '#06b6d4',
    status: 'idle',
    currentTask: undefined,
    queueLength: 0,
    loadPercentage: 15,
  },
  {
    id: 'apollo',
    name: 'Apollo',
    emoji: '☀️',
    role: 'Code',
    color: '#6366f1',
    status: 'busy',
    currentTask: 'Memory optimization',
    queueLength: 2,
    loadPercentage: 70,
  },
  {
    id: 'thoth',
    name: 'Thoth',
    emoji: '📚',
    role: 'Documentation',
    color: '#10b981',
    status: 'offline',
    currentTask: undefined,
    queueLength: 0,
    loadPercentage: 0,
  },
];

const MOCK_ACTIVITIES: ActivityFeedItem[] = [
  {
    id: 'act1',
    agentId: 'zeus',
    action: 'task_created',
    target: 'Mobile UI Design',
    timestamp: new Date(Date.now() - 5 * 60 * 1000),
  },
  {
    id: 'act2',
    agentId: 'aphrodite',
    action: 'task_completed',
    target: 'Design System Spec',
    timestamp: new Date(Date.now() - 30 * 60 * 1000),
  },
  {
    id: 'act3',
    agentId: 'hephaestus',
    action: 'message',
    target: 'API integration ready for review',
    timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000),
  },
  {
    id: 'act4',
    agentId: 'athena',
    action: 'spawn',
    target: 'Security Agent',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
  },
  {
    id: 'act5',
    agentId: 'hermes',
    action: 'task_created',
    target: 'Content Strategy',
    timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000),
  },
  {
    id: 'act6',
    agentId: 'apollo',
    action: 'task_completed',
    target: 'Memory search optimization',
    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
  },
  {
    id: 'act7',
    agentId: 'zeus',
    action: 'message',
    target: 'Fleet status: All systems operational',
    timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000),
  },
  {
    id: 'act8',
    agentId: 'aphrodite',
    action: 'task_created',
    target: 'Dashboard Mockups',
    timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000),
  },
];

const MOCK_RESOURCE_USAGE: ResourceUsage[] = [
  {
    agentId: 'zeus',
    tokensUsed: 45234,
    tasksCompleted: 12,
    cpuUsage: 45,
    memoryUsage: 62,
  },
  {
    agentId: 'aphrodite',
    tokensUsed: 32100,
    tasksCompleted: 8,
    cpuUsage: 60,
    memoryUsage: 55,
  },
  {
    agentId: 'hephaestus',
    tokensUsed: 28900,
    tasksCompleted: 6,
    cpuUsage: 72,
    memoryUsage: 68,
  },
  {
    agentId: 'athena',
    tokensUsed: 18700,
    tasksCompleted: 5,
    cpuUsage: 35,
    memoryUsage: 42,
  },
  {
    agentId: 'apollo',
    tokensUsed: 24500,
    tasksCompleted: 7,
    cpuUsage: 55,
    memoryUsage: 58,
  },
];

export default function PantheonPage() {
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const handleAgentPress = (agent: Agent) => {
    setSelectedAgent(agent);
    setIsSheetOpen(true);
  };

  const handleSpawnAgent = () => {
    console.log('Spawn new agent clicked');
  };

  return (
    <div className="min-h-full bg-gray-50 overflow-y-auto touch-pan-y">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-white border-b border-gray-200 px-4 py-3">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Digital Pantheon</h2>
          <p className="text-sm text-gray-500">{MOCK_AGENTS.filter(a => a.status !== 'offline').length} agents active</p>
        </div>
      </div>

      <div className="space-y-4 pb-24">
        {/* System Health */}
        <SystemHealthCard
          cpuUsage={45}
          memoryUsage={62}
          networkStatus="online"
          activeConnections={8}
        />

        {/* Agent Status Grid */}
        <AgentStatusGrid
          agents={MOCK_AGENTS}
          onAgentPress={handleAgentPress}
          onSpawnAgent={handleSpawnAgent}
        />

        {/* Resource Usage Charts */}
        <ResourceUsageCharts usages={MOCK_RESOURCE_USAGE} />

        {/* Activity Feed */}
        <ActivityFeed activities={MOCK_ACTIVITIES} maxItems={8} />
      </div>

      {/* Agent Detail Sheet */}
      <AgentDetailSheet
        agent={selectedAgent}
        isOpen={isSheetOpen}
        onClose={() => setIsSheetOpen(false)}
        onMessage={() => console.log('Message agent')}
        onSpawnTask={() => console.log('Spawn task')}
      />
    </div>
  );
}

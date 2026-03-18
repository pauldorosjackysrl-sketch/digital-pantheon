'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Zap,
  Activity,
  Cpu,
  MemoryStick,
  ChevronDown,
  ChevronUp,
  MessageCircle,
  Plus,
  BarChart3,
  Clock,
  CheckCircle2
} from 'lucide-react';
import { Agent, AgentId, ActivityFeedItem, ResourceUsage } from '../../types/index';
import { cn, getAgentById, getAgentColor, formatRelativeTime } from '@lib/utils';

// ----------------------------------------------------------------------------
// Agent Status Grid
// ----------------------------------------------------------------------------
interface AgentStatusGridProps {
  agents: Agent[];
  onAgentPress: (agent: Agent) => void;
  onSpawnAgent: () => void;
}

export function AgentStatusGrid({ agents, onAgentPress, onSpawnAgent }: AgentStatusGridProps) {
  const activeAgents = agents.filter(a => a.status === 'active' || a.status === 'busy');
  const idleAgents = agents.filter(a => a.status === 'idle');
  const offlineAgents = agents.filter(a => a.status === 'offline');

  return (
    <div className="px-4 py-4 space-y-6">
      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-3">
        <QuickStatCard
          icon={Zap}
          label="Active Agents"
          value={activeAgents.length}
          color="text-indigo-600"
          bgColor="bg-indigo-50"
        />
        <QuickStatCard
          icon={Activity}
          label="Tasks Today"
          value={agents.reduce((acc, a) => acc + a.queueLength, 0)}
          color="text-green-600"
          bgColor="bg-green-50"
        />
      </div>

      {/* Active Agents Section */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
            Active Agents
          </h3>
          <span className="text-sm text-gray-400">{activeAgents.length} online</span>
        </div>
        
        <div className="grid grid-cols-2 gap-3">
          {activeAgents.map((agent) => (
            <AgentCard
              key={agent.id}
              agent={agent}
              onPress={() => onAgentPress(agent)}
            />
          ))}
        </div>
      </div>

      {/* Idle Agents Section */}
      {idleAgents.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
              Idle
            </h3>
            <span className="text-sm text-gray-400">{idleAgents.length} waiting</span>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            {idleAgents.map((agent) => (
              <AgentCard
                key={agent.id}
                agent={agent}
                onPress={() => onAgentPress(agent)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Offline Agents Section */}
      {offlineAgents.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
              Offline
            </h3>
            <span className="text-sm text-gray-400">{offlineAgents.length} unavailable</span>
          </div>
          
          <div className="grid grid-cols-2 gap-3 opacity-60">
            {offlineAgents.map((agent) => (
              <AgentCard
                key={agent.id}
                agent={agent}
                onPress={() => onAgentPress(agent)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Spawn Agent Button */}
      <motion.button
        whileTap={{ scale: 0.98 }}
        onClick={onSpawnAgent}
        className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-2xl font-medium flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/25"
      >
        <Plus className="w-5 h-5" />
        <span>Spawn New Agent</span>
      </motion.button>
    </div>
  );
}

// ----------------------------------------------------------------------------
// Quick Stat Card
// ----------------------------------------------------------------------------
interface QuickStatCardProps {
  icon: React.ElementType;
  label: string;
  value: number;
  color: string;
  bgColor: string;
}

function QuickStatCard({ icon: Icon, label, value, color, bgColor }: QuickStatCardProps) {
  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-4">
      <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center mb-3', bgColor)}>
        <Icon className={cn('w-5 h-5', color)} />
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-sm text-gray-500">{label}</p>
    </div>
  );
}

// ----------------------------------------------------------------------------
// Agent Card
// ----------------------------------------------------------------------------
interface AgentCardProps {
  agent: Agent;
  onPress: () => void;
}

function AgentCard({ agent, onPress }: AgentCardProps) {
  const agentInfo = getAgentById(agent.id);
  const statusColors = {
    active: 'bg-green-500',
    idle: 'bg-yellow-500',
    busy: 'bg-orange-500',
    offline: 'bg-gray-400',
  };

  return (
    <motion.button
      whileTap={{ scale: 0.98 }}
      onClick={onPress}
      className="bg-white border border-gray-200 rounded-2xl p-4 text-left active:bg-gray-50 transition-colors"
    >
      {/* Avatar and Status */}
      <div className="flex items-start justify-between mb-3">
        <div className="relative">
          <div 
            className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
            style={{ backgroundColor: `${getAgentColor(agent.id)}20` }}
          >
            {agentInfo.emoji}
          </div>
          <span 
            className={cn(
              'absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-white',
              statusColors[agent.status]
            )} 
          />
        </div>
        
        {agent.queueLength > 0 && (
          <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 text-xs font-medium rounded-full">
            {agent.queueLength} task{agent.queueLength !== 1 ? 's' : ''}
          </span>
        )}
      </div>

      {/* Agent Info */}
      <h4 className="font-semibold text-gray-900 truncate">{agentInfo.name}</h4>
      <p className="text-xs text-gray-500 truncate">{agentInfo.role}</p>

      {/* Current Task */}
      {agent.currentTask && (
        <p className="text-xs text-gray-600 mt-2 line-clamp-1">
          {agent.currentTask}
        </p>
      )}

      {/* Load Bar */}
      <div className="mt-3">
        <div className="flex items-center justify-between text-xs mb-1">
          <span className="text-gray-500">Load</span>
          <span className="font-medium text-gray-700">{agent.loadPercentage}%</span>
        </div>
        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${agent.loadPercentage}%` }}
            className={cn(
              'h-full rounded-full',
              agent.loadPercentage > 80 ? 'bg-red-500' :
              agent.loadPercentage > 50 ? 'bg-yellow-500' :
              'bg-green-500'
            )}
          />
        </div>
      </div>
    </motion.button>
  );
}

// ----------------------------------------------------------------------------
// Activity Feed
// ----------------------------------------------------------------------------
interface ActivityFeedProps {
  activities: ActivityFeedItem[];
  maxItems?: number;
}

export function ActivityFeed({ activities, maxItems = 10 }: ActivityFeedProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const displayActivities = isExpanded ? activities : activities.slice(0, 5);

  return (
    <div className="px-4 py-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
          Activity Feed
        </h3>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center gap-1 text-sm text-indigo-600 font-medium"
        >
          {isExpanded ? (
            <>
              <span>Show less</span>
              <ChevronUp className="w-4 h-4" />
            </>
          ) : (
            <>
              <span>Show all</span>
              <ChevronDown className="w-4 h-4" />
            </>
          )}
        </button>
      </div>

      <div className="space-y-3">
        <AnimatePresence>
          {displayActivities.length === 0 ? (
            <div className="text-center py-8 bg-gray-50 rounded-2xl">
              <Activity className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-500">No recent activity</p>
            </div>
          ) : (
            displayActivities.map((activity, index) => (
              <ActivityItem
                key={activity.id}
                activity={activity}
                index={index}
              />
            ))
          )}
        </AnimatePresence>
      </div>

      {activities.length > 5 && !isExpanded && (
        <button
          onClick={() => setIsExpanded(true)}
          className="w-full mt-4 py-3 text-sm text-gray-500 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
        >
          + {activities.length - 5} more activities
        </button>
      )}
    </div>
  );
}

// ----------------------------------------------------------------------------
// Activity Item
// ----------------------------------------------------------------------------
interface ActivityItemProps {
  activity: ActivityFeedItem;
  index: number;
}

function ActivityItem({ activity, index }: ActivityItemProps) {
  const agent = getAgentById(activity.agentId);
  
  const actionIcons: Record<string, React.ElementType> = {
    'task_created': Plus,
    'task_completed': CheckCircle2,
    'message': MessageCircle,
    'spawn': Zap,
    'default': Activity,
  };

  const Icon = actionIcons[activity.action] || actionIcons.default;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="flex items-start gap-3 p-3 bg-white border border-gray-100 rounded-xl"
    >
      <div className="relative">
        <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-lg">
          {agent.emoji}
        </div>
        <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-indigo-600 rounded-full flex items-center justify-center">
          <Icon className="w-3 h-3 text-white" />
        </div>
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm text-gray-900">
          <span className="font-medium">{agent.name}</span>
          {' '}{activity.action.replace(/_/g, ' ')}{' '}
          {activity.target && (
            <span className="font-medium">{activity.target}</span>
          )}
        </p>
        <p className="text-xs text-gray-500 mt-0.5">
          {formatRelativeTime(activity.timestamp)}
        </p>
      </div>
    </motion.div>
  );
}

// ----------------------------------------------------------------------------
// Resource Usage Mini Charts
// ----------------------------------------------------------------------------
interface ResourceUsageChartsProps {
  usages: ResourceUsage[];
}

export function ResourceUsageCharts({ usages }: ResourceUsageChartsProps) {
  const totalTokens = usages.reduce((acc, u) => acc + u.tokensUsed, 0);
  const avgCpu = usages.length > 0 
    ? Math.round(usages.reduce((acc, u) => acc + u.cpuUsage, 0) / usages.length) 
    : 0;
  const avgMemory = usages.length > 0 
    ? Math.round(usages.reduce((acc, u) => acc + u.memoryUsage, 0) / usages.length) 
    : 0;

  return (
    <div className="px-4 py-4">
      <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">
        Resource Usage
      </h3>

      <div className="space-y-4">
        {/* CPU Usage */}
        <ResourceBar
          icon={Cpu}
          label="CPU"
          value={avgCpu}
          color="bg-blue-500"
        />

        {/* Memory Usage */}
        <ResourceBar
          icon={MemoryStick}
          label="Memory"
          value={avgMemory}
          color="bg-purple-500"
        />

        {/* Tokens Used */}
        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-indigo-50 rounded-lg flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">Tokens Used</p>
              <p className="text-xs text-gray-500">Total across all agents</p>
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {totalTokens.toLocaleString()}
          </p>
          <p className="text-xs text-gray-500 mt-1">tokens today</p>
        </div>
      </div>

      {/* Per-Agent Breakdown */}
      <div className="mt-4 space-y-2">
        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
          Per-Agent Load
        </p>
        {usages.slice(0, 4).map((usage) => {
          const agent = getAgentById(usage.agentId);
          return (
            <div key={usage.agentId} className="flex items-center gap-3 p-2 bg-white border border-gray-100 rounded-lg">
              <span className="text-lg">{agent.emoji}</span>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-700">{agent.name}</span>
                  <span className="text-xs text-gray-500">{usage.cpuUsage}% CPU</span>
                </div>
                <div className="h-1 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-indigo-500 rounded-full"
                    style={{ width: `${usage.cpuUsage}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ----------------------------------------------------------------------------
// Resource Bar
// ----------------------------------------------------------------------------
interface ResourceBarProps {
  icon: React.ElementType;
  label: string;
  value: number;
  color: string;
}

function ResourceBar({ icon: Icon, label, value, color }: ResourceBarProps) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gray-50 rounded-lg flex items-center justify-center">
            <Icon className="w-5 h-5 text-gray-600" />
          </div>
          <span className="font-medium text-gray-900">{label}</span>
        </div>
        <span className="text-lg font-bold text-gray-900">{value}%</span>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className={cn('h-full rounded-full', color)}
        />
      </div>
    </div>
  );
}

// ----------------------------------------------------------------------------
// Agent Detail Bottom Sheet
// ----------------------------------------------------------------------------
interface AgentDetailSheetProps {
  agent: Agent | null;
  isOpen: boolean;
  onClose: () => void;
  onMessage?: () => void;
  onSpawnTask?: () => void;
}

export function AgentDetailSheet({ 
  agent, 
  isOpen, 
  onClose,
  onMessage,
  onSpawnTask 
}: AgentDetailSheetProps) {
  if (!agent) return null;

  const agentInfo = getAgentById(agent.id);
  const statusLabels = {
    active: 'Online',
    idle: 'Idle',
    busy: 'Busy',
    offline: 'Offline',
  };
  const statusColors = {
    active: 'text-green-500',
    idle: 'text-yellow-500',
    busy: 'text-orange-500',
    offline: 'text-gray-400',
  };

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

          {/* Sheet */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={0.2}
            onDragEnd={(_, info) => {
              if (info.offset.y > 100) onClose();
            }}
            className="fixed bottom-0 left-0 right-0 bg-white rounded-t-3xl z-50 max-h-[85vh] overflow-hidden"
          >
            {/* Drag Handle */}
            <div className="flex justify-center pt-3 pb-2">
              <div className="w-12 h-1.5 bg-gray-300 rounded-full" />
            </div>

            <div className="px-6 pb-8 overflow-y-auto">
              {/* Header */}
              <div className="flex flex-col items-center py-6">
                <div 
                  className="w-20 h-20 rounded-2xl flex items-center justify-center text-4xl mb-4"
                  style={{ backgroundColor: `${getAgentColor(agent.id)}20` }}
                >
                  {agentInfo.emoji}
                </div>
                <h2 className="text-2xl font-bold text-gray-900">{agentInfo.name}</h2>
                <p className="text-gray-500">{agentInfo.role}</p>
                <div className={cn('flex items-center gap-2 mt-2', statusColors[agent.status])}>
                  <span className="w-2 h-2 rounded-full bg-current" />
                  <span className="text-sm font-medium">{statusLabels[agent.status]}</span>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="text-center p-3 bg-gray-50 rounded-xl">
                  <p className="text-xl font-bold text-gray-900">{agent.queueLength}</p>
                  <p className="text-xs text-gray-500">Tasks</p>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-xl">
                  <p className="text-xl font-bold text-gray-900">{agent.loadPercentage}%</p>
                  <p className="text-xs text-gray-500">Load</p>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-xl">
                  <p className="text-xl font-bold text-gray-900">∞</p>
                  <p className="text-xs text-gray-500">Uptime</p>
                </div>
              </div>

              {/* Current Task */}
              {agent.currentTask && (
                <div className="mb-6">
                  <p className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-2">
                    Current Task
                  </p>
                  <div className="p-4 bg-indigo-50 rounded-xl">
                    <p className="text-gray-900 font-medium">{agent.currentTask}</p>
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="grid grid-cols-2 gap-3">
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={onMessage}
                  className="py-3 px-4 bg-gray-100 text-gray-900 rounded-xl font-medium flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  Message
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={onSpawnTask}
                  className="py-3 px-4 bg-indigo-600 text-white rounded-xl font-medium flex items-center justify-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Spawn Task
                </motion.button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ----------------------------------------------------------------------------
// System Health Card
// ----------------------------------------------------------------------------
interface SystemHealthCardProps {
  cpuUsage: number;
  memoryUsage: number;
  networkStatus: 'online' | 'offline' | 'degraded';
  activeConnections: number;
}

export function SystemHealthCard({ 
  cpuUsage, 
  memoryUsage, 
  networkStatus,
  activeConnections 
}: SystemHealthCardProps) {
  const healthScore = Math.round(100 - (cpuUsage + memoryUsage) / 2);
  
  const statusColors = {
    online: 'text-green-500',
    offline: 'text-red-500',
    degraded: 'text-yellow-500',
  };

  return (
    <div className="mx-4 p-4 bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl text-white">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold">System Health</h3>
        <span className={cn('text-sm font-medium', statusColors[networkStatus])}>
          {networkStatus === 'online' ? '✓ Operational' : networkStatus}
        </span>
      </div>

      {/* Health Score */}
      <div className="flex items-center gap-4 mb-4">
        <div className="relative w-16 h-16">
          <svg className="w-16 h-16 transform -rotate-90">
            <circle
              cx="32"
              cy="32"
              r="28"
              fill="none"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="4"
            />
            <circle
              cx="32"
              cy="32"
              r="28"
              fill="none"
              stroke={healthScore > 80 ? '#22c55e' : healthScore > 50 ? '#f59e0b' : '#ef4444'}
              strokeWidth="4"
              strokeDasharray={`${healthScore * 1.76} 176`}
              strokeLinecap="round"
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-lg font-bold">
            {healthScore}%
          </span>
        </div>
        <div className="flex-1">
          <p className="text-sm text-gray-300">Overall system performance</p>
          <p className="text-xs text-gray-400 mt-1">
            {activeConnections} active connection{activeConnections !== 1 ? 's' : ''}
          </p>
        </div>
      </div>

      {/* Mini Bars */}
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-400 w-12">CPU</span>
          <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
            <div 
              className="h-full bg-blue-400 rounded-full"
              style={{ width: `${cpuUsage}%` }}
            />
          </div>
          <span className="text-xs text-gray-300 w-8 text-right">{cpuUsage}%</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-400 w-12">RAM</span>
          <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
            <div 
              className="h-full bg-purple-400 rounded-full"
              style={{ width: `${memoryUsage}%` }}
            />
          </div>
          <span className="text-xs text-gray-300 w-8 text-right">{memoryUsage}%</span>
        </div>
      </div>
    </div>
  );
}

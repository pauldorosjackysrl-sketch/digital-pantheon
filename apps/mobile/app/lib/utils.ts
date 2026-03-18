// ============================================================================
// Pantheon Mobile - Utility Functions
// ============================================================================

import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { AgentId, TaskStatus, TaskPriority, AgentStatus } from '../types/index';

// ----------------------------------------------------------------------------
// Tailwind class merging
// ----------------------------------------------------------------------------
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ----------------------------------------------------------------------------
// Agent utilities
// ----------------------------------------------------------------------------
export function getAgentById(id: AgentId) {
  const agents = {
    zeus: { name: 'Zeus', emoji: '⚡', color: 'bg-agent-zeus', role: 'Orchestrator' },
    hermes: { name: 'Hermes', emoji: '📡', color: 'bg-agent-hermes', role: 'Research' },
    athena: { name: 'Athena', emoji: '🛡️', color: 'bg-agent-athena', role: 'Security' },
    hephaestus: { name: 'Hephaestus', emoji: '🔨', color: 'bg-agent-hephaestus', role: 'Infrastructure' },
    aphrodite: { name: 'Aphrodite', emoji: '🎨', color: 'bg-agent-aphrodite', role: 'Design' },
    thoth: { name: 'Thoth', emoji: '📚', color: 'bg-agent-thoth', role: 'Documentation' },
    apollo: { name: 'Apollo', emoji: '☀️', color: 'bg-agent-apollo', role: 'Code' },
    user: { name: 'You', emoji: '👑', color: 'bg-pantheon-primary', role: 'User' },
  };
  return agents[id] || agents.user;
}

export function getAgentColor(id: AgentId): string {
  const colors: Record<AgentId, string> = {
    zeus: '#fbbf24',
    hermes: '#06b6d4',
    athena: '#8b5cf6',
    hephaestus: '#f97316',
    aphrodite: '#ec4899',
    thoth: '#10b981',
    apollo: '#6366f1',
    user: '#6366f1',
  };
  return colors[id] || colors.user;
}

export function getAgentStatusColor(status: AgentStatus): string {
  const colors: Record<AgentStatus, string> = {
    active: 'bg-green-500',
    idle: 'bg-yellow-500',
    busy: 'bg-orange-500',
    offline: 'bg-gray-400',
  };
  return colors[status];
}

// ----------------------------------------------------------------------------
// Task utilities
// ----------------------------------------------------------------------------
export function getTaskStatusColor(status: TaskStatus): string {
  const colors: Record<TaskStatus, string> = {
    inbox: 'bg-gray-500',
    assigned: 'bg-blue-500',
    in_progress: 'bg-yellow-500',
    testing: 'bg-purple-500',
    review: 'bg-orange-500',
    done: 'bg-green-500',
  };
  return colors[status];
}

export function getTaskStatusLabel(status: TaskStatus): string {
  const labels: Record<TaskStatus, string> = {
    inbox: 'Inbox',
    assigned: 'Assigned',
    in_progress: 'In Progress',
    testing: 'Testing',
    review: 'Review',
    done: 'Done',
  };
  return labels[status];
}

export function getTaskPriorityColor(priority: TaskPriority): string {
  const colors: Record<TaskPriority, string> = {
    low: 'bg-blue-400',
    medium: 'bg-yellow-400',
    high: 'bg-orange-500',
    critical: 'bg-red-500',
  };
  return colors[priority];
}

export function getTaskPriorityLabel(priority: TaskPriority): string {
  const labels: Record<TaskPriority, string> = {
    low: 'Low',
    medium: 'Medium',
    high: 'High',
    critical: 'Critical',
  };
  return labels[priority];
}

// ----------------------------------------------------------------------------
// Date utilities
// ----------------------------------------------------------------------------
export function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - new Date(date).getTime();
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateShort(date: Date): string {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateFull(date: Date): string {
  return new Date(date).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function formatTime(date: Date): string {
  return new Date(date).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function isToday(date: Date): boolean {
  const today = new Date();
  const d = new Date(date);
  return (
    d.getDate() === today.getDate() &&
    d.getMonth() === today.getMonth() &&
    d.getFullYear() === today.getFullYear()
  );
}

export function isTomorrow(date: Date): boolean {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const d = new Date(date);
  return (
    d.getDate() === tomorrow.getDate() &&
    d.getMonth() === tomorrow.getMonth() &&
    d.getFullYear() === tomorrow.getFullYear()
  );
}

// ----------------------------------------------------------------------------
// String utilities
// ----------------------------------------------------------------------------
export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - 3) + '...';
}

export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function kebabToTitle(str: string): string {
  return str
    .split('-')
    .map(word => capitalize(word))
    .join(' ');
}

// ----------------------------------------------------------------------------
// Array utilities
// ----------------------------------------------------------------------------
export function groupBy<T>(array: T[], key: keyof T): Record<string, T[]> {
  return array.reduce((result, item) => {
    const groupKey = String(item[key]);
    result[groupKey] = result[groupKey] || [];
    result[groupKey].push(item);
    return result;
  }, {} as Record<string, T[]>);
}

export function sortByDate<T>(array: T[], key: keyof T, order: 'asc' | 'desc' = 'desc'): T[] {
  return [...array].sort((a, b) => {
    const dateA = new Date(a[key] as string).getTime();
    const dateB = new Date(b[key] as string).getTime();
    return order === 'asc' ? dateA - dateB : dateB - dateA;
  });
}

// ----------------------------------------------------------------------------
// Local storage utilities
// ----------------------------------------------------------------------------
export function getLocalStorage<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue;
  try {
    const item = window.localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch {
    return defaultValue;
  }
}

export function setLocalStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error('Error saving to localStorage:', error);
  }
}

// ----------------------------------------------------------------------------
// Debounce and throttle utilities
// ----------------------------------------------------------------------------
export function debounce<T extends (...args: unknown[]) => void>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

export function throttle<T extends (...args: unknown[]) => void>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}
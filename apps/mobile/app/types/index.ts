// ============================================================================
// Pantheon Mobile - Type Definitions
// ============================================================================

// ----------------------------------------------------------------------------
// Agent Types
// ----------------------------------------------------------------------------
export type AgentId = 
  | 'zeus' 
  | 'hermes' 
  | 'athena' 
  | 'hephaestus' 
  | 'aphrodite' 
  | 'thoth' 
  | 'apollo'
  | 'user';

export interface Agent {
  id: AgentId;
  name: string;
  emoji: string;
  role: string;
  color: string;
  status: AgentStatus;
  currentTask?: string;
  queueLength: number;
  loadPercentage: number;
}

export type AgentStatus = 'active' | 'idle' | 'busy' | 'offline';

// ----------------------------------------------------------------------------
// Task Types
// ----------------------------------------------------------------------------
export type TaskStatus = 
  | 'inbox' 
  | 'assigned' 
  | 'in_progress' 
  | 'testing' 
  | 'review' 
  | 'done';

export type TaskPriority = 'low' | 'medium' | 'high' | 'critical';

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  assignee: AgentId;
  priority: TaskPriority;
  createdAt: Date;
  updatedAt: Date;
  dueDate?: Date;
  estimatedHours?: number;
  tags: string[];
  parentTaskId?: string;
  subtasks?: Task[];
}

export interface TaskActivity {
  id: string;
  taskId: string;
  agentId: AgentId;
  activityType: string;
  message: string;
  timestamp: Date;
}

export interface TaskDeliverable {
  id: string;
  taskId: string;
  type: 'file' | 'link' | 'text';
  title: string;
  path?: string;
  description?: string;
  createdAt: Date;
}

// ----------------------------------------------------------------------------
// Content Pipeline Types
// ----------------------------------------------------------------------------
export type ContentStageName = 
  | 'ideas' 
  | 'script' 
  | 'visuals' 
  | 'review' 
  | 'publish';

export interface ContentProject {
  id: string;
  title: string;
  description: string;
  status: 'active' | 'paused' | 'completed' | 'archived';
  createdAt: Date;
  updatedAt: Date;
}

export interface ContentStage {
  id: string;
  projectId: string;
  stageName: ContentStageName;
  content: string;
  attachments: Attachment[];
  assignedAgent: AgentId;
  status: 'pending' | 'in_progress' | 'completed' | 'blocked';
  orderIndex: number;
  itemCount: number;
}

export interface ContentItem {
  id: string;
  stageId: string;
  title: string;
  description: string;
  status: ContentStage['status'];
  createdAt: Date;
  updatedAt: Date;
}

export interface Attachment {
  id: string;
  name: string;
  type: string;
  url: string;
  size: number;
}

// ----------------------------------------------------------------------------
// Memory Types
// ----------------------------------------------------------------------------
export interface Memory {
  id: string;
  title: string;
  content: string;
  summary: string;
  agentId: AgentId;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
  isExpanded?: boolean;
}

export interface MemoryFilter {
  agent?: AgentId;
  dateFrom?: Date;
  dateTo?: Date;
  tags?: string[];
  searchQuery?: string;
}

// ----------------------------------------------------------------------------
// Calendar Types
// ----------------------------------------------------------------------------
export type CalendarView = 'month' | 'week' | 'day' | 'agenda';

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  startTime: Date;
  endTime: Date;
  assignee: AgentId;
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  recurrence?: string;
  createdBy: AgentId;
}

export interface ScheduledTask extends CalendarEvent {
  isRecurring: boolean;
  cronExpression?: string;
}

// ----------------------------------------------------------------------------
// UI Types
// ----------------------------------------------------------------------------
export type TabId = 'tasks' | 'content' | 'memory' | 'calendar' | 'pantheon';

export interface TabConfig {
  id: TabId;
  label: string;
  icon: string;
  badge?: number;
}

export interface SwipeableItemProps {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  leftAction?: {
    label: string;
    color: string;
    icon: string;
  };
  rightAction?: {
    label: string;
    color: string;
    icon: string;
  };
  threshold?: number;
}

export interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  snapPoints?: number[];
}

// ----------------------------------------------------------------------------
// Pantheon Dashboard Types
// ----------------------------------------------------------------------------
export interface ResourceUsage {
  agentId: AgentId;
  tokensUsed: number;
  tasksCompleted: number;
  cpuUsage: number;
  memoryUsage: number;
}

export interface ActivityFeedItem {
  id: string;
  agentId: AgentId;
  action: string;
  target?: string;
  timestamp: Date;
  metadata?: Record<string, unknown>;
}

// ----------------------------------------------------------------------------
// API Response Types
// ----------------------------------------------------------------------------
export interface ApiResponse<T> {
  data: T;
  success: boolean;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}
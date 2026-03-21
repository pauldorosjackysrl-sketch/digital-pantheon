export type AgentStatus = 'online' | 'busy' | 'offline';

export type MessageSender = 'kronos' | 'user' | 'system';

export interface ChamberMessage {
  id: string;
  sender: MessageSender;
  content: string;
  timestamp: string;
  edited?: boolean;
  read?: boolean;
}

export interface ChamberSession {
  id: string;
  title: string;
  preview: string;
  updatedAt: string;
  messageCount: number;
  unread?: boolean;
  pinned?: boolean;
  section: 'today' | 'previous' | 'pinned';
}

export interface AgentDefinition {
  id: string;
  name: string;
  emoji: string;
  role: string;
  color: string;
}

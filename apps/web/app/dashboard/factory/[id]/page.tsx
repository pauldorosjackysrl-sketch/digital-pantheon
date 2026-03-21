'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { HephaestusLoader, HephaestusLoaderOverlay } from '@/components/loaders/HephaestusLoader';
import { GreekKeyBorder, GreekDivider } from '@/components/decorations/GreekKeyBorder';
import { DivineCard, DivineButton } from '@/components/decorations/DivineEffects';

// Types
interface Task {
  id: string;
  title: string;
  description: string;
  status: 'planning' | 'implementation' | 'testing' | 'done';
  priority: 'urgent' | 'high' | 'medium' | 'low';
  assignee: string;
  createdAt: string;
  updatedAt: string;
}

interface ModifiedFile {
  id: string;
  path: string;
  status: 'added' | 'modified' | 'deleted';
  linesChanged: number;
  updatedAt: string;
}

interface Project {
  id: string;
  name: string;
  type: 'mobile' | 'web' | 'ecommerce' | 'landing' | 'api';
  status: 'planning' | 'in_progress' | 'completed';
  description: string;
  createdAt: string;
  updatedAt: string;
  progress: number;
}

const agentAvatars: Record<string, { icon: string; color: string; name: string }> = {
  zeus: { icon: '⚡', color: '#D4AF37', name: 'Zeus' },
  aphrodite: { icon: '🌸', color: '#FFB6C1', name: 'Aphrodite' },
  apollo: { icon: '☀️', color: '#FFA500', name: 'Apollo' },
  hermes: { icon: '📡', color: '#87CEEB', name: 'Hermes' },
  athena: { icon: '🛡️', color: '#A09080', name: 'Athena' },
  hephaestus: { icon: '🔨', color: '#CD5C5C', name: 'Hephaestus' },
  heracles: { icon: '💪', color: '#FF6B6B', name: 'Heracles' },
  thoth: { icon: '📚', color: '#DDA0DD', name: 'Thoth' },
};

const projectTypeConfig: Record<string, { icon: string; label: string; color: string }> = {
  mobile: { icon: '📱', label: 'Mobile App', color: '#8B5CF6' },
  web: { icon: '🌐', label: 'Web App', color: '#3B82F6' },
  ecommerce: { icon: '🛒', label: 'E-commerce', color: '#10B981' },
  landing: { icon: '🎯', label: 'Landing Page', color: '#F59E0B' },
  api: { icon: '🔌', label: 'API', color: '#EF4444' },
};

const statusConfig: Record<string, { label: string; className: string; icon: string }> = {
  planning: {
    label: 'Planning',
    className: 'border-blue-400/30 bg-blue-500/10 text-blue-300',
    icon: '📋',
  },
  in_progress: {
    label: 'In Progress',
    className: 'border-amber-400/30 bg-amber-500/10 text-amber-300',
    icon: '🔥',
  },
  completed: {
    label: 'Completed',
    className: 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300',
    icon: '👑',
  },
};

const priorityConfig: Record<string, { color: string; icon: string; label: string }> = {
  urgent: { color: 'bg-red-500', icon: '🔴', label: 'Urgent' },
  high: { color: 'bg-orange-500', icon: '🟠', label: 'High' },
  medium: { color: 'bg-amber-400', icon: '🟡', label: 'Medium' },
  low: { color: 'bg-stone-500', icon: '⚪', label: 'Low' },
};

// Mock data
const mockProject: Project = {
  id: '1',
  name: 'Olympus Mobile',
  type: 'mobile',
  status: 'in_progress',
  description: 'Divine mobile experience for the pantheon',
  createdAt: '2026-03-15T10:00:00Z',
  updatedAt: '2026-03-20T14:30:00Z',
  progress: 65,
};

const mockTasks: Task[] = [
  {
    id: '1',
    title: 'Design system setup',
    description: 'Create the core design tokens and components',
    status: 'done',
    priority: 'high',
    assignee: 'aphrodite',
    createdAt: '2026-03-15T10:00:00Z',
    updatedAt: '2026-03-16T14:00:00Z',
  },
  {
    id: '2',
    title: 'Authentication flow',
    description: 'Implement login and signup screens',
    status: 'implementation',
    priority: 'urgent',
    assignee: 'athena',
    createdAt: '2026-03-16T09:00:00Z',
    updatedAt: '2026-03-19T16:00:00Z',
  },
  {
    id: '3',
    title: 'Dashboard layout',
    description: 'Build the main dashboard interface',
    status: 'implementation',
    priority: 'high',
    assignee: 'apollo',
    createdAt: '2026-03-17T10:00:00Z',
    updatedAt: '2026-03-20T10:00:00Z',
  },
  {
    id: '4',
    title: 'API integration',
    description: 'Connect to backend services',
    status: 'planning',
    priority: 'medium',
    assignee: 'hermes',
    createdAt: '2026-03-18T11:00:00Z',
    updatedAt: '2026-03-18T11:00:00Z',
  },
  {
    id: '5',
    title: 'Push notifications',
    description: 'Setup push notification service',
    status: 'planning',
    priority: 'low',
    assignee: 'hephaestus',
    createdAt: '2026-03-19T14:00:00Z',
    updatedAt: '2026-03-19T14:00:00Z',
  },
  {
    id: '6',
    title: 'Unit tests',
    description: 'Write comprehensive unit tests',
    status: 'testing',
    priority: 'medium',
    assignee: 'thoth',
    createdAt: '2026-03-20T09:00:00Z',
    updatedAt: '2026-03-20T14:00:00Z',
  },
];

const mockFiles: ModifiedFile[] = [
  { id: '1', path: 'src/components/Button.tsx', status: 'modified', linesChanged: 45, updatedAt: '2026-03-20T14:30:00Z' },
  { id: '2', path: 'src/app/dashboard/page.tsx', status: 'added', linesChanged: 120, updatedAt: '2026-03-20T13:00:00Z' },
  { id: '3', path: 'src/hooks/useAuth.ts', status: 'modified', linesChanged: 23, updatedAt: '2026-03-20T12:00:00Z' },
  { id: '4', path: 'src/lib/api.ts', status: 'deleted', linesChanged: 0, updatedAt: '2026-03-19T16:00:00Z' },
  { id: '5', path: 'package.json', status: 'modified', linesChanged: 5, updatedAt: '2026-03-19T10:00:00Z' },
];

const kanbanColumns = [
  { id: 'planning', title: '📋 Planning', subtitle: 'Divine Blueprint', color: '#3B82F6' },
  { id: 'implementation', title: '🔨 Implementation', subtitle: 'Hephaestus at Work', color: '#F59E0B' },
  { id: 'testing', title: '🦁 Trials', subtitle: 'Labors of Hercules', color: '#8B5CF6' },
  { id: 'done', title: '👑 Done', subtitle: 'Ascended', color: '#10B981' },
];

export default function ProjectDetailPage() {
  const params = useParams();
  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [files, setFiles] = useState<ModifiedFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'board' | 'files'>('board');

  useEffect(() => {
    // Simulate fetching from Supabase
    const fetchProject = async () => {
      setLoading(true);
      await new Promise((resolve) => setTimeout(resolve, 600));
      setProject(mockProject);
      setTasks(mockTasks);
      setFiles(mockFiles);
      setLoading(false);
    };

    fetchProject();
  }, [params.id]);

  const getColumnTasks = (columnId: string) => {
    return tasks.filter((task) => task.status === columnId);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
    return <HephaestusLoaderOverlay text="Summoning Project..." />;
  }

  if (!project) {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <GreekKeyBorder variant="full" className="p-8">
          <div className="text-5xl mb-4 text-center">🏛️</div>
          <p className="text-[#A09080] text-lg text-center">Project not found</p>
          <Link
            href="/dashboard/factory"
            className="mt-4 inline-block px-4 py-2 rounded-lg bg-[rgba(212,175,55,0.1)] text-[#D4AF37] border border-[rgba(212,175,55,0.3)]"
          >
            Return to Forge
          </Link>
        </GreekKeyBorder>
      </div>
    );
  }

  const typeConfig = projectTypeConfig[project.type];
  const statusConfigItem = statusConfig[project.status];

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-start gap-6">
          <div className="hidden md:flex flex-col items-center">
            <div className="w-4 h-16 column-texture rounded-t" />
            <div className="w-6 h-2 column-capital" />
          </div>

          <div>
            <div className="flex items-center gap-3 mb-2">
              <div
                className="flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium"
                style={{
                  backgroundColor: `${typeConfig.color}20`,
                  color: typeConfig.color,
                  border: `1px solid ${typeConfig.color}40`,
                }}
              >
                <span>{typeConfig.icon}</span>
                <span>{typeConfig.label}</span>
              </div>
              <div
                className={`px-2 py-1 rounded-full text-[10px] uppercase tracking-wider border ${statusConfigItem.className} flex items-center gap-1`}
              >
                <span>{statusConfigItem.icon}</span>
                <span>{statusConfigItem.label}</span>
              </div>
            </div>

            <h1 className="text-3xl font-bold text-gold-gradient divine-heading tracking-[0.15em] mb-2">
              {project.name}
            </h1>
            <p className="text-[#A09080] text-sm">{project.description}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/factory"
            className="px-4 py-2 rounded-lg bg-[rgba(26,31,46,0.8)] border border-[rgba(212,175,55,0.2)] text-[#A09080] hover:text-[#D4AF37] hover:border-[rgba(212,175,55,0.4)] transition-all"
          >
            ← Back
          </Link>
          <button className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#B8941F] to-[#D4AF37] text-[#0D1117] font-bold hover:shadow-[0_0_20px_rgba(212,175,55,0.4)] transition-all">
            ⚙️ Settings
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-6 bg-gradient-to-br from-[rgba(26,31,46,0.8)] to-[rgba(13,17,23,0.9)] rounded-xl border border-[rgba(212,175,55,0.15)] p-4">
        <div className="flex items-center justify-between text-sm mb-2">
          <span className="text-[#A09080]">Overall Progress</span>
          <span className="text-[#D4AF37] font-bold">{project.progress}%</span>
        </div>
        <div className="h-3 bg-[rgba(139,115,85,0.2)] rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${project.progress}%`,
              background: `linear-gradient(90deg, ${typeConfig.color}60, ${typeConfig.color})`,
            }}
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 mb-6">
        <button
          onClick={() => setActiveTab('board')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 flex items-center gap-2 ${
            activeTab === 'board'
              ? 'bg-[rgba(212,175,55,0.2)] text-[#D4AF37] border border-[#D4AF37]/50'
              : 'bg-[rgba(26,31,46,0.6)] text-[#A09080] border border-transparent hover:border-[rgba(212,175,55,0.3)]'
          }`}
        >
          <span>📋</span>
          <span>Kanban Board</span>
        </button>
        <button
          onClick={() => setActiveTab('files')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 flex items-center gap-2 ${
            activeTab === 'files'
              ? 'bg-[rgba(212,175,55,0.2)] text-[#D4AF37] border border-[#D4AF37]/50'
              : 'bg-[rgba(26,31,46,0.6)] text-[#A09080] border border-transparent hover:border-[rgba(212,175,55,0.3)]'
          }`}
        >
          <span>📁</span>
          <span>Files ({files.length})</span>
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'board' ? (
          /* Kanban Board */
          <div className="flex gap-4 overflow-x-auto h-full pb-4">
            {kanbanColumns.map((column) => (
              <div
                key={column.id}
                className="flex-shrink-0 w-72 flex flex-col max-h-full"
              >
                {/* Column Header */}
                <div
                  className="rounded-t-lg border-t-4 border-x border-b-0 p-4"
                  style={{
                    background: 'linear-gradient(to bottom right, rgba(26,31,46,0.95), rgba(13,17,23,0.98))',
                    borderColor: `${column.color}40`,
                    borderTopColor: column.color,
                  }}
                >
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-bold text-[#E8E4DC] text-sm">{column.title}</h3>
                    <span className="text-xs text-[#A09080] bg-[rgba(139,115,85,0.2)] px-2 py-1 rounded-full">
                      {getColumnTasks(column.id).length}
                    </span>
                  </div>
                  <p className="text-[10px] text-[#A09080] uppercase tracking-wider">{column.subtitle}</p>
                </div>

                {/* Column Body */}
                <div
                  className="flex-1 overflow-y-auto p-3 space-y-3 border-x border-b rounded-b-lg"
                  style={{
                    background: 'linear-gradient(to bottom, rgba(26,31,46,0.8), rgba(13,17,23,0.9))',
                    borderColor: `${column.color}20`,
                  }}
                >
                  {getColumnTasks(column.id).map((task) => {
                    const assignee = agentAvatars[task.assignee.toLowerCase()];
                    const priority = priorityConfig[task.priority];

                    return (
                      <div
                        key={task.id}
                        className="bg-gradient-to-br from-[rgba(26,31,46,0.95)] to-[rgba(13,17,23,0.98)] p-4 rounded-lg border border-[rgba(212,175,55,0.15)] hover:border-[rgba(212,175,55,0.4)] transition-all duration-300 cursor-pointer group"
                      >
                        {/* Priority indicator */}
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${priority.color}`} />
                            <span className="text-[10px] text-[#A09080] uppercase">{priority.label}</span>
                          </div>
                          <span className="text-[10px] text-[#6B5B4F]">{formatDate(task.updatedAt)}</span>
                        </div>

                        <h4 className="font-semibold text-[#E8E4DC] group-hover:text-[#D4AF37] transition-colors mb-2">
                          {task.title}
                        </h4>

                        {task.description && (
                          <p className="text-xs text-[#A09080] mb-3 line-clamp-2">{task.description}</p>
                        )}

                        {/* Assignee */}
                        {assignee && (
                          <div className="flex items-center gap-2">
                            <div
                              className="flex items-center gap-1.5 px-2 py-1 rounded-full text-xs"
                              style={{
                                backgroundColor: `${assignee.color}20`,
                                border: `1px solid ${assignee.color}40`,
                                color: assignee.color,
                              }}
                            >
                              <span>{assignee.icon}</span>
                              <span>{assignee.name}</span>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {getColumnTasks(column.id).length === 0 && (
                    <div className="text-center py-8">
                      <div className="text-2xl mb-2 opacity-30">🏛️</div>
                      <p className="text-[#A09080] text-xs uppercase">Empty</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Files List */
          <div className="bg-gradient-to-br from-[rgba(26,31,46,0.95)] to-[rgba(13,17,23,0.98)] rounded-xl border border-[rgba(212,175,55,0.15)] overflow-hidden">
            <div className="px-6 py-4 border-b border-[rgba(139,115,85,0.2)] flex items-center justify-between">
              <h3 className="text-[#D4AF37] font-semibold">📁 Modified Files</h3>
              <span className="text-xs text-[#A09080]">{files.length} files</span>
            </div>
            <div className="divide-y divide-[rgba(139,115,85,0.1)]">
              {files.map((file) => (
                <div
                  key={file.id}
                  className="px-6 py-3 flex items-center justify-between hover:bg-[rgba(212,175,55,0.05)] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`text-xs px-2 py-0.5 rounded ${
                        file.status === 'added'
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : file.status === 'modified'
                          ? 'bg-amber-500/20 text-amber-400'
                          : 'bg-red-500/20 text-red-400'
                      }`}
                    >
                      {file.status}
                    </span>
                    <span className="text-sm text-[#E8E4DC] font-mono">{file.path}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    {file.linesChanged > 0 && (
                      <span className="text-xs text-[#A09080]">+{file.linesChanged} lines</span>
                    )}
                    <span className="text-xs text-[#6B5B4F]">{formatDate(file.updatedAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

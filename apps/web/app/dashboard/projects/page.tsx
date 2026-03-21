'use client';

import { useState, useEffect, useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { 
  getAllProjects, 
  filterProjects, 
  getPriorityColor, 
  getStatusColor,
  formatRelativeTime,
  type Project 
} from '@/lib/projects';

interface ProjectCardProps {
  project: Project;
}

function ProjectCard({ project }: ProjectCardProps) {
  const priorityColor = getPriorityColor(project.priority);
  const statusColor = getStatusColor(project.status);
  
  const handleOpenInEditor = () => {
    // Use vscode:// protocol to open in VS Code
    window.open(`vscode://file${project.path}`, '_blank');
  };
  
  const handleViewReadme = async () => {
    // Try to open README.md if it exists
    const readmePath = `${project.path}/README.md`;
    window.open(`vscode://file${readmePath}`, '_blank');
  };
  
  return (
    <div 
      className="group relative rounded-xl overflow-hidden transition-all duration-300 hover:transform hover:-translate-y-1"
      style={{
        background: 'rgba(26, 31, 46, 0.8)',
        border: '1px solid rgba(74, 74, 90, 0.5)',
        borderTop: `3px solid ${priorityColor}`,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = priorityColor;
        e.currentTarget.style.boxShadow = `0 0 30px ${priorityColor}20, 0 10px 40px rgba(0,0,0,0.4)`;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = 'rgba(74, 74, 90, 0.5)';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      {/* Priority Badge */}
      <div 
        className="absolute top-3 right-3 px-2 py-1 rounded-full text-xs font-bold uppercase tracking-wider"
        style={{ 
          backgroundColor: `${priorityColor}20`,
          color: priorityColor,
          border: `1px solid ${priorityColor}40`,
        }}
      >
        {project.priority}
      </div>
      
      {/* Card Content */}
      <div className="p-5">
        {/* Header */}
        <div className="flex items-start gap-3 mb-3">
          <div 
            className="w-10 h-10 rounded-lg flex items-center justify-center text-xl"
            style={{ 
              backgroundColor: `${priorityColor}15`,
            }}
          >
            {project.priority === 'P0' ? '⚡' : 
             project.priority === 'P1' ? '🔥' : 
             project.priority === 'P2' ? '💧' : '🌱'}
          </div>
          <div className="flex-1 min-w-0 pr-12">
            <h3 className="text-[#E8E4DC] font-semibold text-lg truncate group-hover:text-[#D4AF37] transition-colors">
              {project.name}
            </h3>
            <p className="text-[#A09080] text-xs truncate font-mono">
              {project.path.replace('/data/repos/', '')}
            </p>
          </div>
        </div>
        
        {/* Description */}
        {project.description && (
          <p className="text-[#8A8A9A] text-sm mb-4 line-clamp-2">
            {project.description}
          </p>
        )}
        
        {/* Status & Date */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div 
              className="w-2 h-2 rounded-full animate-pulse"
              style={{ backgroundColor: statusColor }}
            />
            <span 
              className="text-xs capitalize"
              style={{ color: statusColor }}
            >
              {project.status}
            </span>
          </div>
          <span className="text-[#A09080] text-xs">
            {formatRelativeTime(project.lastModified)}
          </span>
        </div>
        
        {/* Quick Actions */}
        <div className="flex gap-2 pt-3 border-t border-[#4A4A5A]/50">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 text-xs"
            onClick={handleOpenInEditor}
          >
            <span className="mr-1">📝</span> Open
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="flex-1 text-xs"
            onClick={handleViewReadme}
          >
            <span className="mr-1">📄</span> README
          </Button>
        </div>
      </div>
      
      {/* Hover Glow Effect */}
      <div 
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{
          background: `linear-gradient(135deg, ${priorityColor}05 0%, transparent 50%, ${priorityColor}02 100%)`,
        }}
      />
    </div>
  );
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<'P0' | 'P1' | 'P2' | 'P3' | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<'active' | 'stalled' | 'archived' | 'all'>('all');
  
  useEffect(() => {
    async function loadProjects() {
      try {
        const data = await getAllProjects();
        setProjects(data);
      } catch (error) {
        console.error('Failed to load projects:', error);
      } finally {
        setLoading(false);
      }
    }
    
    loadProjects();
  }, []);
  
  const filteredProjects = useMemo(() => {
    return filterProjects(projects, {
      search: searchQuery,
      priority: priorityFilter,
      status: statusFilter,
    });
  }, [projects, searchQuery, priorityFilter, statusFilter]);
  
  const projectStats = useMemo(() => {
    return {
      total: projects.length,
      p0: projects.filter(p => p.priority === 'P0').length,
      p1: projects.filter(p => p.priority === 'P1').length,
      p2: projects.filter(p => p.priority === 'P2').length,
      p3: projects.filter(p => p.priority === 'P3').length,
      active: projects.filter(p => p.status === 'active').length,
    };
  }, [projects]);
  
  const priorityOptions: { value: typeof priorityFilter; label: string; color: string }[] = [
    { value: 'all', label: 'All Priorities', color: '#8A8A9A' },
    { value: 'P0', label: 'P0 - Critical', color: '#DC143C' },
    { value: 'P1', label: 'P1 - High', color: '#D4AF37' },
    { value: 'P2', label: 'P2 - Medium', color: '#1E90FF' },
    { value: 'P3', label: 'P3 - Low', color: '#228B22' },
  ];
  
  const statusOptions: { value: typeof statusFilter; label: string }[] = [
    { value: 'all', label: 'All Status' },
    { value: 'active', label: 'Active' },
    { value: 'stalled', label: 'Stalled' },
    { value: 'archived', label: 'Archived' },
  ];
  
  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="text-4xl mb-4 animate-pulse">⚡</div>
          <p className="text-[#A09080]">Scanning the realms...</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-4xl">📁</span>
          <div>
            <h1 className="text-3xl font-bold text-gold-gradient divine-heading">
              Project Vault
            </h1>
            <p className="text-[#A09080] text-sm">
              Realm of Mnemosyne · Memory & Archives
            </p>
          </div>
        </div>
        <p className="text-[#8A8A9A] max-w-2xl">
          Browse and manage all projects across the pantheon. From critical fleet management 
          to learning repositories, all realms are catalogued here.
        </p>
      </div>
      
      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        {[
          { label: 'Total', value: projectStats.total, color: '#D4AF37', icon: '📊' },
          { label: 'P0 Critical', value: projectStats.p0, color: '#DC143C', icon: '⚡' },
          { label: 'P1 High', value: projectStats.p1, color: '#D4AF37', icon: '🔥' },
          { label: 'P2 Medium', value: projectStats.p2, color: '#1E90FF', icon: '💧' },
          { label: 'P3 Low', value: projectStats.p3, color: '#228B22', icon: '🌱' },
          { label: 'Active', value: projectStats.active, color: '#228B22', icon: '✨' },
        ].map((stat) => (
          <div 
            key={stat.label}
            className="rounded-lg p-4 text-center transition-all hover:scale-105"
            style={{
              background: 'rgba(26, 31, 46, 0.6)',
              border: `1px solid ${stat.color}30`,
            }}
          >
            <div className="text-2xl mb-1">{stat.icon}</div>
            <div 
              className="text-2xl font-bold"
              style={{ color: stat.color }}
            >
              {stat.value}
            </div>
            <div className="text-[#A09080] text-xs">{stat.label}</div>
          </div>
        ))}
      </div>
      
      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-8 p-4 rounded-xl"
        style={{
          background: 'rgba(26, 31, 46, 0.4)',
          border: '1px solid rgba(74, 74, 90, 0.3)',
        }}
      >
        {/* Search */}
        <div className="flex-1">
          <label className="text-[#A09080] text-xs uppercase tracking-wider mb-2 block">
            Search Projects
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A09080]">🔍</span>
            <Input
              type="text"
              placeholder="Search by name, path, or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        
        {/* Priority Filter */}
        <div className="w-full md:w-48">
          <label className="text-[#A09080] text-xs uppercase tracking-wider mb-2 block">
            Priority
          </label>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as typeof priorityFilter)}
            className="w-full px-3 py-2 rounded-lg bg-[#0D0D12]/80 border border-[#D4AF37]/30 text-[#F8F6F0] focus:border-[#D4AF37]/60 focus:outline-none focus:ring-1 focus:ring-[#D4AF37]/20 transition-all"
          >
            {priorityOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        
        {/* Status Filter */}
        <div className="w-full md:w-40">
          <label className="text-[#A09080] text-xs uppercase tracking-wider mb-2 block">
            Status
          </label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            className="w-full px-3 py-2 rounded-lg bg-[#0D0D12]/80 border border-[#D4AF37]/30 text-[#F8F6F0] focus:border-[#D4AF37]/60 focus:outline-none focus:ring-1 focus:ring-[#D4AF37]/20 transition-all"
          >
            {statusOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        
        {/* Clear Filters */}
        <div className="flex items-end">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearchQuery('');
              setPriorityFilter('all');
              setStatusFilter('all');
            }}
            className="text-[#A09080] hover:text-[#D4AF37]"
          >
            Clear Filters
          </Button>
        </div>
      </div>
      
      {/* Results Count */}
      <div className="mb-4 flex items-center justify-between">
        <span className="text-[#A09080] text-sm">
          Showing <strong className="text-[#E8E4DC]">{filteredProjects.length}</strong> of {' '}
          <strong className="text-[#E8E4DC]">{projects.length}</strong> projects
        </span>
        <div className="flex gap-2">
          {(searchQuery || priorityFilter !== 'all' || statusFilter !== 'all') && (
            <span className="text-xs px-2 py-1 rounded-full bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]/30">
              Filters Active
            </span>
          )}
        </div>
      </div>
      
      {/* Projects Grid */}
      {filteredProjects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 rounded-xl"
          style={{
            background: 'rgba(26, 31, 46, 0.4)',
            border: '1px dashed rgba(74, 74, 90, 0.5)',
          }}
        >
          <div className="text-6xl mb-4">🏛️</div>
          <h3 className="text-xl font-semibold text-[#E8E4DC] mb-2">
            No Projects Found
          </h3>
          <p className="text-[#A09080]">
            Try adjusting your search or filters to find what you seek.
          </p>
        </div>
      )}
    </div>
  );
}

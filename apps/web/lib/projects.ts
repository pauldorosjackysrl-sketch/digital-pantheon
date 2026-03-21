export interface Project {
  id: string;
  name: string;
  path: string;
  priority: 'P0' | 'P1' | 'P2' | 'P3';
  status: 'active' | 'stalled' | 'archived';
  lastModified: string;
  description?: string;
}

export function filterProjects(
  projects: Project[],
  filters: {
    priority?: 'P0' | 'P1' | 'P2' | 'P3' | 'all';
    search?: string;
    status?: 'active' | 'stalled' | 'archived' | 'all';
  }
): Project[] {
  return projects.filter(project => {
    if (filters.priority && filters.priority !== 'all' && project.priority !== filters.priority) {
      return false;
    }
    
    if (filters.status && filters.status !== 'all' && project.status !== filters.status) {
      return false;
    }
    
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      const matchesName = project.name.toLowerCase().includes(searchLower);
      const matchesDescription = project.description?.toLowerCase().includes(searchLower);
      const matchesPath = project.path.toLowerCase().includes(searchLower);
      
      if (!matchesName && !matchesDescription && !matchesPath) {
        return false;
      }
    }
    
    return true;
  });
}

export function getPriorityColor(priority: string): string {
  switch (priority) {
    case 'P0':
      return '#DC143C'; // Crimson - Hades Ember
    case 'P1':
      return '#D4AF37'; // Gold - Olympian Gold
    case 'P2':
      return '#1E90FF'; // Blue - Poseidon Wave
    case 'P3':
      return '#228B22'; // Green - Demeter Harvest
    default:
      return '#8A8A9A'; // Ash
  }
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'active':
      return '#228B22'; // Green
    case 'stalled':
      return '#B8860B'; // Amber
    case 'archived':
      return '#4A4A5A'; // Stone
    default:
      return '#8A8A9A';
  }
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

export function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) {
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    if (diffHours === 0) {
      const diffMinutes = Math.floor(diffMs / (1000 * 60));
      return diffMinutes === 0 ? 'Just now' : `${diffMinutes}m ago`;
    }
    return `${diffHours}h ago`;
  }
  
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  
  return formatDate(dateString);
}

export async function getAllProjects(): Promise<Project[]> {
  const response = await fetch('/api/projects');
  if (!response.ok) {
    throw new Error('Failed to fetch projects');
  }
  const data = await response.json();
  return data.projects;
}

import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

export interface Project {
  id: string;
  name: string;
  path: string;
  priority: 'P0' | 'P1' | 'P2' | 'P3';
  status: 'active' | 'stalled' | 'archived';
  lastModified: string;
  description?: string;
}

interface ProjectConfig {
  name: string;
  priority: 'P0' | 'P1' | 'P2' | 'P3';
  status: 'active' | 'stalled' | 'archived';
  description?: string;
}

// Project registry - maps paths to metadata
const PROJECT_REGISTRY: Record<string, ProjectConfig> = {
  // P0 - Fleet Management
  '/data/repos/pantheon': {
    name: 'Pantheon Fleet',
    priority: 'P0',
    status: 'active',
    description: 'Fleet management system - The Digital Pantheon',
  },
  
  // P1 - Factory Repos
  '/data/repos/factory-repos/ai-factory-showcase': {
    name: 'AI Factory Showcase',
    priority: 'P1',
    status: 'active',
    description: 'Showcase of AI factory capabilities',
  },
  '/data/repos/factory-repos/fleet-dashboard': {
    name: 'Fleet Dashboard',
    priority: 'P1',
    status: 'active',
    description: 'Fleet management dashboard',
  },
  '/data/repos/factory-repos/my-app': {
    name: 'My App',
    priority: 'P1',
    status: 'active',
    description: 'Factory application template',
  },
  '/data/repos/factory-repos/pantheon-dashboard': {
    name: 'Pantheon Dashboard',
    priority: 'P1',
    status: 'active',
    description: 'Main Pantheon dashboard',
  },
  '/data/repos/factory-repos/app': {
    name: 'Factory App',
    priority: 'P1',
    status: 'active',
    description: 'Factory application',
  },
  '/data/repos/factory-repos/audio': {
    name: 'Audio Factory',
    priority: 'P1',
    status: 'active',
    description: 'Audio processing factory',
  },
  '/data/repos/factory-repos/components': {
    name: 'Factory Components',
    priority: 'P1',
    status: 'active',
    description: 'Reusable factory components',
  },
  
  // P2 - Supabase
  '/data/repos/supabase/.temp': {
    name: 'Supabase Config',
    priority: 'P2',
    status: 'active',
    description: 'Supabase database configurations',
  },
  
  // P3 - Study Repos
  '/data/repos/study-repos/LobsterBoard': {
    name: 'LobsterBoard',
    priority: 'P3',
    status: 'active',
    description: 'Learning project - LobsterBoard',
  },
  '/data/repos/study-repos/mission-control': {
    name: 'Mission Control',
    priority: 'P3',
    status: 'active',
    description: 'Learning project - Mission Control',
  },
  '/data/repos/study-repos/openclaw-dashboard': {
    name: 'OpenClaw Dashboard',
    priority: 'P3',
    status: 'active',
    description: 'Learning project - OpenClaw Dashboard',
  },
  '/data/repos/study-repos/supaclaw': {
    name: 'Supaclaw',
    priority: 'P3',
    status: 'active',
    description: 'Learning project - Supabase + OpenClaw',
  },
  
  // P3 - Projects (CLI tests)
  '/data/repos/projects/agent-tests': {
    name: 'Agent Tests',
    priority: 'P3',
    status: 'active',
    description: 'CLI testing for agents',
  },
  '/data/repos/projects/claude-code-test': {
    name: 'Claude Code Test',
    priority: 'P3',
    status: 'active',
    description: 'Testing Claude Code CLI',
  },
  '/data/repos/projects/codex-cli-test': {
    name: 'Codex CLI Test',
    priority: 'P3',
    status: 'active',
    description: 'Testing Codex CLI',
  },
  '/data/repos/projects/kimi-cli-test': {
    name: 'Kimi CLI Test',
    priority: 'P3',
    status: 'active',
    description: 'Testing Kimi CLI',
  },
};

function generateId(filePath: string): string {
  return filePath.replace(/\//g, '-').replace(/^-/, '');
}

async function getDirectoryMtime(dirPath: string): Promise<Date> {
  try {
    const stats = await fs.stat(dirPath);
    return stats.mtime;
  } catch {
    return new Date();
  }
}

async function scanDirectory(
  basePath: string,
  priority: 'P0' | 'P1' | 'P2' | 'P3',
  categoryDescription: string
): Promise<Project[]> {
  const projects: Project[] = [];
  
  try {
    const entries = await fs.readdir(basePath, { withFileTypes: true });
    
    for (const entry of entries) {
      if (entry.isDirectory() && !entry.name.startsWith('.') && !entry.name.startsWith('node_modules')) {
        const fullPath = path.join(basePath, entry.name);
        
        // Check if we have config for this path
        const config = PROJECT_REGISTRY[fullPath];
        
        if (config) {
          const mtime = await getDirectoryMtime(fullPath);
          projects.push({
            id: generateId(fullPath),
            name: config.name,
            path: fullPath,
            priority: config.priority,
            status: config.status,
            lastModified: mtime.toISOString(),
            description: config.description,
          });
        } else {
          // Auto-detect if no config exists
          const mtime = await getDirectoryMtime(fullPath);
          projects.push({
            id: generateId(fullPath),
            name: entry.name
              .split('-')
              .map(word => word.charAt(0).toUpperCase() + word.slice(1))
              .join(' '),
            path: fullPath,
            priority,
            status: 'active',
            lastModified: mtime.toISOString(),
            description: `${categoryDescription} - ${entry.name}`,
          });
        }
      }
    }
  } catch (error) {
    console.warn(`Could not scan ${basePath}:`, error);
  }
  
  return projects;
}

async function getAllProjects(): Promise<Project[]> {
  const projects: Project[] = [];
  
  // Pantheon (P0)
  const pantheonMtime = await getDirectoryMtime('/data/repos/pantheon');
  projects.push({
    id: 'pantheon-fleet',
    name: 'Pantheon Fleet',
    path: '/data/repos/pantheon',
    priority: 'P0',
    status: 'active',
    lastModified: pantheonMtime.toISOString(),
    description: 'Fleet management system - The Digital Pantheon',
  });
  
  // Factory repos (P1)
  const factoryProjects = await scanDirectory('/data/repos/factory-repos', 'P1', 'Factory project');
  projects.push(...factoryProjects);
  
  // Supabase (P2)
  const supabaseProjects = await scanDirectory('/data/repos/supabase', 'P2', 'Database project');
  projects.push(...supabaseProjects);
  
  // Study repos (P3)
  const studyProjects = await scanDirectory('/data/repos/study-repos', 'P3', 'Learning project');
  projects.push(...studyProjects);
  
  // Projects (P3)
  const testProjects = await scanDirectory('/data/repos/projects', 'P3', 'CLI test');
  projects.push(...testProjects);
  
  // Sort by priority (P0 first) then by last modified
  return projects.sort((a, b) => {
    const priorityOrder = { 'P0': 0, 'P1': 1, 'P2': 2, 'P3': 3 };
    if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    }
    return new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime();
  });
}

export async function GET() {
  try {
    const projects = await getAllProjects();
    return NextResponse.json({ projects });
  } catch (error) {
    console.error('Error fetching projects:', error);
    return NextResponse.json(
      { error: 'Failed to fetch projects' },
      { status: 500 }
    );
  }
}

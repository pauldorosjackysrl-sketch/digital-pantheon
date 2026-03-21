// @ts-nocheck
// ============================================================================
// Template Selector - Matches projects to appropriate templates
// ============================================================================

import { supabase } from '@/lib/supabase';
import {
  type TemplateConfig,
  type TemplateSelectionResult,
  WorkflowEngineError,
} from './types';

// Default templates (used as fallback if database is unavailable)
const DEFAULT_TEMPLATES: TemplateConfig[] = [
  {
    id: 'nextjs-fullstack',
    name: 'Next.js Full Stack',
    project_type: 'nextjs',
    description: 'Full-stack Next.js application with TypeScript, Tailwind, and Supabase',
    requirements_pattern: {
      frontend: true,
      backend: true,
      database: true,
      authentication: true,
    },
    template_config: {
      structure: {
        'src/app': 'Next.js App Router pages',
        'src/components': 'React components',
        'src/lib': 'Utility functions and clients',
        'src/hooks': 'Custom React hooks',
        'src/types': 'TypeScript type definitions',
      },
      dependencies: [
        'next',
        'react',
        'react-dom',
        'typescript',
        '@supabase/supabase-js',
        '@supabase/ssr',
        'tailwindcss',
      ],
      scripts: {
        dev: 'next dev',
        build: 'next build',
        start: 'next start',
        lint: 'next lint',
      },
      env_vars: {
        'NEXT_PUBLIC_SUPABASE_URL': 'Supabase project URL',
        'NEXT_PUBLIC_SUPABASE_ANON_KEY': 'Supabase anonymous key',
      },
    },
    priority_score: 100,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'nextjs-frontend',
    name: 'Next.js Frontend Only',
    project_type: 'nextjs',
    description: 'Frontend-only Next.js application with static export',
    requirements_pattern: {
      frontend: true,
      backend: false,
      database: false,
      authentication: false,
    },
    template_config: {
      structure: {
        'src/app': 'Next.js App Router pages',
        'src/components': 'React components',
        'src/lib': 'Utility functions',
        'src/hooks': 'Custom React hooks',
      },
      dependencies: [
        'next',
        'react',
        'react-dom',
        'typescript',
        'tailwindcss',
      ],
      scripts: {
        dev: 'next dev',
        build: 'next build',
        'build:static': 'next build && next export',
        start: 'next start',
      },
      env_vars: {},
    },
    priority_score: 90,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'react-vite',
    name: 'React with Vite',
    project_type: 'react',
    description: 'Modern React application using Vite build tool',
    requirements_pattern: {
      frontend: true,
      backend: false,
      database: false,
      authentication: false,
    },
    template_config: {
      structure: {
        'src': 'Source code',
        'src/components': 'React components',
        'src/hooks': 'Custom React hooks',
        'src/types': 'TypeScript types',
      },
      dependencies: [
        'react',
        'react-dom',
        'typescript',
        'vite',
        '@vitejs/plugin-react',
      ],
      scripts: {
        dev: 'vite',
        build: 'tsc && vite build',
        preview: 'vite preview',
      },
      env_vars: {},
    },
    priority_score: 85,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'node-api',
    name: 'Node.js API Server',
    project_type: 'nodejs',
    description: 'Express.js API server with TypeScript',
    requirements_pattern: {
      frontend: false,
      backend: true,
      database: true,
      authentication: true,
    },
    template_config: {
      structure: {
        'src': 'Source code',
        'src/routes': 'API routes',
        'src/middleware': 'Express middleware',
        'src/models': 'Data models',
        'src/services': 'Business logic',
      },
      dependencies: [
        'express',
        'cors',
        'helmet',
        'dotenv',
        'typescript',
        '@types/express',
        '@types/cors',
        'ts-node',
        'nodemon',
      ],
      scripts: {
        dev: 'nodemon src/index.ts',
        build: 'tsc',
        start: 'node dist/index.js',
      },
      env_vars: {
        'PORT': 'Server port',
        'DATABASE_URL': 'Database connection string',
        'JWT_SECRET': 'JWT signing secret',
      },
    },
    priority_score: 80,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'supabase-only',
    name: 'Supabase Backend',
    project_type: 'supabase',
    description: 'Supabase project with database schemas and edge functions',
    requirements_pattern: {
      frontend: false,
      backend: true,
      database: true,
      authentication: true,
    },
    template_config: {
      structure: {
        'supabase/migrations': 'Database migrations',
        'supabase/functions': 'Edge functions',
        'supabase/seed.sql': 'Seed data',
      },
      dependencies: [
        'supabase',
      ],
      scripts: {
        'db:start': 'supabase start',
        'db:stop': 'supabase stop',
        'db:reset': 'supabase db reset',
        'db:migrate': 'supabase migration up',
        'db:push': 'supabase db push',
      },
      env_vars: {
        'SUPABASE_URL': 'Supabase project URL',
        'SUPABASE_SERVICE_KEY': 'Supabase service role key',
      },
    },
    priority_score: 75,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

/**
 * Score how well a template matches the requirements
 * @param template - The template to score
 * @param requirements - The project requirements
 * @returns Score from 0 to 100
 */
function scoreTemplate(
  template: TemplateConfig,
  requirements: Record<string, unknown>
): number {
  let score = template.priority_score;
  const pattern = template.requirements_pattern;

  // Check each requirement against the pattern
  for (const [key, value] of Object.entries(requirements)) {
    const patternValue = pattern[key];

    if (patternValue === undefined) {
      // Template doesn't specify this requirement - slight penalty
      score -= 5;
    } else if (patternValue === value) {
      // Exact match - bonus
      score += 10;
    } else {
      // Mismatch - penalty
      score -= 15;
    }
  }

  // Check for pattern requirements not in requirements
  for (const key of Object.keys(pattern)) {
    if (!(key in requirements)) {
      // Template expects something not specified - small penalty
      score -= 3;
    }
  }

  return Math.max(0, Math.min(100, score));
}

/**
 * Select the best matching template for a project
 * @param projectType - The type of project (e.g., 'nextjs', 'react', 'nodejs')
 * @param requirements - Project requirements object
 * @returns TemplateSelectionResult with the best matching template
 */
export async function selectTemplate(
  projectType: string,
  requirements: Record<string, unknown> = {}
): Promise<TemplateSelectionResult> {
  try {
    // Try to fetch templates from database
    let templates: TemplateConfig[] = [];

    try {
      const { data: dbTemplates, error } = await supabase
        .from('templates')
        .select('*')
        .eq('is_active', true)
        .eq('project_type', projectType);

      if (!error && dbTemplates) {
        templates = dbTemplates as TemplateConfig[];
      }
    } catch {
      // Fall through to default templates
    }

    // Use default templates if none found in database
    if (templates.length === 0) {
      templates = DEFAULT_TEMPLATES.filter(
        (t) => t.project_type === projectType || t.project_type === 'default'
      );
    }

    if (templates.length === 0) {
      // Return any available template as fallback
      templates = DEFAULT_TEMPLATES.filter((t) => t.is_active);

      if (templates.length === 0) {
        throw new WorkflowEngineError(
          `No templates available`,
          'NO_TEMPLATES',
          { projectType }
        );
      }
    }

    // Score all templates
    const scoredTemplates = templates.map((template) => ({
      template,
      score: scoreTemplate(template, requirements),
    }));

    // Sort by score (highest first)
    scoredTemplates.sort((a, b) => b.score - a.score);

    // Select the best match
    const bestMatch = scoredTemplates[0];

    if (bestMatch.score < 30) {
      // Low score - return alternatives
      return {
        success: true,
        template: bestMatch.template,
        alternatives: scoredTemplates.slice(1, 4).map((s) => s.template),
      };
    }

    return {
      success: true,
      template: bestMatch.template,
    };

  } catch (error) {
    if (error instanceof WorkflowEngineError) {
      return {
        success: false,
        error: error.message,
      };
    }

    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error during template selection',
    };
  }
}

/**
 * Get all available templates
 * @param projectType - Optional filter by project type
 * @returns Array of available templates
 */
export async function getAvailableTemplates(
  projectType?: string
): Promise<TemplateConfig[]> {
  try {
    // Try database first
    let query = supabase
      .from('templates')
      .select('*')
      .eq('is_active', true);

    if (projectType) {
      query = query.eq('project_type', projectType);
    }

    const { data: dbTemplates, error } = await query;

    if (!error && dbTemplates && dbTemplates.length > 0) {
      return dbTemplates as TemplateConfig[];
    }

    // Fall back to default templates
    let templates = DEFAULT_TEMPLATES.filter((t) => t.is_active);

    if (projectType) {
      templates = templates.filter(
        (t) => t.project_type === projectType || t.project_type === 'default'
      );
    }

    return templates;

  } catch {
    // Return default templates on error
    let templates = DEFAULT_TEMPLATES.filter((t) => t.is_active);

    if (projectType) {
      templates = templates.filter(
        (t) => t.project_type === projectType || t.project_type === 'default'
      );
    }

    return templates;
  }
}

/**
 * Get template by ID
 * @param templateId - The template ID
 * @returns The template or null if not found
 */
export async function getTemplateById(templateId: string): Promise<TemplateConfig | null> {
  try {
    const { data, error } = await supabase
      .from('templates')
      .select('*')
      .eq('id', templateId)
      .single();

    if (!error && data) {
      return data as TemplateConfig;
    }

    // Fall back to defaults
    return DEFAULT_TEMPLATES.find((t) => t.id === templateId) || null;

  } catch {
    return DEFAULT_TEMPLATES.find((t) => t.id === templateId) || null;
  }
}

/**
 * Validate that a template exists and is active
 * @param templateId - The template ID
 * @returns True if valid
 */
export async function validateTemplate(templateId: string): Promise<boolean> {
  const template = await getTemplateById(templateId);
  return template !== null && template.is_active;
}

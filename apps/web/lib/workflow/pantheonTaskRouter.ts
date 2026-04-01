// ============================================================================
// Pantheon Task Router - Aligns task allocation with Pantheon Doctrine
// ============================================================================
// Pantheon Doctrine:
// - Offerings -> Blessed -> Forging -> Trials -> Judgment -> Ascended
// - Explicit project path required
// - Zeus orchestrates, specialists execute
// - Dashboard tasks system is canonical user-facing pipeline
// ============================================================================

import { createServerSupabase } from '@/lib/db/server';
import type { Task, Subtask } from '@/types/tasks';

// Agent routing configuration based on Pantheon archetypes
export const pantheonAgentRouting = {
  // Olympian Council - Primary orchestrators and domain experts
  zeus: {
    archetype: 'orchestrator',
    domain: 'orchestration',
    capabilities: ['architecture', 'multi-file', 'complex-build', 'delegation'],
    routing: 'auto-analyze-and-delegate',
    description: 'Complex builds, multi-file changes, architecture decisions',
  },
  athena: {
    archetype: 'security',
    domain: 'security',
    capabilities: ['security-audit', 'threat-analysis', 'defensive-architecture', 'testing'],
    routing: 'security-first',
    description: 'Security audits, threat analysis, defensive architecture',
  },
  hephaestus: {
    archetype: 'infrastructure',
    domain: 'infrastructure',
    capabilities: ['ci-cd', 'deployment', 'automation', 'devops', 'backend', 'database'],
    routing: 'infrastructure-specialist',
    description: 'CI/CD, servers, deployments, automation',
  },
  aphrodite: {
    archetype: 'design',
    domain: 'design',
    capabilities: ['ui-ux', 'visual-design', 'user-experience', 'css', 'styling'],
    routing: 'design-specialist',
    description: 'UI/UX design, visual identity, user experience',
  },
  apollo: {
    archetype: 'implementation',
    domain: 'implementation',
    capabilities: ['coding', 'implementation', 'performance', 'optimization', 'refactoring'],
    routing: 'implementation-specialist',
    description: 'Code implementation, performance optimization',
  },
  hermes: {
    archetype: 'research',
    domain: 'research',
    capabilities: ['research', 'investigation', 'analysis', 'discovery'],
    routing: 'research-specialist',
    description: 'Information gathering, market research, competitive analysis',
  },
  thoth: {
    archetype: 'documentation',
    domain: 'documentation',
    capabilities: ['documentation', 'knowledge-base', 'reports', 'wiki'],
    routing: 'documentation-specialist',
    description: 'Knowledge bases, reports, wikis, documentation',
  },

  // Specialist Division
  talos: {
    archetype: 'qa',
    domain: 'quality-assurance',
    capabilities: ['code-review', 'testing', 'standards', 'certification'],
    routing: 'qa-gatekeeper',
    description: 'Code review, testing, standards enforcement',
    stage: 'Trials', // Talos owns the Trials stage
  },
  argus: {
    archetype: 'monitoring',
    domain: 'monitoring',
    capabilities: ['monitoring', 'alerts', 'logging', 'health-checks', 'observability'],
    routing: 'monitoring-specialist',
    description: 'System monitoring, alerts, logging, health checks',
  },
  daedalus: {
    archetype: 'architecture',
    domain: 'systems',
    capabilities: ['low-level-systems', 'performance', 'technical-architecture'],
    routing: 'architecture-specialist',
    description: 'Low-level systems, performance, technical architecture',
  },
  prometheus: {
    archetype: 'planning',
    domain: 'planning',
    capabilities: ['roadmapping', 'forecasting', 'risk-assessment', 'prediction'],
    routing: 'planning-specialist',
    description: 'Roadmapping, forecasting, risk assessment',
  },
  heimdall: {
    archetype: 'gateway',
    domain: 'access-control',
    capabilities: ['authentication', 'authorization', 'api-gateway', 'access-control'],
    routing: 'gateway-specialist',
    description: 'Authentication, authorization, API gateways',
  },
  helios: {
    archetype: 'analytics',
    domain: 'analytics',
    capabilities: ['dashboards', 'metrics', 'data-visualization', 'reporting'],
    routing: 'analytics-specialist',
    description: 'Dashboards, metrics, data visualization',
  },
  heracles: {
    archetype: 'heavy-lifting',
    domain: 'processing',
    capabilities: ['migrations', 'data-processing', 'batch-jobs', 'large-scale'],
    routing: 'heavy-processing',
    description: 'Large-scale migrations, data processing, batch jobs',
  },
  minerva: {
    archetype: 'strategy',
    domain: 'strategy',
    capabilities: ['business-analysis', 'market-strategy', 'competitive-intelligence'],
    routing: 'strategy-specialist',
    description: 'Business analysis, market strategy, competitive intelligence',
  },
  vulcan: {
    archetype: 'refactoring',
    domain: 'refactoring',
    capabilities: ['refactoring', 'legacy-modernization', 'breaking-changes'],
    routing: 'refactoring-specialist',
    description: 'Refactoring, legacy modernization, breaking changes',
  },
  fortuna: {
    archetype: 'risk',
    domain: 'risk',
    capabilities: ['ab-testing', 'probabilistic-models', 'risk-analysis'],
    routing: 'risk-specialist',
    description: 'A/B testing, probabilistic models, risk analysis',
  },
  plutus: {
    archetype: 'cost',
    domain: 'cost',
    capabilities: ['cost-optimization', 'resource-management', 'budgeting'],
    routing: 'cost-specialist',
    description: 'Cost optimization, resource management, budgeting',
  },
} as const;

export type PantheonAgentId = keyof typeof pantheonAgentRouting;

// Stage ownership mapping - who owns each stage
export const stageOwnership = {
  inbox: { owner: 'hermes', description: 'Receipt and initial categorization' },
  assigned: { owner: 'apollo', description: 'Divine blessing and preparation' },
  in_progress: { owner: 'hephaestus', description: 'Active crafting and forging' },
  testing: { owner: 'talos', description: 'Quality trials and validation' },
  review: { owner: 'athena', description: 'Wisdom and judgment' },
  done: { owner: 'zeus', description: 'Ascension and completion' },
} as const;

// Task-to-agent matching based on content analysis
export function matchTaskToAgent(
  title: string,
  description: string,
  preferredAgent?: string
): { agent: PantheonAgentId; confidence: number; reason: string } {
  const fullText = (title + ' ' + description).toLowerCase();

  // If preferred agent specified, use it with high confidence
  if (preferredAgent && preferredAgent.toLowerCase() in pantheonAgentRouting) {
    return {
      agent: preferredAgent.toLowerCase() as PantheonAgentId,
      confidence: 1.0,
      reason: 'Explicitly requested by user',
    };
  }

  // Keyword-based matching
  const matches: Array<{ agent: PantheonAgentId; score: number; reason: string }> = [];

  // Security patterns -> Athena
  if (/(security|auth|login|permission|token|vulnerability|encrypt|hash|csrf|xss|sql.inj)/i.test(fullText)) {
    matches.push({ agent: 'athena', score: 0.95, reason: 'Security-related keywords detected' });
  }

  // Design/UI patterns -> Aphrodite
  if (/(design|ui|ux|css|styling|layout|visual|color|theme|icon|button|modal|card)/i.test(fullText)) {
    matches.push({ agent: 'aphrodite', score: 0.9, reason: 'UI/UX design keywords detected' });
  }

  // Infrastructure patterns -> Hephaestus
  if (/(infrastructure|ci.cd|deploy|server|docker|kubernetes|aws|gcp|azure|database|db|api|backend)/i.test(fullText)) {
    matches.push({ agent: 'hephaestus', score: 0.9, reason: 'Infrastructure/DevOps keywords detected' });
  }

  // Performance patterns -> Apollo
  if (/(performance|optimize|speed|slow|lag|cache|memory|cpu|render|bundle)/i.test(fullText)) {
    matches.push({ agent: 'apollo', score: 0.9, reason: 'Performance optimization keywords detected' });
  }

  // Documentation patterns -> Thoth
  if (/(document|readme|comment|explain|guide|tutorial|wiki|knowledge)/i.test(fullText)) {
    matches.push({ agent: 'thoth', score: 0.95, reason: 'Documentation keywords detected' });
  }

  // Research patterns -> Hermes
  if (/(research|investigate|analyze|find|discover|survey|compare|evaluate)/i.test(fullText)) {
    matches.push({ agent: 'hermes', score: 0.85, reason: 'Research keywords detected' });
  }

  // Testing patterns -> Talos (but only if explicit)
  if (/(test|spec|jest|vitest|cypress|playwright|unit.test|integration.test|e2e)/i.test(fullText)) {
    matches.push({ agent: 'talos', score: 0.9, reason: 'Testing keywords detected' });
  }

  // Monitoring patterns -> Argus
  if (/(monitor|alert|log|metric|observability|grafana|prometheus|datadog)/i.test(fullText)) {
    matches.push({ agent: 'argus', score: 0.9, reason: 'Monitoring keywords detected' });
  }

  // Architecture patterns -> Daedalus
  if (/(architecture|system.design|scalability|microservice|pattern|refactor.structure)/i.test(fullText)) {
    matches.push({ agent: 'daedalus', score: 0.85, reason: 'Architecture keywords detected' });
  }

  // Heavy processing -> Heracles
  if (/(migration|batch|processing|large.scale|import|export|transform.data)/i.test(fullText)) {
    matches.push({ agent: 'heracles', score: 0.9, reason: 'Heavy processing keywords detected' });
  }

  // Default to Zeus for orchestration if complex or unclear
  if (matches.length === 0 || fullText.length > 200) {
    return {
      agent: 'zeus',
      confidence: matches.length === 0 ? 0.7 : 0.6,
      reason: matches.length === 0
        ? 'No specific domain detected - delegating to orchestrator'
        : 'Complex task requiring multi-domain coordination',
    };
  }

  // Return highest scoring match
  matches.sort((a, b) => b.score - a.score);
  const best = matches[0];
  return {
    agent: best.agent,
    confidence: best.score,
    reason: best.reason,
  };
}

// Validate that a task has required project path
export function validateProjectPath(projectPath: string | null | undefined): {
  valid: boolean;
  error?: string;
  normalized?: string;
} {
  if (!projectPath || !projectPath.trim()) {
    return {
      valid: false,
      error: 'Project path is required. All tasks must target a specific project context.',
    };
  }

  const normalized = projectPath.trim();

  if (!normalized.startsWith('/data/repos/')) {
    return {
      valid: false,
      error: 'Project path must be under /data/repos/',
    };
  }

  return {
    valid: true,
    normalized,
  };
}

// Build execution context for a task
export function buildExecutionContext(
  task: Task,
  subtasks: Subtask[]
): {
  projectPath: string;
  agent: PantheonAgentId;
  stage: string;
  context: string;
  dependencies: string[];
} {
  const projectPath = task.metadata?.project || '/data/repos/pantheon/';
  const agent = (task.assignee?.toLowerCase() as PantheonAgentId) || 'zeus';
  const stage = task.status;

  // Build execution context string
  const contextLines = [
    `Task: ${task.title}`,
    `Stage: ${stage}`,
    `Project: ${projectPath}`,
    `Agent: ${agent}`,
  ];

  if (subtasks.length > 0) {
    contextLines.push(`Subtasks: ${subtasks.length}`);
    const completed = subtasks.filter(s => s.status === 'completed').length;
    contextLines.push(`Progress: ${completed}/${subtasks.length} completed`);
  }

  return {
    projectPath,
    agent,
    stage,
    context: contextLines.join('\n'),
    dependencies: subtasks.filter(s => s.status !== 'completed').map(s => s.id),
  };
}

// Record task execution attempt
export async function recordExecutionAttempt(
  taskId: string,
  agentId: string,
  success: boolean,
  error?: string
): Promise<void> {
  try {
    const supabase = createServerSupabase();

    const { data: task } = await supabase
      .from('tasks')
      .select('metadata')
      .eq('id', taskId)
      .single();

    const metadata = (task?.metadata as Record<string, unknown>) || {};
    const attempts = ((metadata.executionAttempts as number) || 0) + 1;

    await supabase
      .from('tasks')
      .update({
        metadata: {
          ...metadata,
          executionAttempts: attempts,
          lastExecutionAt: new Date().toISOString(),
          lastExecutionError: success ? undefined : error,
          lastExecutionSuccess: success,
          lastExecutionAgent: agentId,
        },
      })
      .eq('id', taskId);

    // Log activity
    await supabase.from('task_activities').insert({
      task_id: taskId,
      agent_id: agentId,
      action: success ? 'executed' : 'execution_failed',
      message: success
        ? `Task executed successfully by ${agentId}`
        : `Task execution failed: ${error || 'Unknown error'}`,
      metadata: { success, error, attemptNumber: attempts },
    });
  } catch (err) {
    console.error('Failed to record execution attempt:', err);
  }
}

// Get routing recommendation for a task
export async function getRoutingRecommendation(
  taskId: string
): Promise<{
  recommendedAgent: PantheonAgentId;
  confidence: number;
  reason: string;
  alternatives: Array<{ agent: PantheonAgentId; confidence: number }>;
}> {
  try {
    const supabase = createServerSupabase();

    const { data: task } = await supabase
      .from('tasks')
      .select('*')
      .eq('id', taskId)
      .single();

    if (!task) {
      return {
        recommendedAgent: 'zeus',
        confidence: 0.5,
        reason: 'Task not found - defaulting to orchestrator',
        alternatives: [],
      };
    }

    const match = matchTaskToAgent(task.title, task.description || '');

    // Build alternatives (other agents with some confidence)
    const alternatives: Array<{ agent: PantheonAgentId; confidence: number }> = [];
    for (const [agentId, config] of Object.entries(pantheonAgentRouting)) {
      if (agentId !== match.agent) {
        const altMatch = matchTaskToAgent(task.title, task.description || '', agentId);
        if (altMatch.confidence > 0.5) {
          alternatives.push({ agent: agentId as PantheonAgentId, confidence: altMatch.confidence });
        }
      }
    }

    alternatives.sort((a, b) => b.confidence - a.confidence);

    return {
      recommendedAgent: match.agent,
      confidence: match.confidence,
      reason: match.reason,
      alternatives: alternatives.slice(0, 3),
    };
  } catch (err) {
    console.error('Failed to get routing recommendation:', err);
    return {
      recommendedAgent: 'zeus',
      confidence: 0.5,
      reason: 'Error in routing analysis - defaulting to orchestrator',
      alternatives: [],
    };
  }
}

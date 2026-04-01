import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/db/server';
import { keywordAgentMap } from '@/types/tasks';
import { spawnAgent } from '@/lib/openclaw';
import type { Task } from '@/types/tasks';
import {
  pantheonAgentRouting,
  matchTaskToAgent,
  validateProjectPath,
  recordExecutionAttempt,
  type PantheonAgentId,
} from '@/lib/workflow/pantheonTaskRouter';

// Status mapping: UI status → DB status
// Preserves all 6 stages of divine workflow
const uiToDbStatus: Record<string, string> = {
  inbox: 'backlog',        // Offerings
  assigned: 'todo',        // Blessed
  in_progress: 'in_progress',  // Forging
  testing: 'testing',      // Trials (DISTINCT from review)
  review: 'review',        // Judgment
  done: 'done',            // Ascended
};

// Status mapping: DB status → UI status
const dbToUiStatus: Record<string, string> = {
  backlog: 'inbox',
  todo: 'assigned',
  in_progress: 'in_progress',
  testing: 'testing',      // Trials
  review: 'review',        // Judgment
  done: 'done',
};

// Zeus Task Analysis - Uses Pantheon routing for intelligent task breakdown
async function zeusAnalyzeTask(
  title: string,
  description: string,
  project: string | null
): Promise<Array<{ agent: string; title: string; description: string; reason: string; confidence: number }>> {
  const fullText = (title + ' ' + description).toLowerCase();
  const analyses: Array<{ agent: string; title: string; description: string; reason: string; confidence: number }> = [];

  // Project context to prepend to descriptions
  const projectContext = project
    ? `\n\n**PROJECT CONTEXT:**\nYou are working on: ${project}\nAll file paths, changes, and operations should be relative to this project directory.\n`
    : '';

  // Use Pantheon routing for primary agent matching
  const routing = matchTaskToAgent(title, description);

  // Get agent configuration
  const agentConfig = pantheonAgentRouting[routing.agent as PantheonAgentId];

  // Create primary subtask based on routing recommendation
  const primaryTitle = `[${routing.agent.toUpperCase()}] ${title.slice(0, 60)}`;
  const primaryDesc = `**${agentConfig?.archetype.toUpperCase() || 'TASK'} ASSIGNMENT**\n\n` +
    `**Original Request:**\n${description}\n\n` +
    `**Routing Reason:** ${routing.reason}\n` +
    `**Confidence:** ${Math.round(routing.confidence * 100)}%\n\n` +
    `**Your Task:**\n` +
    `1. Analyze the requirements for: ${agentConfig?.description || 'general implementation'}\n` +
    `2. Plan your approach within the project constraints\n` +
    `3. Execute the implementation\n` +
    `4. Report completion and any blockers\n\n` +
    `**Domain Expertise:** ${agentConfig?.domain || 'general'}\n` +
    `**Capabilities:** ${agentConfig?.capabilities.join(', ') || 'general execution'}\n\n` +
    `**Output Required:**\n` +
    `- Implementation summary\n` +
    `- Files changed\n` +
    `- Verification steps` +
    projectContext;

  analyses.push({
    agent: routing.agent,
    title: primaryTitle,
    description: primaryDesc,
    reason: routing.reason,
    confidence: routing.confidence,
  });

  // Add secondary agents for complex tasks
  if (routing.confidence < 0.8 || fullText.length > 300) {
    // Security check for complex tasks
    if (/\b(security|auth|login|permission|token|private)\b/i.test(fullText)) {
      analyses.push({
        agent: 'athena',
        title: `[SECURITY-AUDIT] ${title.slice(0, 50)}`,
        description: `**SECURITY REVIEW**\n\nReview the implementation by ${routing.agent} for security implications:\n1. Check authentication/authorization gaps\n2. Verify data exposure risks\n3. Validate input sanitization\n4. Review secret/token handling\n\n**Output:** Security assessment and recommendations`,
        reason: 'Security review required for complex authentication tasks',
        confidence: 0.85,
      });
    }

    // QA check for complex tasks
    if (!routing.agent.includes('talos')) {
      analyses.push({
        agent: 'talos',
        title: `[QA-REVIEW] ${title.slice(0, 50)}`,
        description: `**QUALITY ASSURANCE**\n\nReview the implementation by ${routing.agent}:\n1. Verify functionality meets requirements\n2. Check code quality and standards\n3. Run applicable tests\n4. Validate edge cases\n\n**Output:** QA report with approval or rejection`,
        reason: 'QA validation required for complex implementations',
        confidence: 0.75,
      });
    }
  }

  return analyses;
}

// Analyze task description for keywords and spawn subtasks
async function analyzeAndOrchestrate(
  taskId: string,
  title: string,
  description: string,
  priority: string,
  project: string | null,
  supabase: ReturnType<typeof createServerSupabase>
): Promise<Array<{ id: string; title: string; assignee: string; status: string; confidence: number }>> {
  const fullText = (title + ' ' + description).toLowerCase();
  const detectedKeywords: string[] = [];
  const spawnedSubtasks: Array<{ id: string; title: string; assignee: string; status: string; confidence: number }> = [];

  // First, have Zeus analyze the task and create detailed breakdowns
  const zeusAnalyses = await zeusAnalyzeTask(title, description, project);

  // Create subtasks based on Zeus analysis
  for (const analysis of zeusAnalyses) {
    // Create subtask in database
    const { data: subtask, error } = await supabase
      .from('tasks')
      .insert({
        title: analysis.title,
        description: analysis.description,
        assignee: analysis.agent,
        status: 'in_progress',
        priority: priority as 'low' | 'medium' | 'high' | 'critical',
        created_by: 'zeus',
        parent_task_id: taskId,
        metadata: {
          zeusAnalyzed: true,
          reason: analysis.reason,
          originalTitle: title,
          project: project,
          orchestrated: true,
          orchestrationType: 'zeus',
          orchestratedAt: new Date().toISOString(),
          routingConfidence: analysis.confidence,
        },
      })
      .select()
      .single();

    if (error) {
      console.error('Failed to create subtask for ' + analysis.agent + ':', error);
      continue;
    }

    // Add to spawned subtasks list
    if (subtask) {
      spawnedSubtasks.push({
        id: subtask.id,
        title: subtask.title,
        assignee: analysis.agent,
        status: 'in_progress',
        confidence: analysis.confidence,
      });

      // Log activity
      await supabase.from('task_activities').insert({
        task_id: taskId,
        agent_id: 'zeus',
        action: 'assigned',
        message: `Zeus analyzed and assigned to ${analysis.agent}: ${analysis.reason} (${Math.round(analysis.confidence * 100)}% confidence)`,
        metadata: { agent: analysis.agent, reason: analysis.reason, subtaskId: subtask.id, confidence: analysis.confidence },
      });

      // Try to spawn the agent with the detailed description (non-blocking)
      const spawnPrompt = project
        ? `You are working on: ${project}\n\n${analysis.description}`
        : analysis.description;
      spawnAgent(analysis.agent, spawnPrompt).then(spawnResult => {
        if (spawnResult.success) {
          console.log('Agent spawned:', analysis.agent);
          // Record execution attempt
          recordExecutionAttempt(subtask.id, analysis.agent, true);
        } else {
          console.log('Agent spawn failed:', analysis.agent, spawnResult.message);
          recordExecutionAttempt(subtask.id, analysis.agent, false, spawnResult.message);
        }
      }).catch(error => {
        console.error('Failed to spawn ' + analysis.agent + ':', error);
        recordExecutionAttempt(subtask.id, analysis.agent, false, error instanceof Error ? error.message : 'Unknown error');
      });
    }
  }

  // Also check for simple keyword matches as backup (only for agents not already assigned)
  for (const [keyword, config] of Object.entries(keywordAgentMap) as [string, { agent: string; icon: string; description: string }][]) {
    // Skip if we already have this agent from analysis
    const alreadySpawned = spawnedSubtasks.some(st => st.assignee === config.agent);
    if (alreadySpawned) continue;

    if (fullText.includes(keyword)) {
      detectedKeywords.push(keyword);

      // Create subtask in database
      const { data: subtask, error } = await supabase
        .from('tasks')
        .insert({
          title: config.icon + ' ' + config.description + ' for: ' + title,
          description: 'Auto-generated subtask based on keyword "' + keyword + '" in task description.',
          assignee: config.agent,
          status: 'in_progress',
          priority: priority as 'low' | 'medium' | 'high' | 'critical',
          created_by: 'zeus',
          parent_task_id: taskId,
          metadata: { keyword, autoSpawned: true, orchestrated: true },
        })
        .select()
        .single();

      if (error) {
        console.error('Failed to create subtask for ' + config.agent + ':', error);
        continue;
      }

      // Try to spawn the agent
      try {
        const projectContext = project ? `You are working on: ${project}\n\n` : '';
        const promptText = projectContext + 'Subtask for "' + title + '": ' + description + '\n\nFocus area: ' + config.description + ' (keyword: ' + keyword + ')';
        const spawnResult = await spawnAgent(config.agent, promptText);

        if (spawnResult.success && subtask) {
          spawnedSubtasks.push({
            id: subtask.id,
            title: subtask.title,
            assignee: config.agent,
            status: 'in_progress',
            confidence: 0.6, // Lower confidence for keyword-based matches
          });

          // Log activity
          await supabase.from('task_activities').insert({
            task_id: taskId,
            agent_id: 'zeus',
            action: 'assigned',
            message: 'Auto-assigned to ' + config.agent + ' based on keyword "' + keyword + '"',
            metadata: { keyword, subtaskId: subtask.id },
          });

          // Record success
          recordExecutionAttempt(subtask.id, config.agent, true);
        }
      } catch (error) {
        console.error('Failed to spawn ' + config.agent + ':', error);
        recordExecutionAttempt(subtask.id, config.agent, false, error instanceof Error ? error.message : 'Unknown error');
      }
    }
  }

  // Update parent task metadata with orchestration info
  await supabase
    .from('tasks')
    .update({
      metadata: {
        orchestrated: true,
        orchestrationType: 'zeus',
        keywords: detectedKeywords.length > 0 ? detectedKeywords : zeusAnalyses.map(a => a.agent),
        orchestratedAt: new Date().toISOString(),
        subtaskCount: spawnedSubtasks.length,
        spawnedAgents: spawnedSubtasks.map(st => st.assignee),
        avgConfidence: spawnedSubtasks.length > 0
          ? spawnedSubtasks.reduce((acc, st) => acc + st.confidence, 0) / spawnedSubtasks.length
          : 0,
      },
      status: 'todo', // Move to assigned/Blessed
    })
    .eq('id', taskId);

  return spawnedSubtasks;
}

// Stale task detection criteria
const STALE_DAYS = 7;
const TEST_TASK_PATTERNS = ['test', 'demo', 'fake', 'sample', 'dummy', 'trial'];

function isStaleTask(task: { title: string; status: string; updated_at: string }): boolean {
  // Check if task title matches test patterns
  const titleLower = task.title.toLowerCase();
  const isTestTask = TEST_TASK_PATTERNS.some(pattern => titleLower.includes(pattern));
  
  // Check if task is old (not updated in STALE_DAYS)
  const updatedAt = new Date(task.updated_at);
  const staleThreshold = new Date();
  staleThreshold.setDate(staleThreshold.getDate() - STALE_DAYS);
  const isOld = updatedAt < staleThreshold;
  
  // Task is stale if: (test task AND old) OR (in non-terminal state for too long)
  const nonTerminalStates = ['backlog', 'todo', 'in_progress', 'testing'];
  const stuckInProgress = nonTerminalStates.includes(task.status) && isOld;
  
  return (isTestTask && isOld) || stuckInProgress;
}

// GET /api/tasks - List all tasks
export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const supabase = createServerSupabase();
    
    // Check for includeStale query parameter
    const { searchParams } = new URL(request.url);
    const includeStale = searchParams.get('includeStale') === 'true';
    
    // Fetch all tasks with their subtasks
    const { data: tasks, error } = await supabase
      .from('tasks')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Supabase error fetching tasks:', error);
      return NextResponse.json(
        { success: false, message: 'Failed to fetch tasks from database' },
        { status: 500 }
      );
    }

    // Filter out stale tasks unless explicitly requested
    const filteredTasks = includeStale 
      ? tasks 
      : tasks?.filter(t => !isStaleTask(t)) || [];
    
    // Log stale task detection for audit purposes
    const allStaleTasks = tasks?.filter(t => isStaleTask(t)) || [];
    const staleTasks = allStaleTasks;
    if (staleTasks.length > 0) {
      console.log(`[Task Audit] Detected ${staleTasks.length} stale tasks (includeStale=${includeStale}):`);
      staleTasks.forEach(t => console.log(`  - [${t.status}] ${t.title.substring(0, 50)}... (updated: ${t.updated_at})`));
    }

    // Separate parent tasks and subtasks
    const parentTasks = filteredTasks?.filter(t => !t.parent_task_id) || [];
    const childTasks = filteredTasks?.filter(t => t.parent_task_id) || [];

    // Build subtasks map by parent task
    const subtasksByTask: Record<string, Array<{
      id: string;
      title: string;
      description: string;
      assignee: string;
      status: string;
      priority: string;
      parentTaskId: string;
      createdAt: string;
      updatedAt?: string;
      metadata?: Record<string, unknown>;
    }>> = {};

    for (const task of parentTasks) {
      subtasksByTask[task.id] = childTasks
        .filter(st => st.parent_task_id === task.id)
        .map(st => ({
          id: st.id,
          title: st.title,
          description: st.description || '',
          assignee: st.assignee || '',
          status: dbToUiStatus[st.status] || st.status,
          priority: st.priority,
          parentTaskId: st.parent_task_id!,
          createdAt: st.created_at,
          updatedAt: st.updated_at,
          metadata: st.metadata as Record<string, unknown> | undefined,
        }));
    }

    // Map DB tasks to UI format
    const mappedTasks = parentTasks.map(task => ({
      id: task.id,
      title: task.title,
      description: task.description || '',
      assignee: task.assignee || '',
      priority: task.priority as 'urgent' | 'high' | 'medium' | 'low',
      status: (dbToUiStatus[task.status] || task.status) as 'inbox' | 'assigned' | 'in_progress' | 'testing' | 'review' | 'done',
      createdAt: task.created_at,
      updatedAt: task.updated_at,
      completedAt: task.status === 'done' ? task.updated_at : undefined,
      metadata: task.metadata as { orchestrated?: boolean; orchestrationType?: 'zeus'; keywords?: string[]; project?: string } | undefined,
    }));

    return NextResponse.json({
      success: true,
      tasks: mappedTasks,
      subtasks: subtasksByTask,
      staleCount: allStaleTasks.length,
    });
  } catch (error) {
    console.error('Error listing tasks:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to list tasks' },
      { status: 500 }
    );
  }
}

// POST /api/tasks - Create a new task
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json();
    const supabase = createServerSupabase();

    // Validate required fields
    if (!body.title?.trim()) {
      return NextResponse.json(
        { success: false, message: 'Title is required' },
        { status: 400 }
      );
    }

    if (!body.assignee) {
      return NextResponse.json(
        { success: false, message: 'Assignee is required' },
        { status: 400 }
      );
    }

    // Validate project context is provided
    const projectPath = body.project?.trim();
    if (!projectPath) {
      return NextResponse.json(
        { success: false, message: 'Project path is required. All tasks must target a specific project context.' },
        { status: 400 }
      );
    }

    // Validate project path format (must be absolute path under /data/repos/)
    if (!projectPath.startsWith('/data/repos/')) {
      return NextResponse.json(
        { success: false, message: 'Project path must be under /data/repos/' },
        { status: 400 }
      );
    }

    // Map UI priority to DB priority
    const priority = body.priority || 'medium';
    const dbPriority = priority === 'urgent' ? 'critical' : priority;
    const dbStatus = uiToDbStatus['inbox'];

    // Create the task in Supabase
    const { data: task, error } = await supabase
      .from('tasks')
      .insert({
        title: body.title.trim(),
        description: body.description?.trim() || '',
        assignee: body.assignee,
        priority: dbPriority as 'low' | 'medium' | 'high' | 'critical',
        status: dbStatus as 'backlog' | 'todo' | 'in_progress' | 'review' | 'done',
        created_by: 'user',
        metadata: {
          project: projectPath,
          assignedAt: new Date().toISOString(),
          assignedBy: 'user',
        },
      })
      .select()
      .single();

    if (error || !task) {
      console.error('Supabase error creating task:', error);
      return NextResponse.json(
        { success: false, message: error?.message || 'Failed to create task' },
        { status: 500 }
      );
    }

    // Log activity
    await supabase.from('task_activities').insert({
      task_id: task.id,
      agent_id: body.assignee,
      action: 'created',
      message: 'Task "' + body.title + '" was created and assigned to ' + body.assignee,
      metadata: { priority, assignee: body.assignee },
    });

    let spawnedSubtasks: Array<{ id: string; title: string; assignee: string; status: string }> = [];

    // If assigned to Zeus, trigger orchestration
    if (body.assignee.toLowerCase() === 'zeus') {
      spawnedSubtasks = await analyzeAndOrchestrate(
        task.id,
        body.title,
        body.description || '',
        dbPriority,
        body.project || null,
        supabase
      );
      // Note: analyzeAndOrchestrate now updates the task status to 'todo' internally
    }

    // Refresh the task to get updated metadata
    const { data: updatedTask } = await supabase
      .from('tasks')
      .select('*')
      .eq('id', task.id)
      .single();

    return NextResponse.json({
      success: true,
      task: {
        id: updatedTask?.id || task.id,
        title: updatedTask?.title || task.title,
        description: updatedTask?.description || task.description || '',
        assignee: updatedTask?.assignee || task.assignee || '',
        priority: priority as 'urgent' | 'high' | 'medium' | 'low',
        status: (dbToUiStatus[updatedTask?.status || task.status] || updatedTask?.status || task.status) as 'inbox' | 'assigned' | 'in_progress' | 'testing' | 'review' | 'done',
        createdAt: updatedTask?.created_at || task.created_at,
        updatedAt: updatedTask?.updated_at || task.updated_at,
        metadata: (updatedTask?.metadata || task.metadata) as Task['metadata'],
      },
      subtasks: spawnedSubtasks,
      message: spawnedSubtasks.length > 0
        ? 'Task created with ' + spawnedSubtasks.length + ' auto-generated subtasks'
        : 'Task created successfully',
    });
  } catch (error) {
    console.error('Error creating task:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to create task' },
      { status: 500 }
    );
  }
}

// Valid status transitions for the 6-stage divine workflow
const validStatusTransitions: Record<string, string[]> = {
  inbox: ['assigned', 'in_progress'],           // Offerings → Blessed/Forging
  assigned: ['in_progress', 'inbox'],           // Blessed → Forging/Offerings
  in_progress: ['testing', 'assigned'],         // Forging → Trials/Blessed
  testing: ['review', 'in_progress'],           // Trials → Judgment/Forging
  review: ['done', 'testing', 'in_progress'],   // Judgment → Ascended/Trials/Forging
  done: ['review'],                             // Ascended → Judgment (reopen)
};

// Status mapping to divine workflow stage names
const statusToStage: Record<string, string> = {
  inbox: 'Offerings',
  assigned: 'Blessed',
  in_progress: 'Forging',
  testing: 'Trials',
  review: 'Judgment',
  done: 'Ascended',
};

// Helper to build transition history entry
function buildTransitionMetadata(
  existingMetadata: Record<string, unknown> | undefined,
  fromStatus: string,
  toStatus: string,
  actor: string
): Record<string, unknown> {
  const now = new Date().toISOString();
  const transitionEntry = {
    from: fromStatus,
    to: toStatus,
    at: now,
    by: actor,
  };

  const history = (existingMetadata?.transitionHistory as Array<typeof transitionEntry>) || [];

  return {
    ...existingMetadata,
    lastTransitionAt: now,
    transitionHistory: [...history, transitionEntry],
  };
}

// PATCH /api/tasks/:id - Update a task
export async function PATCH(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);
    const taskId = searchParams.get('id');

    if (!taskId) {
      return NextResponse.json(
        { success: false, message: 'Task ID is required' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const supabase = createServerSupabase();

    // Fetch current task to get existing metadata
    const { data: currentTask, error: fetchError } = await supabase
      .from('tasks')
      .select('status, metadata, assignee')
      .eq('id', taskId)
      .single();

    if (fetchError || !currentTask) {
      return NextResponse.json(
        { success: false, message: 'Task not found' },
        { status: 404 }
      );
    }

    // If status is being updated, validate the transition
    if (body.status !== undefined && body.oldStatus !== undefined) {
      const currentStatus = body.oldStatus;
      const newStatus = body.status;
      const allowedTransitions = validStatusTransitions[currentStatus] || [];

      if (!allowedTransitions.includes(newStatus)) {
        return NextResponse.json(
          {
            success: false,
            message: `Invalid status transition: ${currentStatus} (${statusToStage[currentStatus]}) → ${newStatus} (${statusToStage[newStatus]}). Allowed: ${allowedTransitions.map(s => `${s} (${statusToStage[s]})`).join(', ')}`,
            code: 'INVALID_STATUS_TRANSITION',
            currentStage: statusToStage[currentStatus],
            targetStage: statusToStage[newStatus],
          },
          { status: 400 }
        );
      }

      // Build transition metadata
      body.metadata = buildTransitionMetadata(
        currentTask.metadata as Record<string, unknown> | undefined,
        currentStatus,
        newStatus,
        body.assignee || currentTask.assignee || 'user'
      );

      // Add stage-specific metadata
      if (newStatus === 'in_progress' && currentStatus !== 'in_progress') {
        body.metadata.startedAt = new Date().toISOString();
      }
      if (newStatus === 'done' && currentStatus !== 'done') {
        body.metadata.completedAt = new Date().toISOString();
      }
    }

    // Map UI fields to DB fields
    const updates: Record<string, unknown> = {};

    if (body.title !== undefined) updates.title = body.title;
    if (body.description !== undefined) updates.description = body.description;
    if (body.assignee !== undefined) {
      updates.assignee = body.assignee;
      // Track assignment metadata
      const assignMetadata = body.metadata || (currentTask.metadata as Record<string, unknown>) || {};
      assignMetadata.assignedAt = new Date().toISOString();
      assignMetadata.assignedBy = 'user';
      body.metadata = assignMetadata;
    }
    if (body.status !== undefined) {
      updates.status = uiToDbStatus[body.status] || body.status;
    }
    if (body.priority !== undefined) {
      updates.priority = body.priority === 'urgent' ? 'critical' : body.priority;
    }
    if (body.metadata !== undefined) {
      updates.metadata = body.metadata;
    }

    const { data: task, error } = await supabase
      .from('tasks')
      .update(updates)
      .eq('id', taskId)
      .select()
      .single();

    if (error || !task) {
      return NextResponse.json(
        { success: false, message: error?.message || 'Task not found' },
        { status: error ? 500 : 404 }
      );
    }

    // Log status change activity
    if (body.status) {
      await supabase.from('task_activities').insert({
        task_id: taskId,
        agent_id: body.assignee || task.assignee || 'user',
        action: 'status_changed',
        message: `Status changed from ${statusToStage[body.oldStatus]} to ${statusToStage[body.status]}`,
        metadata: {
          newStatus: body.status,
          oldStatus: body.oldStatus,
          newStage: statusToStage[body.status],
          oldStage: statusToStage[body.oldStatus],
        },
      });
    }

    return NextResponse.json({
      success: true,
      task: {
        id: task.id,
        title: task.title,
        description: task.description || '',
        assignee: task.assignee || '',
        priority: task.priority === 'critical' ? 'urgent' : task.priority as 'high' | 'medium' | 'low',
        status: (dbToUiStatus[task.status] || task.status) as 'inbox' | 'assigned' | 'in_progress' | 'testing' | 'review' | 'done',
        createdAt: task.created_at,
        updatedAt: task.updated_at,
        metadata: task.metadata as Task['metadata'],
      },
    });
  } catch (error) {
    console.error('Error updating task:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to update task' },
      { status: 500 }
    );
  }
}

// DELETE /api/tasks/:id - Delete a task
export async function DELETE(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);
    const taskId = searchParams.get('id');
    
    if (!taskId) {
      return NextResponse.json(
        { success: false, message: 'Task ID is required' },
        { status: 400 }
      );
    }

    const supabase = createServerSupabase();

    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', taskId);

    if (error) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Task deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting task:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to delete task' },
      { status: 500 }
    );
  }
}

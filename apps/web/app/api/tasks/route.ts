import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/db/server';
import { keywordAgentMap } from '@/types/tasks';
import { spawnAgent } from '@/lib/openclaw';

// Status mapping: UI status → DB status
const uiToDbStatus: Record<string, string> = {
  inbox: 'backlog',
  assigned: 'todo',
  in_progress: 'in_progress',
  testing: 'review',
  review: 'review',
  done: 'done',
};

// Status mapping: DB status → UI status
const dbToUiStatus: Record<string, string> = {
  backlog: 'inbox',
  todo: 'assigned',
  in_progress: 'in_progress',
  review: 'review',
  done: 'done',
};

// Zeus Task Analysis - Breaks down vague tasks into detailed subtasks
async function zeusAnalyzeTask(
  title: string,
  description: string,
  project: string | null
): Promise<Array<{ agent: string; title: string; description: string; reason: string }>> {
  const fullText = (title + ' ' + description).toLowerCase();
  const analyses: Array<{ agent: string; title: string; description: string; reason: string }> = [];
  
  // Project context to prepend to descriptions
  const projectContext = project 
    ? `\n\n**PROJECT CONTEXT:**\nYou are working on: ${project}\nAll file paths, changes, and operations should be relative to this project directory.\n`
    : '';

  // Performance/Optimization issues
  if (fullText.includes('lag') || fullText.includes('slow') || fullText.includes('stutter') || fullText.includes('performance') || fullText.includes('scroll')) {
    const perfTitle = '[PERF] ' + title.slice(0, 50);
    const perfDesc = '**Problem Analysis:**\n' + description + '\n\n' +
      '**Your Task:**\n' +
      '1. Inspect the component for performance bottlenecks\n' +
      '2. Identify the root cause: React re-renders, Framer Motion, expensive CSS effects (blur/backdrop-filter, shadows, gradients), image rendering, sticky elements, or scroll-linked calculations\n' +
      '3. Optimize using CSS transforms and opacity over layout-triggering properties\n' +
      '4. Keep the same visual design and behavior\n' +
      '5. Test on mobile/low-end devices\n\n' +
      '**Output Required:**\n' +
      '- Brief diagnosis (what was causing lag)\n' +
      '- List of exact optimizations applied\n' +
      '- Final refactored code';
    
    analyses.push({
      agent: 'apollo',
      title: perfTitle,
      description: perfDesc,
      reason: 'Performance issues require systematic analysis and optimization'
    });
  }

  // UI/Design issues
  if (fullText.includes('modal') || fullText.includes('ui') || fullText.includes('design') || fullText.includes('style') || fullText.includes('css') || fullText.includes('layout')) {
    const uiTitle = '[UI] ' + title.slice(0, 50);
    const uiDesc = '**Design Issue:**\n' + description + '\n\n' +
      '**Your Task:**\n' +
      '1. Analyze the current UI/UX problem\n' +
      '2. Fix visual issues while maintaining the divine/greek temple aesthetic\n' +
      '3. Ensure responsive behavior across mobile/desktop\n' +
      '4. Check accessibility (contrast, focus states)\n' +
      '5. Fix any animation/transitions that feel broken\n\n' +
      '**Output Required:**\n' +
      '- Problem diagnosis\n' +
      '- Design changes made\n' +
      '- Updated component code';
    
    analyses.push({
      agent: 'aphrodite',
      title: uiTitle,
      description: uiDesc,
      reason: 'UI/UX issues need design-focused fixes'
    });
  }

  // Database/Backend issues
  if (fullText.includes('database') || fullText.includes('api') || fullText.includes('backend') || fullText.includes('server') || fullText.includes('supabase') || fullText.includes('sql')) {
    const backendTitle = '[BACKEND] ' + title.slice(0, 50);
    const backendDesc = '**Backend Issue:**\n' + description + '\n\n' +
      '**Your Task:**\n' +
      '1. Analyze the database/API structure\n' +
      '2. Fix data flow issues\n' +
      '3. Optimize queries if needed\n' +
      '4. Ensure proper error handling\n' +
      '5. Add necessary migrations if schema changes required\n\n' +
      '**Output Required:**\n' +
      '- Root cause analysis\n' +
      '- Fix implementation\n' +
      '- Any migration files needed';
    
    analyses.push({
      agent: 'hephaestus',
      title: backendTitle,
      description: backendDesc,
      reason: 'Backend/database issues need infrastructure expertise'
    });
  }

  // Security issues
  if (fullText.includes('security') || fullText.includes('auth') || fullText.includes('login') || fullText.includes('permission') || fullText.includes('private') || fullText.includes('token')) {
    const securityTitle = '[SECURITY] ' + title.slice(0, 50);
    const securityDesc = '**Security Concern:**\n' + description + '\n\n' +
      '**Your Task:**\n' +
      '1. Audit the security implications\n' +
      '2. Check for authentication/authorization gaps, data exposure risks, input validation, secret/token handling\n' +
      '3. Implement secure fixes\n' +
      '4. Document security decisions\n\n' +
      '**Output Required:**\n' +
      '- Security analysis\n' +
      '- Vulnerabilities found (if any)\n' +
      '- Fixes applied';
    
    analyses.push({
      agent: 'athena',
      title: securityTitle,
      description: securityDesc,
      reason: 'Security issues require careful auditing'
    });
  }

  // Documentation
  if (fullText.includes('document') || fullText.includes('readme') || fullText.includes('comment') || fullText.includes('explain')) {
    const docsTitle = '[DOCS] ' + title.slice(0, 50);
    const docsDesc = '**Documentation Need:**\n' + description + '\n\n' +
      '**Your Task:**\n' +
      '1. Create clear, comprehensive documentation\n' +
      '2. Include what the feature/fix does, how to use it, configuration needed, examples\n' +
      '3. Update relevant README files\n' +
      '4. Add inline code comments where helpful\n\n' +
      '**Output Required:**\n' +
      '- Documentation written\n' +
      '- Updated files list' +
      projectContext;
    
    analyses.push({
      agent: 'thoth',
      title: docsTitle,
      description: docsDesc,
      reason: 'Documentation ensures knowledge is preserved'
    });
  }

  // If no specific patterns matched, create a general analysis task
  if (analyses.length === 0) {
    const analyzeTitle = '[ANALYZE] ' + title.slice(0, 50);
    const analyzeDesc = '**Task Analysis Required:**\n' + description + '\n\n' +
      '**Your Task:**\n' +
      '1. Analyze this request thoroughly\n' +
      '2. Determine what needs to be done\n' +
      '3. Break it into actionable subtasks\n' +
      '4. Identify which agents should handle each part\n' +
      '5. Delegate to appropriate specialists\n\n' +
      '**Output Required:**\n' +
      '- Analysis of the request\n' +
      '- Breakdown of subtasks\n' +
      '- Delegation plan' +
      projectContext;
    
    analyses.push({
      agent: 'zeus',
      title: analyzeTitle,
      description: analyzeDesc,
      reason: 'Complex tasks need initial analysis before delegation'
    });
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
): Promise<Array<{ id: string; title: string; assignee: string; status: string }>> {
  const fullText = (title + ' ' + description).toLowerCase();
  const detectedKeywords: string[] = [];
  const spawnedSubtasks: Array<{ id: string; title: string; assignee: string; status: string }> = [];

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
      });

      // Log activity
      await supabase.from('task_activities').insert({
        task_id: taskId,
        agent_id: 'zeus',
        action: 'assigned',
        message: 'Zeus analyzed and assigned to ' + analysis.agent + ': ' + analysis.reason,
        metadata: { agent: analysis.agent, reason: analysis.reason, subtaskId: subtask.id },
      });

      // Try to spawn the agent with the detailed description (non-blocking)
      const spawnPrompt = project 
        ? `You are working on: ${project}\n\n${analysis.description}`
        : analysis.description;
      spawnAgent(analysis.agent, spawnPrompt).then(spawnResult => {
        if (spawnResult.success) {
          console.log('Agent spawned:', analysis.agent);
        } else {
          console.log('Agent spawn failed:', analysis.agent, spawnResult.message);
        }
      }).catch(error => {
        console.error('Failed to spawn ' + analysis.agent + ':', error);
      });
    }
  }

  // Also check for simple keyword matches as backup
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
          metadata: { keyword, autoSpawned: true },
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
          });

          // Log activity
          await supabase.from('task_activities').insert({
            task_id: taskId,
            agent_id: 'zeus',
            action: 'assigned',
            message: 'Auto-assigned to ' + config.agent + ' based on keyword "' + keyword + '"',
            metadata: { keyword, subtaskId: subtask.id },
          });
        }
      } catch (error) {
        console.error('Failed to spawn ' + config.agent + ':', error);
      }
    }
  }

  // Update parent task metadata
  if (detectedKeywords.length > 0) {
    await supabase
      .from('tasks')
      .update({
        metadata: { orchestrated: true, orchestrationType: 'zeus', keywords: detectedKeywords },
      })
      .eq('id', taskId);
  }

  return spawnedSubtasks;
}

// GET /api/tasks - List all tasks
export async function GET(): Promise<NextResponse> {
  try {
    const supabase = createServerSupabase();
    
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

    // Separate parent tasks and subtasks
    const parentTasks = tasks?.filter(t => !t.parent_task_id) || [];
    const childTasks = tasks?.filter(t => t.parent_task_id) || [];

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
        metadata: { project: body.project || null },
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
      
      // Update task status to assigned
      await supabase
        .from('tasks')
        .update({ status: 'todo' })
        .eq('id', task.id);
    }

    return NextResponse.json({
      success: true,
      task: {
        id: task.id,
        title: task.title,
        description: task.description || '',
        assignee: task.assignee || '',
        priority: priority as 'urgent' | 'high' | 'medium' | 'low',
        status: 'inbox',
        createdAt: task.created_at,
        updatedAt: task.updated_at,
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

    // Map UI fields to DB fields
    const updates: Record<string, unknown> = {};
    
    if (body.title !== undefined) updates.title = body.title;
    if (body.description !== undefined) updates.description = body.description;
    if (body.assignee !== undefined) updates.assignee = body.assignee;
    if (body.status !== undefined) {
      updates.status = uiToDbStatus[body.status] || body.status;
    }
    if (body.priority !== undefined) {
      updates.priority = body.priority === 'urgent' ? 'critical' : body.priority;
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
        message: 'Status changed to ' + body.status,
        metadata: { newStatus: body.status, oldStatus: body.oldStatus },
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

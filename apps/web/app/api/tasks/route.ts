import { NextRequest, NextResponse } from 'next/server';
import { Task, Subtask, CreateTaskRequest, keywordAgentMap } from '@/types/tasks';
import { spawnAgent } from '@/lib/openclaw';

// In-memory storage (replace with database in production)
const tasks: Map<string, Task> = new Map();
const subtasks: Map<string, Subtask> = new Map();

// Generate unique ID
function generateId(): string {
  return `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

function generateSubtaskId(): string {
  return `sub_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Analyze task description for keywords and spawn subtasks
async function analyzeAndOrchestrate(
  task: Task
): Promise<Subtask[]> {
  const description = task.description.toLowerCase();
  const title = task.title.toLowerCase();
  const fullText = `${title} ${description}`;
  
  const detectedKeywords: string[] = [];
  const spawnedSubtasks: Subtask[] = [];

  // Detect keywords in the text
  for (const [keyword, config] of Object.entries(keywordAgentMap)) {
    if (fullText.includes(keyword)) {
      detectedKeywords.push(keyword);
      
      // Create subtask for this keyword
      const subtask: Subtask = {
        id: generateSubtaskId(),
        title: `${config.icon} ${config.description} for: ${task.title}`,
        description: `Auto-generated subtask based on keyword "${keyword}" in task description.`,
        assignee: config.agent,
        status: 'pending',
        priority: task.priority,
        parentTaskId: task.id,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        metadata: {
          keyword,
        },
      };

      // Try to spawn the agent
      try {
        const spawnResult = await spawnAgent(
          config.agent,
          `Subtask for "${task.title}": ${task.description}\n\nFocus area: ${config.description} (keyword: ${keyword})`
        );
        
        if (spawnResult.success) {
          subtask.status = 'in_progress';
          subtask.metadata = {
            ...subtask.metadata,
            spawnedAgentId: config.agent,
          };
        }
      } catch (error) {
        console.error(`Failed to spawn ${config.agent}:`, error);
      }

      subtasks.set(subtask.id, subtask);
      spawnedSubtasks.push(subtask);
    }
  }

  // Update task metadata
  task.metadata = {
    ...task.metadata,
    orchestrated: true,
    orchestrationType: 'zeus',
    keywords: detectedKeywords,
  };

  return spawnedSubtasks;
}

// GET /api/tasks - List all tasks
export async function GET(): Promise<NextResponse> {
  try {
    const taskList = Array.from(tasks.values());
    
    // Build subtasks map by parent task
    const subtasksByTask: Record<string, Subtask[]> = {};
    for (const task of taskList) {
      subtasksByTask[task.id] = Array.from(subtasks.values()).filter(
        (st) => st.parentTaskId === task.id
      );
    }

    return NextResponse.json({
      success: true,
      tasks: taskList,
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
    const body: CreateTaskRequest = await request.json();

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

    // Create the task
    const task: Task = {
      id: generateId(),
      title: body.title.trim(),
      description: body.description?.trim() || '',
      assignee: body.assignee,
      priority: body.priority || 'medium',
      status: 'inbox',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Store task
    tasks.set(task.id, task);

    let spawnedSubtasks: Subtask[] = [];

    // If assigned to Zeus, trigger orchestration
    if (body.assignee.toLowerCase() === 'zeus') {
      spawnedSubtasks = await analyzeAndOrchestrate(task);
      
      // Update task status
      task.status = 'assigned';
      task.updatedAt = new Date().toISOString();
    }

    return NextResponse.json({
      success: true,
      task,
      subtasks: spawnedSubtasks,
      message: spawnedSubtasks.length > 0
        ? `Task created with ${spawnedSubtasks.length} auto-generated subtasks`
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

import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/db/server';

// Stale task detection criteria
const STALE_DAYS = 7;
const TEST_TASK_PATTERNS = ['test', 'demo', 'fake', 'sample', 'dummy', 'trial', 'experiment'];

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

// POST /api/tasks/cleanup - Clean up stale tasks
export async function POST(): Promise<NextResponse> {
  try {
    const supabase = createServerSupabase();

    // Fetch all tasks to identify stale ones
    const { data: tasks, error } = await supabase
      .from('tasks')
      .select('id, title, status, updated_at');

    if (error) {
      return NextResponse.json(
        { success: false, message: 'Failed to fetch tasks: ' + error.message },
        { status: 500 }
      );
    }

    const staleTasks = tasks?.filter(isStaleTask) || [];

    if (staleTasks.length === 0) {
      return NextResponse.json({
        success: true,
        count: 0,
        message: 'No stale tasks found',
      });
    }

    // Delete stale tasks (cascade will handle subtasks via parent_task_id)
    const { error: deleteError, count } = await supabase
      .from('tasks')
      .delete()
      .in('id', staleTasks.map(t => t.id));

    if (deleteError) {
      return NextResponse.json(
        { success: false, message: 'Failed to delete stale tasks: ' + deleteError.message },
        { status: 500 }
      );
    }

    // Log cleanup activity
    for (const task of staleTasks) {
      await supabase.from('task_activities').insert({
        task_id: task.id,
        agent_id: 'system',
        action: 'deleted',
        message: `Stale task auto-deleted: ${task.title.slice(0, 50)}...`,
        metadata: { reason: 'stale_cleanup', status: task.status, updated_at: task.updated_at },
      });
    }

    return NextResponse.json({
      success: true,
      count: staleTasks.length,
      message: `Cleaned up ${staleTasks.length} stale task(s)`,
      deletedTasks: staleTasks.map(t => ({ id: t.id, title: t.title.slice(0, 50), status: t.status })),
    });
  } catch (error) {
    console.error('Error cleaning up stale tasks:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to cleanup stale tasks' },
      { status: 500 }
    );
  }
}

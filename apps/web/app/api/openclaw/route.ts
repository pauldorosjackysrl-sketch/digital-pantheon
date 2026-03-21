import { NextRequest, NextResponse } from 'next/server';
import { getAgents, getSessions, getTasks, spawnAgent } from '@/lib/openclaw';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const resource = searchParams.get('resource');
  
  try {
    switch (resource) {
      case 'agents':
        const agents = await getAgents();
        return NextResponse.json({ agents });
        
      case 'sessions':
        const sessions = await getSessions();
        return NextResponse.json({ sessions });
        
      case 'tasks':
        const tasks = await getTasks();
        return NextResponse.json({ tasks });
        
      default:
        return NextResponse.json(
          { error: 'Unknown resource. Use: agents, sessions, tasks' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('OpenClaw API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch data from OpenClaw' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, agentId, prompt } = body;
    
    switch (action) {
      case 'spawn':
        if (!agentId || !prompt) {
          return NextResponse.json(
            { error: 'Missing agentId or prompt' },
            { status: 400 }
          );
        }
        const result = await spawnAgent(agentId, prompt);
        return NextResponse.json(result);
        
      default:
        return NextResponse.json(
          { error: 'Unknown action' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('OpenClaw API error:', error);
    return NextResponse.json(
      { error: 'Failed to execute action' },
      { status: 500 }
    );
  }
}

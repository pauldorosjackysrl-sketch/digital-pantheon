import { NextRequest, NextResponse } from 'next/server';
import type { ChamberMessage, ChamberSession } from '@/app/dashboard/commander/components/types';

const sessions: ChamberSession[] = [
  {
    id: 'session-current',
    title: 'Fleet Status',
    preview: 'All systems operational.',
    updatedAt: new Date().toISOString(),
    messageCount: 2,
    unread: true,
    section: 'today',
  },
  {
    id: 'session-watch',
    title: 'Temple Watch',
    preview: 'Athena secured the perimeter.',
    updatedAt: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
    messageCount: 8,
    pinned: true,
    section: 'pinned',
  },
  {
    id: 'session-dawn',
    title: 'Dawn Dispatch',
    preview: 'Hermes delivered the relay.',
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 7).toISOString(),
    messageCount: 12,
    section: 'previous',
  },
];

const messages: ChamberMessage[] = [
  {
    id: 'welcome-1',
    sender: 'kronos',
    content: 'The fleet awaits your command.\nAll systems operational.',
    timestamp: '14:32',
  },
  {
    id: 'welcome-2',
    sender: 'user',
    content: 'Deploy Athena to scout the perimeter.',
    timestamp: '14:33',
    read: true,
  },
];

function formatTimestamp(date = new Date()) {
  return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
}

function createMessage(sender: ChamberMessage['sender'], content: string): ChamberMessage {
  return {
    id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    sender,
    content,
    timestamp: formatTimestamp(),
    read: sender === 'user',
  };
}

function updateCurrentSession(preview: string) {
  const session = sessions[0];
  session.preview = preview;
  session.updatedAt = new Date().toISOString();
  session.messageCount = messages.length;
  session.unread = false;
  return session;
}

function kronosReply(content: string) {
  const normalized = content.toLowerCase();

  if (normalized.startsWith('/status')) {
    return 'Gateway stable. Three agents stand ready, one relay is in motion, and the chamber remains under Athena’s watch.';
  }

  if (normalized.startsWith('/deploy')) {
    return 'Deployment rite acknowledged. Hephaestus is preparing the forge while Hermes carries the order through the network.';
  }

  if (normalized.startsWith('/logs')) {
    return 'The latest scrolls are intact. Prometheus reports no critical omens in the observatory.';
  }

  if (normalized.startsWith('/spawn')) {
    return 'The summoning sigil is etched. Name the divine agent and I will open the chamber gates.';
  }

  if (normalized.includes('athena')) {
    return 'Athena moves to the perimeter now. Defensive wards are rising across the outer ring.';
  }

  if (normalized.includes('hermes')) {
    return 'Hermes has taken the message. Expect rapid relay across every corridor of the temple.';
  }

  if (normalized.includes('zeus')) {
    return 'Zeus has been informed. Command authority now echoes through the upper hall.';
  }

  return 'Your command is recorded in the annals of the chamber. Kronos stands ready for the next decree.';
}

export async function GET() {
  return NextResponse.json({
    sessions,
    messages,
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (body.action === 'message') {
      if (!body.content || typeof body.content !== 'string') {
        return NextResponse.json({ error: 'Missing command content' }, { status: 400 });
      }

      const userMessage = createMessage('user', body.content.trim());
      const reply = createMessage('kronos', kronosReply(body.content.trim()));
      messages.push(userMessage, reply);
      const session = updateCurrentSession(reply.content);

      return NextResponse.json({
        session,
        message: reply,
      });
    }

    if (body.action === 'spawn') {
      const agentId = typeof body.agentId === 'string' ? body.agentId : 'agent';
      const label = agentId.charAt(0).toUpperCase() + agentId.slice(1);
      const message = createMessage('system', `${label} has been summoned to the chamber. The rite is underway.`);
      messages.push(message);
      const session = updateCurrentSession(message.content);

      return NextResponse.json({
        session,
        message,
      });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error) {
    console.error('Commander API error:', error);
    return NextResponse.json({ error: 'Failed to process chamber request' }, { status: 500 });
  }
}

import { getAgents, spawnAgent as invokeSpawnAgent } from '@/lib/openclaw';

export type CommanderRole = 'kronos' | 'user' | 'system';

export type CommanderMessage = {
  id: string;
  role: CommanderRole;
  author: string;
  avatar: string;
  content: string;
  createdAt: string;
  status?: 'sent' | 'delivered' | 'processing';
};

export type CommanderSession = {
  id: string;
  title: string;
  preview: string;
  updatedAt: string;
  messageCount: number;
  pinned?: boolean;
  unread?: boolean;
};

type SendMessageResult = {
  userMessage: CommanderMessage;
  kronosMessages: CommanderMessage[];
};

const now = () => new Date().toISOString();

const sessionId = 'current-chamber';

const messages: CommanderMessage[] = [
  {
    id: crypto.randomUUID(),
    role: 'kronos',
    author: 'Kronos',
    avatar: '⏳',
    content: 'The Chamber of Time is open. Speak, and the pantheon will answer.',
    createdAt: now(),
    status: 'delivered',
  },
  {
    id: crypto.randomUUID(),
    role: 'kronos',
    author: 'Kronos',
    avatar: '⏳',
    content: 'Try /status for fleet readiness, /spawn zeus to invoke command, or /deploy to issue a field order.',
    createdAt: now(),
    status: 'delivered',
  },
];

function createMessage(
  role: CommanderRole,
  content: string,
  author: string,
  avatar: string,
  status: CommanderMessage['status'] = 'delivered',
): CommanderMessage {
  return {
    id: crypto.randomUUID(),
    role,
    author,
    avatar,
    content,
    createdAt: now(),
    status,
  };
}

function pushMessage(message: CommanderMessage) {
  messages.push(message);
}

function buildSessions(): CommanderSession[] {
  const latest = messages[messages.length - 1];
  const updatedAt = latest?.createdAt ?? now();
  const preview = latest?.content ?? 'The chamber awaits your first command.';

  return [
    {
      id: sessionId,
      title: 'Fleet Readiness',
      preview,
      updatedAt,
      messageCount: messages.length,
      pinned: true,
    },
    {
      id: 'temporal-watch',
      title: 'Temporal Watch',
      preview: 'Archived omens from prior command cycles.',
      updatedAt,
      messageCount: 7,
    },
    {
      id: 'divine-orders',
      title: 'Divine Orders',
      preview: 'Deployment directives and spawn records.',
      updatedAt,
      messageCount: 12,
      unread: true,
    },
  ];
}

async function handleSlashCommand(rawContent: string): Promise<CommanderMessage[]> {
  const trimmed = rawContent.trim();
  const [command, ...rest] = trimmed.split(/\s+/);
  const args = rest.join(' ').trim();

  switch (command.toLowerCase()) {
    case '/status': {
      const agents = await getAgents();
      const activeAgents = agents.filter((agent) => agent.enabled).length;
      const workingAgents = agents.filter((agent) => agent.status === 'working');
      const activeNames = workingAgents.slice(0, 4).map((agent) => agent.name).join(', ');

      return [
        createMessage(
          'kronos',
          activeAgents > 0
            ? `Gateway connected. ${activeAgents} agents answer the call${activeNames ? `: ${activeNames}.` : '.'}`
            : 'The gateway is silent. No agents are answering the call.',
          'Kronos',
          '⏳',
        ),
      ];
    }
    case '/spawn': {
      const [agentId = '', ...promptParts] = args.split(/\s+/);
      const prompt = promptParts.join(' ').trim() || `Report to the Commander's Chamber and await orders.`;

      if (!agentId) {
        return [
          createMessage('kronos', 'Name the agent to invoke. Example: /spawn zeus Review fleet strategy.', 'Kronos', '⏳'),
        ];
      }

      const spawnResult = await invokeSpawnAgent(agentId.toLowerCase(), prompt);
      return [
        createMessage(
          'kronos',
          spawnResult.success
            ? `${agentId} has been summoned. ${spawnResult.message}`
            : `The ritual faltered while invoking ${agentId}. ${spawnResult.message}`,
          'Kronos',
          '⏳',
        ),
      ];
    }
    case '/deploy': {
      return [
        createMessage(
          'kronos',
          args
            ? `Deployment order sealed: ${args}`
            : 'State the deployment objective after /deploy so the chamber can record it.',
          'Kronos',
          '⏳',
        ),
      ];
    }
    default: {
      return [
        createMessage(
          'kronos',
          `Unknown command ${command}. Available directives: /spawn, /status, /deploy.`,
          'Kronos',
          '⏳',
        ),
      ];
    }
  }
}

export async function getCommanderState() {
  const agents = await getAgents();
  const activeAgents = agents.filter((agent) => agent.enabled).length;

  return {
    sessionId,
    messages: [...messages],
    sessions: buildSessions(),
    wsReady: true,
    activeAgents,
    gatewayStatus: activeAgents > 0 ? 'connected' : 'degraded',
    lastSyncAt: now(),
  };
}

export async function sendCommanderMessage(content: string): Promise<SendMessageResult> {
  const userMessage = createMessage('user', content, 'You', '👑', 'sent');
  pushMessage(userMessage);

  const kronosMessages = content.trim().startsWith('/')
    ? await handleSlashCommand(content)
    : [
        createMessage(
          'kronos',
          `Chronicle received: ${content.trim() || 'Silence'}. The chamber stands ready for your next order.`,
          'Kronos',
          '⏳',
        ),
      ];

  kronosMessages.forEach(pushMessage);

  return { userMessage, kronosMessages };
}

export async function quickSpawnCommanderAgent(agentId: string, prompt?: string) {
  const normalizedAgentId = agentId.trim().toLowerCase();
  const spawnPrompt = prompt?.trim() || `Proceed to the Commander's Chamber and await immediate orders.`;
  const spawnResult = await invokeSpawnAgent(normalizedAgentId, spawnPrompt);

  const kronosMessage = createMessage(
    'kronos',
    spawnResult.success
      ? `${normalizedAgentId} answers the summon. ${spawnResult.message}`
      : `The chamber could not summon ${normalizedAgentId}. ${spawnResult.message}`,
    'Kronos',
    '⏳',
  );

  pushMessage(
    createMessage(
      'system',
      `Spawn request issued for ${normalizedAgentId}.`,
      'Chamber',
      '⚡',
    ),
  );
  pushMessage(kronosMessage);

  return { success: spawnResult.success, message: kronosMessage };
}

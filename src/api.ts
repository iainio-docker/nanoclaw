import http from 'http';

import {
  getAllChats,
  getAllRegisteredGroups,
  getAllSessions,
  getAllTasks,
} from './db.js';
import { nanoclawEvents } from './events.js';
import { logger } from './logger.js';

const BRIDGE_PORT = 3002;
const UI_ORIGIN = 'http://localhost:3001';

const sseClients = new Set<http.ServerResponse>();

function corsHeaders(origin: string | undefined) {
  const allowed = origin === UI_ORIGIN ? UI_ORIGIN : UI_ORIGIN;
  return {
    'Access-Control-Allow-Origin': allowed,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}

function writeJson(res: http.ServerResponse, status: number, data: unknown) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json',
    ...corsHeaders(undefined),
  });
  res.end(body);
}

function broadcastEvent(event: unknown) {
  const data = `data: ${JSON.stringify(event)}\n\n`;
  for (const client of sseClients) {
    try {
      client.write(data);
    } catch {
      sseClients.delete(client);
    }
  }
}

// Re-broadcast all nanoclawEvents to SSE clients
nanoclawEvents.on('event', broadcastEvent);

function handleHealth(res: http.ServerResponse) {
  const groups = getAllRegisteredGroups();
  const sessions = getAllSessions();
  writeJson(res, 200, {
    ok: true,
    groups: Object.keys(groups).length,
    sessions: Object.keys(sessions).length,
  });
}

function handleState(res: http.ServerResponse) {
  const groups = getAllRegisteredGroups();
  const tasks = getAllTasks();
  const sessions = getAllSessions();
  const chats = getAllChats();

  const summary = {
    groupCount: Object.keys(groups).length,
    activeSessionCount: Object.keys(sessions).length,
    taskCount: tasks.length,
    groups: Object.values(groups).map((g) => ({
      folder: g.folder,
      name: g.name,
      isMain: g.isMain ?? false,
      hasSession: g.folder in sessions,
    })),
    tasks: tasks.slice(0, 10).map((t) => ({
      id: t.id,
      group: t.group_folder,
      prompt: t.prompt.slice(0, 100),
      schedule_type: t.schedule_type,
      schedule_value: t.schedule_value,
      status: t.status,
      next_run: t.next_run,
    })),
    recentActivity: chats.slice(-5).map((c) => ({
      name: c.name,
      chatJid: c.jid,
    })),
  };
  writeJson(res, 200, summary);
}

function handleSse(req: http.IncomingMessage, res: http.ServerResponse) {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
    ...corsHeaders(req.headers['origin'] as string | undefined),
  });
  // Flush headers
  res.write(':\n\n');

  sseClients.add(res);
  logger.debug({ totalClients: sseClients.size }, 'SSE client connected');

  req.on('close', () => {
    sseClients.delete(res);
    logger.debug({ totalClients: sseClients.size }, 'SSE client disconnected');
  });

  // Keep-alive ping every 30s
  const ping = setInterval(() => {
    try {
      res.write(': ping\n\n');
    } catch {
      sseClients.delete(res);
      clearInterval(ping);
    }
  }, 30_000);

  req.on('close', () => clearInterval(ping));
}

async function readBody(req: http.IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => (body += chunk));
    req.on('end', () => resolve(body));
    req.on('error', reject);
  });
}

function handleAction(req: http.IncomingMessage, res: http.ServerResponse) {
  readBody(req)
    .then((body) => {
      let parsed: unknown;
      try {
        parsed = JSON.parse(body);
      } catch {
        writeJson(res, 400, { error: 'Invalid JSON' });
        return;
      }
      logger.info({ action: parsed }, 'Bridge action received (stub)');
      writeJson(res, 200, { ok: true, received: parsed });
    })
    .catch((err) => {
      writeJson(res, 500, { error: String(err) });
    });
}

// Chat POST handler — injected at startup by index.ts
let chatHandler: ((body: string) => Promise<string>) | null = null;

export function registerChatHandler(
  fn: (body: string) => Promise<string>,
): void {
  chatHandler = fn;
}

function handleChat(req: http.IncomingMessage, res: http.ServerResponse) {
  readBody(req)
    .then(async (body) => {
      if (!chatHandler) {
        writeJson(res, 503, { error: 'Chat handler not registered yet' });
        return;
      }
      const result = await chatHandler(body);
      writeJson(res, 200, { response: result });
    })
    .catch((err) => {
      writeJson(res, 500, { error: String(err) });
    });
}

export function startBridge(): void {
  const server = http.createServer(
    (req: http.IncomingMessage, res: http.ServerResponse) => {
      const url = req.url ?? '/';
      const method = req.method ?? 'GET';

      // CORS preflight
      if (method === 'OPTIONS') {
        res.writeHead(204, corsHeaders(req.headers['origin'] as string | undefined));
        res.end();
        return;
      }

      if (method === 'GET' && url === '/health') return handleHealth(res);
      if (method === 'GET' && url === '/state') return handleState(res);
      if (method === 'GET' && url === '/events') return handleSse(req, res);
      if (method === 'POST' && url === '/chat') return handleChat(req, res);
      if (method === 'POST' && url === '/action') return handleAction(req, res);

      writeJson(res, 404, { error: 'Not found' });
    },
  );

  server.listen(BRIDGE_PORT, () => {
    logger.info({ port: BRIDGE_PORT }, 'Nanoclaw bridge listening');
  });

  server.on('error', (err) => {
    logger.error({ err }, 'Bridge server error');
  });
}

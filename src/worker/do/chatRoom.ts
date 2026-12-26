import type { WorkerBindings } from '../types';

export interface RoomMessageRecord {
  id: string;
  threadId: string;
  senderId: string;
  senderName: string;
  text: string;
  createdAt: string;
}

/**
 * SQLite-backed Durable Object for realtime ManoReferida chat threads.
 * Uses WebSocket Hibernation API + embedded SQLite persistence.
 */
export class ChatRoomDurableObject {
  private readonly state: DurableObjectState;
  private readonly env: WorkerBindings;
  private initialized = false;

  constructor(state: DurableObjectState, env: WorkerBindings) {
    this.state = state;
    this.env = env;
  }

  private ensureSchema(): void {
    if (this.initialized) return;
    this.state.storage.sql.exec(`
      CREATE TABLE IF NOT EXISTS room_messages (
        id TEXT PRIMARY KEY,
        thread_id TEXT NOT NULL,
        sender_id TEXT NOT NULL,
        sender_name TEXT NOT NULL,
        text TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_room_messages_created ON room_messages(created_at);
    `);
    this.initialized = true;
  }

  private listMessages(limit = 50): RoomMessageRecord[] {
    this.ensureSchema();
    const cursor = this.state.storage.sql.exec(
      `SELECT id, thread_id, sender_id, sender_name, text, created_at
       FROM room_messages
       ORDER BY created_at DESC
       LIMIT ?`,
      limit
    );
    const rows = cursor.toArray().map((r) => ({
      id: String(r.id ?? ''),
      threadId: String(r.thread_id ?? ''),
      senderId: String(r.sender_id ?? ''),
      senderName: String(r.sender_name ?? ''),
      text: String(r.text ?? ''),
      createdAt: String(r.created_at ?? ''),
    }));
    return rows.reverse();
  }

  private saveAndBroadcast(input: {
    threadId: string;
    senderId: string;
    senderName: string;
    text: string;
  }): RoomMessageRecord {
    this.ensureSchema();
    const record: RoomMessageRecord = {
      id: `msg-${crypto.randomUUID()}`,
      threadId: input.threadId,
      senderId: input.senderId,
      senderName: input.senderName,
      text: input.text.trim(),
      createdAt: new Date().toISOString(),
    };

    this.state.storage.sql.exec(
      `INSERT INTO room_messages (id, thread_id, sender_id, sender_name, text, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      record.id,
      record.threadId,
      record.senderId,
      record.senderName,
      record.text,
      record.createdAt
    );

    const frame = JSON.stringify({ type: 'message', message: record });
    for (const peer of this.state.getWebSockets()) {
      try {
        peer.send(frame);
      } catch {
        // Ignore closed sockets during fan-out
      }
    }

    return record;
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname.endsWith('/health')) {
      return Response.json({
        ok: true,
        durableObject: 'ChatRoomDurableObject',
        env: this.env.APP_ENV ?? 'development',
      });
    }

    if (request.headers.get('Upgrade')?.toLowerCase() === 'websocket') {
      const pair = new WebSocketPair();
      const [client, server] = Object.values(pair);
      this.state.acceptWebSocket(server);
      try {
        const history = this.listMessages(50);
        server.send(JSON.stringify({ type: 'history', messages: history }));
      } catch {
        // Non-fatal if history frame cannot be sent immediately
      }
      return new Response(null, { status: 101, webSocket: client } as ResponseInit);
    }

    if (request.method === 'GET' && url.pathname.endsWith('/history')) {
      const limit = Math.min(100, Math.max(1, Number(url.searchParams.get('limit') ?? '50') || 50));
      return Response.json({ ok: true, messages: this.listMessages(limit) });
    }

    if (request.method === 'POST' && url.pathname.endsWith('/messages')) {
      const body = (await request.json().catch(() => ({}))) as {
        threadId?: string;
        senderId?: string;
        senderName?: string;
        text?: string;
      };
      if (!body.text?.trim()) {
        return Response.json({ ok: false, error: 'El mensaje no puede estar vacío.' }, { status: 400 });
      }
      const message = this.saveAndBroadcast({
        threadId: body.threadId ?? 'default',
        senderId: body.senderId ?? 'anon',
        senderName: body.senderName ?? 'Usuario',
        text: body.text,
      });
      return Response.json({ ok: true, message }, { status: 201 });
    }

    return Response.json({ ok: true, status: 'ready' });
  }

  async webSocketMessage(_ws: WebSocket, raw: string | ArrayBuffer): Promise<void> {
    const textPayload = typeof raw === 'string' ? raw : new TextDecoder().decode(raw);
    try {
      const parsed = JSON.parse(textPayload) as {
        type?: string;
        threadId?: string;
        senderId?: string;
        senderName?: string;
        text?: string;
      };
      if (parsed.type === 'ping') return;
      if (!parsed.text?.trim()) return;
      this.saveAndBroadcast({
        threadId: parsed.threadId ?? 'default',
        senderId: parsed.senderId ?? 'anon',
        senderName: parsed.senderName ?? 'Usuario',
        text: parsed.text,
      });
    } catch {
      // Ignore malformed JSON frames
    }
  }

  async webSocketClose(ws: WebSocket, code: number, reason: string): Promise<void> {
    try {
      ws.close(code, reason);
    } catch {
      // Already closed
    }
  }
}

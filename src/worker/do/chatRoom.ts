import type { WorkerBindings } from '../types';

/**
 * SQLite-backed Durable Object for realtime ManoReferida chat threads.
 * Uses WebSocket Hibernation API; full persistence & auth wiring lands in T6.
 */
export class ChatRoomDurableObject {
  private readonly state: DurableObjectState;
  private readonly env: WorkerBindings;

  constructor(state: DurableObjectState, env: WorkerBindings) {
    this.state = state;
    this.env = env;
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
      return new Response(null, { status: 101, webSocket: client });
    }

    return Response.json({ ok: true, status: 'ready' });
  }

  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer): Promise<void> {
    const payload = typeof message === 'string' ? message : new TextDecoder().decode(message);
    for (const peer of this.state.getWebSockets()) {
      if (peer !== ws) {
        try {
          peer.send(payload);
        } catch {
          // Ignore closed sockets during broadcast
        }
      }
    }
  }

  async webSocketClose(ws: WebSocket, code: number, reason: string): Promise<void> {
    try {
      ws.close(code, reason);
    } catch {
      // Socket already closed
    }
  }
}

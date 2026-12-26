import { Hono } from 'hono';
import type { AppEnv } from '../types';

export const chatRoutes = new Hono<AppEnv>();

chatRoutes.get('/threads/:threadId/ws', async (c) => {
  const threadId = c.req.param('threadId');
  if (!c.env?.CHAT_ROOMS) {
    return c.json({ ok: false, error: 'CHAT_ROOMS Durable Object no configurado.' }, 503);
  }
  const stub = c.env.CHAT_ROOMS.get(c.env.CHAT_ROOMS.idFromName(threadId));
  return stub.fetch(c.req.raw);
});

chatRoutes.get('/threads/:threadId/messages', async (c) => {
  const threadId = c.req.param('threadId');
  const limit = c.req.query('limit') ?? '50';

  if (c.env?.CHAT_ROOMS) {
    const stub = c.env.CHAT_ROOMS.get(c.env.CHAT_ROOMS.idFromName(threadId));
    const res = await stub.fetch(new Request(`https://chat-room.internal/history?limit=${limit}`));
    return new Response(res.body, { status: res.status, headers: res.headers });
  }

  return c.json({ ok: true, threadId, messages: [] });
});

chatRoutes.post('/threads/:threadId/messages', async (c) => {
  const threadId = c.req.param('threadId');
  const body = (await c.req.json().catch(() => ({}))) as {
    senderId?: string;
    senderName?: string;
    text?: string;
  };

  const text = (body.text ?? '').trim();
  if (!text) {
    return c.json({ ok: false, error: 'El mensaje no puede estar vacío.' }, 400);
  }
  if (text.length > 2000) {
    return c.json({ ok: false, error: 'El mensaje supera el límite de 2000 caracteres.' }, 400);
  }

  const user = c.get('user');
  const senderId = user?.id ?? body.senderId ?? 'demo-user';
  const senderName = user?.fullName ?? body.senderName ?? 'Familia Demo';

  if (c.env?.CHAT_ROOMS) {
    const stub = c.env.CHAT_ROOMS.get(c.env.CHAT_ROOMS.idFromName(threadId));
    const doRes = await stub.fetch(
      new Request('https://chat-room.internal/messages', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ threadId, senderId, senderName, text }),
      })
    );
    return new Response(doRes.body, { status: doRes.status, headers: doRes.headers });
  }

  // Fallback for local/unit-test environments without DO binding
  return c.json(
    {
      ok: true,
      message: {
        id: `msg-${crypto.randomUUID()}`,
        threadId,
        senderId,
        senderName,
        text,
        createdAt: new Date().toISOString(),
      },
    },
    201
  );
});

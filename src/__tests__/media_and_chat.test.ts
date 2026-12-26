import { describe, expect, it } from 'vitest';
import { app } from '../worker/index';
import type { WorkerBindings } from '../worker/types';

function createMockR2Bucket() {
  const store = new Map<string, { body: ArrayBuffer; contentType: string }>();
  return {
    async put(
      key: string,
      value: ArrayBuffer,
      opts?: { httpMetadata?: { contentType?: string } }
    ) {
      store.set(key, {
        body: value,
        contentType: opts?.httpMetadata?.contentType ?? 'application/octet-stream',
      });
    },
    async get(key: string) {
      const hit = store.get(key);
      if (!hit) return null;
      return {
        body: hit.body,
        httpMetadata: { contentType: hit.contentType },
        httpEtag: '"mock-etag"',
      };
    },
    async delete(key: string) {
      store.delete(key);
    },
  } as unknown as R2Bucket;
}

describe('T3 R2 Media Pipeline (/api/media/*)', () => {
  it('rejects verify-temp uploads from hiring (family) accounts', async () => {
    const env = { MEDIA_BUCKET: createMockR2Bucket() } as unknown as WorkerBindings;
    const res = await app.request(
      '/api/media/upload',
      {
        method: 'POST',
        headers: {
          'x-media-kind': 'verify-temp',
          'x-account-mode': 'hiring',
          'content-type': 'image/jpeg',
        },
        body: new Uint8Array([1, 2, 3]),
      },
      env
    );
    expect(res.status).toBe(400);
  });

  it('enforces 1-pair free limit for before-after photos and allows worker_pro bypass', async () => {
    const env = { MEDIA_BUCKET: createMockR2Bucket() } as unknown as WorkerBindings;

    const blocked = await app.request(
      '/api/media/upload',
      {
        method: 'POST',
        headers: {
          'x-media-kind': 'before-after',
          'x-worker-id': 'w-mario',
          'x-plan-tier': 'free',
          'x-current-pair-count': '1',
          'content-type': 'image/webp',
        },
        body: new Uint8Array([10, 20, 30]),
      },
      env
    );
    expect(blocked.status).toBe(403);

    const allowedPro = await app.request(
      '/api/media/upload',
      {
        method: 'POST',
        headers: {
          'x-media-kind': 'before-after',
          'x-worker-id': 'w-mario',
          'x-plan-tier': 'worker_pro',
          'x-current-pair-count': '5',
          'content-type': 'image/webp',
        },
        body: new Uint8Array([10, 20, 30]),
      },
      env
    );
    expect(allowedPro.status).toBe(201);
    const json = (await allowedPro.json()) as { ok: boolean; url: string };
    expect(json.ok).toBe(true);

    const fetched = await app.request(json.url, { method: 'GET' }, env);
    expect(fetched.status).toBe(200);
    expect(fetched.headers.get('content-type')).toBe('image/webp');
  });
});

describe('T6 Realtime Chat API (/api/chat/*)', () => {
  it('rejects empty messages and accepts valid messages', async () => {
    const empty = await app.request('/api/chat/threads/th-1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ text: '   ' }),
    });
    expect(empty.status).toBe(400);

    const okRes = await app.request('/api/chat/threads/th-1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ text: 'Hola, ¿tienes disponibilidad mañana?', senderName: 'Eduardo' }),
    });
    expect(okRes.status).toBe(201);
    const json = (await okRes.json()) as { ok: boolean; message: { text: string } };
    expect(json.ok).toBe(true);
    expect(json.message.text).toContain('disponibilidad');
  });
});

import { describe, expect, it } from 'vitest';
import { app } from '../worker/index';

describe('Hono Edge API (/api/*)', () => {
  it('GET /api/health returns ok', async () => {
    const res = await app.request('/api/health');
    expect(res.status).toBe(200);
    const json = (await res.json()) as { ok: boolean; service: string };
    expect(json.ok).toBe(true);
    expect(json.service).toBe('manoreferida-edge');
  });

  it('GET /api/listings filters by city and type', async () => {
    const res = await app.request('/api/listings?type=services&proOnly=true');
    expect(res.status).toBe(200);
    const json = (await res.json()) as {
      tasks: unknown[];
      services: Array<{ isPro: boolean }>;
    };
    expect(json.tasks.length).toBe(0);
    expect(json.services.length).toBeGreaterThan(0);
    expect(json.services.every((s) => s.isPro)).toBe(true);
  });

  it('POST /api/verify-identity rejects hiring (family) accounts', async () => {
    const res = await app.request('/api/verify-identity', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: 'hiring' }),
    });
    expect(res.status).toBe(400);
    const json = (await res.json()) as { verified: boolean };
    expect(json.verified).toBe(false);
  });

  it('POST /api/verify-identity accepts working accounts and returns face-match verdict', async () => {
    const res = await app.request('/api/verify-identity', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: 'working', workerId: 'w-mario' }),
    });
    expect(res.status).toBe(200);
    const json = (await res.json()) as { verified: boolean; confidence: number };
    expect(json.verified).toBe(true);
    expect(json.confidence).toBeGreaterThan(0.9);
  });
});

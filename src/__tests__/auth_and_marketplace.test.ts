import { describe, expect, it } from 'vitest';
import { app } from '../worker/index';
import { signSessionToken, verifySessionToken } from '../worker/lib/session';
import type { AuthUser, WorkerBindings } from '../worker/types';

describe('T4 Web Crypto HMAC/JWT Auth (/api/auth/*)', () => {
  it('signs and verifies session JWTs and rejects tampered tokens', async () => {
    const user: AuthUser = {
      id: 'u-test-1',
      email: 'familia@manoreferida.com',
      fullName: 'Familia Test',
      initials: 'FT',
      accountMode: 'hiring',
      planTier: 'free',
      city: 'Quito · Cumbayá',
    };
    const token = await signSessionToken(user, 'super-secret-test-key-123456');
    const verified = await verifySessionToken(token, 'super-secret-test-key-123456');
    expect(verified?.id).toBe('u-test-1');
    expect(verified?.accountMode).toBe('hiring');

    const tampered = `${token.slice(0, -4)}xxxx`;
    const bad = await verifySessionToken(tampered, 'super-secret-test-key-123456');
    expect(bad).toBeNull();
  });

  it('mints HttpOnly dev session cookie in development and blocks dev-session in production', async () => {
    const devRes = await app.request(
      '/api/auth/dev-session',
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ accountMode: 'hiring', planTier: 'family_pass' }),
      },
      { APP_ENV: 'development' } as unknown as WorkerBindings
    );
    expect(devRes.status).toBe(200);
    const cookie = devRes.headers.get('set-cookie') ?? '';
    expect(cookie).toContain('mr_session=');
    expect(cookie).toContain('HttpOnly');

    const meRes = await app.request(
      '/api/auth/me',
      { headers: { cookie: cookie.split(';')[0] } },
      { APP_ENV: 'development' } as unknown as WorkerBindings
    );
    const meJson = (await meRes.json()) as { authenticated: boolean; user: AuthUser };
    expect(meJson.authenticated).toBe(true);
    expect(meJson.user.planTier).toBe('family_pass');

    const prodRes = await app.request(
      '/api/auth/dev-session',
      { method: 'POST' },
      { APP_ENV: 'production' } as unknown as WorkerBindings
    );
    expect(prodRes.status).toBe(403);
  });
});

describe('T5 Server-Side Marketplace Guardrails (/api/listings/:id & /api/quota/consume)', () => {
  it('freezes content edits after 24h for free workers while keeping Disponible hoy free', async () => {
    // s-3 is 72h old in seedData
    const blockedEdit = await app.request('/api/listings/s-3', {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ title: 'Nuevo título bloqueado', planTier: 'free' }),
    });
    expect(blockedEdit.status).toBe(403);

    const allowedToggle = await app.request('/api/listings/s-3', {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ availableToday: false, planTier: 'free' }),
    });
    expect(allowedToggle.status).toBe(200);

    const allowedProEdit = await app.request('/api/listings/s-3', {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ title: 'Editado con Maestro Pro', planTier: 'worker_pro' }),
    });
    expect(allowedProEdit.status).toBe(200);
  });

  it('enforces 10/day family quota and bypasses for family_pass', async () => {
    const maxedQuota = {
      dailyUsed: 10,
      dailyLimit: 10,
      weeklyUsed: 10,
      weeklyLimit: 25,
      viewedProfileIdsToday: ['w-1'],
      viewedProfileIdsWeek: ['w-1'],
      lastResetDay: '2026-12-26',
      lastResetWeek: '2026-12-26',
    };

    const blocked = await app.request('/api/quota/consume', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ profileId: 'w-new', planTier: 'free', quota: maxedQuota }),
    });
    expect(blocked.status).toBe(429);

    const passRes = await app.request('/api/quota/consume', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ profileId: 'w-new', planTier: 'family_pass', quota: maxedQuota }),
    });
    expect(passRes.status).toBe(200);
  });
});

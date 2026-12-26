import { Hono } from 'hono';
import { SEED_DEALS, SEED_SERVICES, SEED_TASKS, SEED_WORKERS } from '../../data/seedData';
import {
  canEditWorkerListing,
  checkAndConsumeProfileQuota,
  createInitialQuotaState,
  FREE_FAMILY_DAILY_LIMIT,
  FREE_FAMILY_WEEKLY_LIMIT,
} from '../../lib/monetization';
import type { PlanTier, QuotaState } from '../../types/marketplace';
import type { AppEnv } from '../types';

export const marketplaceRoutes = new Hono<AppEnv>();

function safeParseJson<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== 'string') return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

marketplaceRoutes.patch('/listings/:id', async (c) => {
  const id = c.req.param('id');
  const body = (await c.req.json().catch(() => ({}))) as {
    availableToday?: boolean;
    title?: string;
    summary?: string;
    priceFromUsd?: number;
    planTier?: PlanTier;
  };

  const user = c.get('user');
  const effectivePlan: PlanTier = user?.planTier ?? body.planTier ?? 'free';
  const wantsContentEdit =
    body.title !== undefined || body.summary !== undefined || body.priceFromUsd !== undefined;

  let createdAtIso: string | null = null;
  let currentAvailable = true;

  if (c.env?.DB) {
    const row = await c.env.DB.prepare(
      'SELECT id, created_at, available_today FROM listings WHERE id = ? LIMIT 1'
    )
      .bind(id)
      .first<{ id: string; created_at: string; available_today: number }>();

    if (!row) {
      return c.json({ ok: false, error: 'Publicación no encontrada.' }, 404);
    }
    createdAtIso = row.created_at.includes('T') ? row.created_at : `${row.created_at.replace(' ', 'T')}Z`;
    currentAvailable = Boolean(row.available_today);
  } else {
    const seedService = SEED_SERVICES.find((s) => s.id === id);
    if (!seedService) {
      return c.json({ ok: false, error: 'Publicación no encontrada.' }, 404);
    }
    createdAtIso = seedService.createdAtIso;
    currentAvailable = seedService.availableToday;
  }

  // Enforce 24h edit freeze on content/rate edits for free workers; Disponible hoy stays free forever
  if (wantsContentEdit) {
    const editStatus = canEditWorkerListing(createdAtIso, new Date().toISOString(), effectivePlan);
    if (!editStatus.canEdit) {
      return c.json(
        {
          ok: false,
          code: 'EDIT_WINDOW_EXPIRED',
          canToggleAvailability: true,
          error:
            'Pasaron 24 horas desde la publicación. En plan Gratis el contenido y tarifa quedan congelados (pero siempre puedes cambiar tu disponibilidad hoy). Activa Maestro Pro para editar sin límite.',
        },
        403
      );
    }
  }

  const nextAvailable = body.availableToday !== undefined ? body.availableToday : currentAvailable;

  if (c.env?.DB) {
    await c.env.DB.prepare(
      `UPDATE listings
       SET available_today = ?,
           title = COALESCE(?, title),
           summary = COALESCE(?, summary),
           price_from_usd = COALESCE(?, price_from_usd),
           updated_at = datetime('now')
       WHERE id = ?`
    )
      .bind(
        nextAvailable ? 1 : 0,
        body.title ?? null,
        body.summary ?? null,
        body.priceFromUsd ?? null,
        id
      )
      .run();
  }

  return c.json({
    ok: true,
    id,
    availableToday: nextAvailable,
    updatedContent: wantsContentEdit,
  });
});

marketplaceRoutes.get('/deals', async (c) => {
  const userId = c.get('user')?.id ?? 'u-demo-family';
  if (c.env?.DB) {
    const { results } = await c.env.DB.prepare(
      `SELECT id, title, counterparty_name, category, city, rate_text, status, kind, target_path, updated_at
       FROM deals WHERE user_id = ? ORDER BY updated_at DESC`
    )
      .bind(userId)
      .all();

    return c.json({
      deals: results.map((r) => ({
        id: String(r.id),
        title: String(r.title),
        counterpartyName: String(r.counterparty_name),
        category: String(r.category),
        city: String(r.city),
        rateText: String(r.rate_text),
        status: String(r.status),
        kind: String(r.kind),
        targetPath: String(r.target_path),
        updatedAtText: String(r.updated_at),
      })),
    });
  }

  return c.json({ deals: SEED_DEALS });
});

marketplaceRoutes.get('/notes', async (c) => {
  const userId = c.get('user')?.id ?? 'u-demo-family';
  if (!c.env?.DB) {
    return c.json({ notes: {} });
  }

  const { results } = await c.env.DB.prepare(
    'SELECT worker_id, note_text FROM private_notes WHERE user_id = ?'
  )
    .bind(userId)
    .all();

  const notes: Record<string, string> = {};
  for (const r of results) {
    notes[String(r.worker_id)] = String(r.note_text ?? '');
  }
  return c.json({ notes });
});

marketplaceRoutes.put('/notes/:workerId', async (c) => {
  const workerId = c.req.param('workerId');
  const userId = c.get('user')?.id ?? 'u-demo-family';
  const body = (await c.req.json().catch(() => ({}))) as { note?: string };
  const noteText = (body.note ?? '').slice(0, 2000);

  if (c.env?.DB) {
    await c.env.DB.prepare(
      `INSERT INTO private_notes (user_id, worker_id, note_text, updated_at)
       VALUES (?, ?, ?, datetime('now'))
       ON CONFLICT(user_id, worker_id) DO UPDATE SET
         note_text = excluded.note_text,
         updated_at = datetime('now')`
    )
      .bind(userId, workerId, noteText)
      .run();
  }

  return c.json({ ok: true, workerId, note: noteText });
});

marketplaceRoutes.post('/quota/consume', async (c) => {
  const user = c.get('user');
  const body = (await c.req.json().catch(() => ({}))) as {
    profileId?: string;
    planTier?: PlanTier;
    quota?: QuotaState;
  };

  if (!body.profileId) {
    return c.json({ ok: false, error: 'profileId requerido.' }, 400);
  }

  const userId = user?.id ?? 'u-demo-family';
  const planTier: PlanTier = user?.planTier ?? body.planTier ?? 'free';
  const todayKey = new Date().toISOString().slice(0, 10);

  let currentQuota: QuotaState = body.quota ?? createInitialQuotaState(todayKey);

  if (c.env?.DB) {
    const row = await c.env.DB.prepare(
      `SELECT daily_used, weekly_used, viewed_today_json, viewed_week_json, last_reset_day, last_reset_week
       FROM quota_counters WHERE user_id = ? LIMIT 1`
    )
      .bind(userId)
      .first<{
        daily_used: number;
        weekly_used: number;
        viewed_today_json: string;
        viewed_week_json: string;
        last_reset_day: string;
        last_reset_week: string;
      }>();

    if (row) {
      const resetDay = row.last_reset_day !== todayKey;
      currentQuota = {
        dailyUsed: resetDay ? 0 : row.daily_used,
        dailyLimit: FREE_FAMILY_DAILY_LIMIT,
        weeklyUsed: row.weekly_used,
        weeklyLimit: FREE_FAMILY_WEEKLY_LIMIT,
        viewedProfileIdsToday: resetDay ? [] : safeParseJson<string[]>(row.viewed_today_json, []),
        viewedProfileIdsWeek: safeParseJson<string[]>(row.viewed_week_json, []),
        lastResetDay: todayKey,
        lastResetWeek: row.last_reset_week,
      };
    }
  }

  const result = checkAndConsumeProfileQuota(currentQuota, planTier, body.profileId);

  if (c.env?.DB && result.charged) {
    await c.env.DB.prepare(
      `INSERT INTO quota_counters (user_id, daily_used, weekly_used, viewed_today_json, viewed_week_json, last_reset_day, last_reset_week, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))
       ON CONFLICT(user_id) DO UPDATE SET
         daily_used = excluded.daily_used,
         weekly_used = excluded.weekly_used,
         viewed_today_json = excluded.viewed_today_json,
         viewed_week_json = excluded.viewed_week_json,
         last_reset_day = excluded.last_reset_day,
         last_reset_week = excluded.last_reset_week,
         updated_at = datetime('now')`
    )
      .bind(
        userId,
        result.nextQuota.dailyUsed,
        result.nextQuota.weeklyUsed,
        JSON.stringify(result.nextQuota.viewedProfileIdsToday),
        JSON.stringify(result.nextQuota.viewedProfileIdsWeek),
        result.nextQuota.lastResetDay,
        result.nextQuota.lastResetWeek
      )
      .run();
  }

  return c.json(
    {
      ok: result.allowed,
      allowed: result.allowed,
      charged: result.charged,
      reason: result.reason,
      quota: result.nextQuota,
    },
    result.allowed ? 200 : 429
  );
});

export function getSeedFallbackCounts() {
  return {
    workers: SEED_WORKERS.length,
    tasks: SEED_TASKS.length,
    services: SEED_SERVICES.length,
  };
}

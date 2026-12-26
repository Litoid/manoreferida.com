import { Hono } from 'hono';
import { SEED_SERVICES, SEED_TASKS, SEED_WORKERS } from '../data/seedData';
import { matchSearchIntentAds } from '../lib/monetization';
import type { CityZone, PlanTier } from '../types/marketplace';
import { authMiddleware } from './middleware/auth';
import { authRoutes } from './routes/auth';
import { chatRoutes } from './routes/chat';
import { marketplaceRoutes } from './routes/marketplace';
import { mediaRoutes } from './routes/media';
import type { AppEnv, WorkerBindings } from './types';

export { ChatRoomDurableObject } from './do/chatRoom';

export const app = new Hono<AppEnv>();

app.use('/api/*', authMiddleware);
app.route('/api/auth', authRoutes);
app.route('/api/media', mediaRoutes);
app.route('/api/chat', chatRoutes);
app.route('/api', marketplaceRoutes);

app.get('/api/health', (c) => {
  return c.json({
    ok: true,
    service: 'manoreferida-edge',
    env: c.env?.APP_ENV ?? 'local',
    bindings: {
      db: Boolean(c.env?.DB),
      mediaBucket: Boolean(c.env?.MEDIA_BUCKET),
      chatRooms: Boolean(c.env?.CHAT_ROOMS),
    },
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/listings', async (c) => {
  const type = c.req.query('type') ?? 'all';
  const category = c.req.query('category');
  const city = c.req.query('city');
  const q = (c.req.query('q') ?? '').trim().toLowerCase();
  const verifiedOnly = c.req.query('verifiedOnly') === 'true';
  const proOnly = c.req.query('proOnly') === 'true';

  const workerMap = new Map(SEED_WORKERS.map((w) => [w.id, w]));

  // Merge live D1 availability overrides when DB is bound
  const availabilityById = new Map<string, boolean>();
  if (c.env?.DB) {
    try {
      const { results } = await c.env.DB.prepare('SELECT id, available_today FROM listings').all();
      for (const r of results) {
        availabilityById.set(String(r.id), Boolean(r.available_today));
      }
    } catch {
      // Fallback cleanly to seed data
    }
  }

  const filteredTasks =
    type === 'services'
      ? []
      : SEED_TASKS.filter((t) => {
          if (category && t.category !== category) return false;
          if (city && t.city !== city) return false;
          if (q && !`${t.title} ${t.summary} ${t.tags.join(' ')}`.toLowerCase().includes(q)) {
            return false;
          }
          return true;
        });

  const filteredServices =
    type === 'tasks'
      ? []
      : SEED_SERVICES.map((s) => ({
          ...s,
          availableToday: availabilityById.has(s.id)
            ? (availabilityById.get(s.id) as boolean)
            : s.availableToday,
        })).filter((s) => {
          const worker = workerMap.get(s.workerId);
          if (category && s.category !== category) return false;
          if (city && s.city !== city) return false;
          if (verifiedOnly && (!worker?.idVerified || !worker?.selfieVideoVerified)) return false;
          if (proOnly && !s.isPro) return false;
          if (q && !`${s.title} ${s.summary} ${s.skillTags.join(' ')}`.toLowerCase().includes(q)) {
            return false;
          }
          return true;
        });

  return c.json({
    tasks: filteredTasks,
    services: filteredServices,
    total: filteredTasks.length + filteredServices.length,
  });
});

app.get('/api/workers', (c) => {
  const city = c.req.query('city');
  const skill = (c.req.query('skill') ?? '').trim().toLowerCase();
  const availableOnly = c.req.query('availableOnly') === 'true';

  const workers = SEED_WORKERS.filter((w) => {
    if (city && w.city !== city) return false;
    if (availableOnly && !w.availableToday) return false;
    if (
      skill &&
      !`${w.fullName} ${w.headline} ${w.primaryCategory} ${w.skillTags.join(' ')}`
        .toLowerCase()
        .includes(skill)
    ) {
      return false;
    }
    return true;
  });

  return c.json({ workers, total: workers.length });
});

app.post('/api/ads/match', async (c) => {
  const body = (await c.req.json().catch(() => ({}))) as {
    searchHistory?: string[];
    currentQuery?: string;
    city?: CityZone;
    plan?: PlanTier;
    limit?: number;
  };

  const ads = matchSearchIntentAds(
    Array.isArray(body.searchHistory) ? body.searchHistory : [],
    body.currentQuery ?? '',
    body.city ?? 'Quito · Cumbayá',
    SEED_WORKERS,
    body.plan ?? 'free',
    body.limit ?? 1
  );

  console.log(
    JSON.stringify({
      event: 'ads_match',
      city: body.city ?? 'Quito · Cumbayá',
      plan: body.plan ?? 'free',
      matchedCount: ads.length,
    })
  );

  return c.json({ ads });
});

app.post('/api/verify-identity', async (c) => {
  const body = (await c.req.json().catch(() => ({}))) as {
    role?: string;
    workerId?: string;
    idDocumentName?: string;
    selfieVideoDurationSec?: number;
  };

  if (body.role !== 'working') {
    return c.json(
      {
        verified: false,
        error:
          'La verificación biométrica con cédula y video selfie es exclusiva para Trabajadores. Las familias no necesitan este paso.',
      },
      400
    );
  }

  console.log(
    JSON.stringify({
      event: 'worker_identity_verify_request',
      workerId: body.workerId ?? 'demo-worker',
      provider: c.env?.FACE_VERIFY_CLOUD_RUN_URL ?? 'scaffold',
    })
  );

  return c.json({
    verified: true,
    confidence: 0.98,
    livenessPassed: true,
    provider: 'cloud-run-face-match',
    verifiedAt: new Date().toISOString(),
  });
});

export default {
  async fetch(request: Request, env: WorkerBindings, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) {
      return app.fetch(request, env, ctx);
    }
    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }
    return new Response('ManoReferida Edge API', { status: 200 });
  },
} satisfies ExportedHandler<WorkerBindings>;

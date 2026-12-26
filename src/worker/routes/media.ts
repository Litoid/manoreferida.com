import { Hono } from 'hono';
import type { AccountMode, PlanTier } from '../../types/marketplace';
import type { AppEnv } from '../types';

export const FREE_BEFORE_AFTER_PAIR_LIMIT = 1;

export type MediaKind = 'intro-video' | 'before-after' | 'verify-temp';

const ALLOWED_MIME: Record<MediaKind, Set<string>> = {
  'intro-video': new Set(['video/mp4', 'video/webm', 'video/quicktime']),
  'before-after': new Set(['image/jpeg', 'image/png', 'image/webp']),
  'verify-temp': new Set(['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm']),
};

const MAX_BYTES: Record<MediaKind, number> = {
  'intro-video': 50 * 1024 * 1024,
  'before-after': 10 * 1024 * 1024,
  'verify-temp': 50 * 1024 * 1024,
};

function extFromMime(mime: string): string {
  switch (mime) {
    case 'image/jpeg':
      return 'jpg';
    case 'image/png':
      return 'png';
    case 'image/webp':
      return 'webp';
    case 'video/webm':
      return 'webm';
    case 'video/quicktime':
      return 'mov';
    default:
      return 'mp4';
  }
}

function isMediaKind(val: string | undefined): val is MediaKind {
  return val === 'intro-video' || val === 'before-after' || val === 'verify-temp';
}

export const mediaRoutes = new Hono<AppEnv>();

mediaRoutes.post('/upload', async (c) => {
  const kindHeader = c.req.header('x-media-kind');
  if (!isMediaKind(kindHeader)) {
    return c.json(
      { ok: false, error: 'Tipo de archivo inválido. Usa intro-video, before-after o verify-temp.' },
      400
    );
  }

  const workerId = (c.req.header('x-worker-id') ?? 'demo-worker').replace(/[^a-zA-Z0-9_-]/g, '');
  const accountMode = (c.req.header('x-account-mode') ?? 'working') as AccountMode;
  const planTier = (c.req.header('x-plan-tier') ?? 'free') as PlanTier;
  const contentType = (c.req.header('content-type') ?? '').split(';')[0].trim().toLowerCase();

  // Guardrail: Biometric ID + selfie verification media is strictly Worker-only
  if (kindHeader === 'verify-temp' && accountMode !== 'working') {
    return c.json(
      {
        ok: false,
        error:
          'La verificación con cédula y video selfie es exclusiva para Trabajadores. Las familias no suben documentos biométricos.',
      },
      400
    );
  }

  if (!ALLOWED_MIME[kindHeader].has(contentType)) {
    return c.json(
      {
        ok: false,
        error: `Formato no soportado (${contentType || 'desconocido'}) para ${kindHeader}.`,
      },
      415
    );
  }

  // Enforce Maestro Pro cap on Antes / Después portfolio pairs
  if (kindHeader === 'before-after' && planTier !== 'worker_pro') {
    let existingPairs = Number.parseInt(c.req.header('x-current-pair-count') ?? '0', 10) || 0;
    if (c.env?.DB && workerId) {
      try {
        const row = await c.env.DB.prepare(
          'SELECT COUNT(*) as total FROM before_after_pairs WHERE worker_id = ?'
        )
          .bind(workerId)
          .first<{ total: number }>();
        if (row && typeof row.total === 'number') {
          existingPairs = Math.max(existingPairs, row.total);
        }
      } catch {
        // Fallback to header count if DB table is not seeded yet
      }
    }

    if (existingPairs >= FREE_BEFORE_AFTER_PAIR_LIMIT) {
      return c.json(
        {
          ok: false,
          code: 'MAESTRO_PRO_REQUIRED',
          limit: FREE_BEFORE_AFTER_PAIR_LIMIT,
          error: `El plan Gratis incluye hasta ${FREE_BEFORE_AFTER_PAIR_LIMIT} par Antes / Después. Activa Maestro Pro para portafolio ilimitado.`,
        },
        403
      );
    }
  }

  const body = await c.req.arrayBuffer();
  if (body.byteLength === 0) {
    return c.json({ ok: false, error: 'El archivo está vacío.' }, 400);
  }

  if (body.byteLength > MAX_BYTES[kindHeader]) {
    return c.json(
      {
        ok: false,
        error: `Archivo demasiado grande (${body.byteLength} bytes). Límite: ${MAX_BYTES[kindHeader]} bytes.`,
      },
      413
    );
  }

  if (!c.env?.MEDIA_BUCKET) {
    return c.json({ ok: false, error: 'MEDIA_BUCKET no configurado en este entorno.' }, 503);
  }

  const ext = extFromMime(contentType);
  const key = `${kindHeader}/${workerId}/${Date.now()}-${crypto.randomUUID()}.${ext}`;

  await c.env.MEDIA_BUCKET.put(key, body, {
    httpMetadata: { contentType },
    customMetadata: {
      kind: kindHeader,
      workerId,
      uploadedAt: new Date().toISOString(),
    },
  });

  return c.json(
    {
      ok: true,
      key,
      kind: kindHeader,
      bytes: body.byteLength,
      contentType,
      url: `/api/media/object/${key}`,
    },
    201
  );
});

mediaRoutes.get('/object/*', async (c) => {
  const key = c.req.path.replace(/^\/api\/media\/object\//, '');
  if (!key || key.includes('..')) {
    return c.json({ ok: false, error: 'Clave de archivo inválida.' }, 400);
  }

  // Temporary biometric media can only be read with shared verifier secret
  if (key.startsWith('verify-temp/')) {
    const expected = c.env?.FACE_VERIFY_SHARED_SECRET;
    const provided = c.req.header('x-verify-secret');
    if (expected && provided !== expected) {
      return c.json({ ok: false, error: 'Acceso restringido a verificación temporal.' }, 403);
    }
  }

  if (!c.env?.MEDIA_BUCKET) {
    return c.json({ ok: false, error: 'MEDIA_BUCKET no configurado.' }, 503);
  }

  const obj = await c.env.MEDIA_BUCKET.get(key);
  if (!obj) {
    return c.json({ ok: false, error: 'Archivo no encontrado.' }, 404);
  }

  const headers = new Headers();
  headers.set('content-type', obj.httpMetadata?.contentType ?? 'application/octet-stream');
  headers.set(
    'cache-control',
    key.startsWith('verify-temp/') ? 'no-store' : 'public, max-age=31536000, immutable'
  );
  if (obj.httpEtag) {
    headers.set('etag', obj.httpEtag);
  }

  return new Response(obj.body as unknown as BodyInit, { status: 200, headers });
});

mediaRoutes.delete('/verify-temp/*', async (c) => {
  const key = c.req.path.replace(/^\/api\/media\//, '');
  if (!key.startsWith('verify-temp/') || key.includes('..')) {
    return c.json({ ok: false, error: 'Solo se permite borrar archivos temporales de verificación.' }, 400);
  }

  const expected = c.env?.FACE_VERIFY_SHARED_SECRET;
  const provided = c.req.header('x-verify-secret');
  if (expected && provided !== expected) {
    return c.json({ ok: false, error: 'No autorizado.' }, 403);
  }

  if (!c.env?.MEDIA_BUCKET) {
    return c.json({ ok: false, error: 'MEDIA_BUCKET no configurado.' }, 503);
  }

  await c.env.MEDIA_BUCKET.delete(key);
  return c.json({ ok: true, deleted: key });
});

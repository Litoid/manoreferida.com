import { Hono } from 'hono';
import type { AccountMode, CityZone, PlanTier } from '../../types/marketplace';
import {
  buildClearSessionCookie,
  buildSessionCookie,
  resolveSessionSecret,
  signSessionToken,
} from '../lib/session';
import type { AppEnv, AuthUser } from '../types';

export const authRoutes = new Hono<AppEnv>();

function isSecureRequest(urlStr: string): boolean {
  try {
    return new URL(urlStr).protocol === 'https:';
  } catch {
    return false;
  }
}

function makeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'MR';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

authRoutes.get('/me', (c) => {
  const user = c.get('user');
  const devSimulatorEnabled = (c.env?.APP_ENV ?? 'development') === 'development';
  return c.json({
    authenticated: Boolean(user),
    user,
    devSimulatorEnabled,
  });
});

authRoutes.post('/logout', (c) => {
  const secure = isSecureRequest(c.req.url);
  c.header('Set-Cookie', buildClearSessionCookie(secure));
  return c.json({ ok: true });
});

authRoutes.get('/google', (c) => {
  const clientId = c.env?.GOOGLE_CLIENT_ID;
  if (!clientId) {
    return c.json(
      {
        ok: false,
        error:
          'GOOGLE_CLIENT_ID no está configurado aún. Agrégalo como secret en Cloudflare Workers o usa /api/auth/dev-session en desarrollo.',
      },
      503
    );
  }

  const origin = c.env?.APP_ORIGIN || new URL(c.req.url).origin;
  const redirectUri = `${origin.replace(/\/$/, '')}/api/auth/callback`;
  const platform = c.req.query('platform') === 'android' ? 'android' : 'web';
  const state = `${platform}:${crypto.randomUUID()}`;

  const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  authUrl.searchParams.set('client_id', clientId);
  authUrl.searchParams.set('redirect_uri', redirectUri);
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('scope', 'openid email profile');
  authUrl.searchParams.set('state', state);
  authUrl.searchParams.set('prompt', 'select_account');

  return c.redirect(authUrl.toString(), 302);
});

authRoutes.get('/callback', async (c) => {
  const code = c.req.query('code');
  const state = c.req.query('state') ?? 'web:';
  const clientId = c.env?.GOOGLE_CLIENT_ID;
  const clientSecret = c.env?.GOOGLE_CLIENT_SECRET;
  const sessionSecret = resolveSessionSecret(c.env?.SESSION_SECRET, c.env?.APP_ENV);

  if (!code || !clientId || !clientSecret || !sessionSecret) {
    return c.json({ ok: false, error: 'Parámetros o credenciales OAuth incompletos.' }, 400);
  }

  const origin = c.env?.APP_ORIGIN || new URL(c.req.url).origin;
  const redirectUri = `${origin.replace(/\/$/, '')}/api/auth/callback`;

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    }),
  });

  if (!tokenRes.ok) {
    return c.json({ ok: false, error: 'No se pudo intercambiar el código de Google OAuth.' }, 502);
  }

  const tokenJson = (await tokenRes.json()) as { access_token?: string };
  if (!tokenJson.access_token) {
    return c.json({ ok: false, error: 'Respuesta OAuth sin access_token.' }, 502);
  }

  const userInfoRes = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
    headers: { Authorization: `Bearer ${tokenJson.access_token}` },
  });
  if (!userInfoRes.ok) {
    return c.json({ ok: false, error: 'No se pudo obtener el perfil de Google.' }, 502);
  }

  const profile = (await userInfoRes.json()) as {
    sub: string;
    email?: string;
    name?: string;
    picture?: string;
  };

  const fullName = profile.name?.trim() || 'Usuario ManoReferida';
  const email = profile.email?.trim() || `${profile.sub}@users.manoreferida.com`;
  const userId = `u-google-${profile.sub}`;
  const initials = makeInitials(fullName);

  // Frictionless onboarding: default to 'hiring' (family), zero biometric ID required
  let accountMode: AccountMode = 'hiring';
  let planTier: PlanTier = 'free';
  let city: CityZone = 'Quito · Cumbayá';

  if (c.env?.DB) {
    const existing = await c.env.DB.prepare(
      'SELECT id, account_mode, plan_tier, city FROM users WHERE google_sub = ? OR email = ? LIMIT 1'
    )
      .bind(profile.sub, email)
      .first<{ id: string; account_mode: AccountMode; plan_tier: PlanTier; city: CityZone }>();

    if (existing) {
      accountMode = existing.account_mode;
      planTier = existing.plan_tier;
      city = existing.city;
    } else {
      await c.env.DB.prepare(
        `INSERT INTO users (id, google_sub, email, full_name, initials, avatar_url, account_mode, plan_tier, city, email_confirmed)
         VALUES (?, ?, ?, ?, ?, ?, 'hiring', 'free', 'Quito · Cumbayá', 1)`
      )
        .bind(userId, profile.sub, email, fullName, initials, profile.picture ?? null)
        .run();
    }
  }

  const authUser: AuthUser = {
    id: userId,
    email,
    fullName,
    initials,
    accountMode,
    planTier,
    city,
  };

  const jwt = await signSessionToken(authUser, sessionSecret);
  const secure = isSecureRequest(c.req.url);
  c.header('Set-Cookie', buildSessionCookie(jwt, secure));

  if (state.startsWith('android:')) {
    return c.redirect(`com.manoreferida.app://auth/callback?token=${encodeURIComponent(jwt)}`, 302);
  }

  return c.redirect('/panel', 302);
});

authRoutes.post('/dev-session', async (c) => {
  if ((c.env?.APP_ENV ?? 'development') !== 'development') {
    return c.json(
      { ok: false, error: 'El simulador de sesión solo está disponible en desarrollo.' },
      403
    );
  }

  const body = (await c.req.json().catch(() => ({}))) as {
    accountMode?: AccountMode;
    planTier?: PlanTier;
    city?: CityZone;
    fullName?: string;
  };

  const secret = resolveSessionSecret(c.env?.SESSION_SECRET, c.env?.APP_ENV);
  if (!secret) {
    return c.json({ ok: false, error: 'SESSION_SECRET no disponible.' }, 500);
  }

  const fullName = body.fullName?.trim() || 'Familia Demo';
  const authUser: AuthUser = {
    id: 'u-demo-family',
    email: 'demo@manoreferida.com',
    fullName,
    initials: makeInitials(fullName),
    accountMode: body.accountMode ?? 'hiring',
    planTier: body.planTier ?? 'free',
    city: body.city ?? 'Quito · Cumbayá',
    isDevSimulated: true,
  };

  const jwt = await signSessionToken(authUser, secret);
  const secure = isSecureRequest(c.req.url);
  c.header('Set-Cookie', buildSessionCookie(jwt, secure));
  return c.json({ ok: true, user: authUser });
});

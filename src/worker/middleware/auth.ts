import type { MiddlewareHandler } from 'hono';
import {
  parseCookie,
  resolveSessionSecret,
  SESSION_COOKIE_NAME,
  verifySessionToken,
} from '../lib/session';
import type { AppEnv } from '../types';

export const authMiddleware: MiddlewareHandler<AppEnv> = async (c, next) => {
  const token = parseCookie(c.req.header('cookie'), SESSION_COOKIE_NAME);
  if (!token) {
    c.set('user', null);
    await next();
    return;
  }

  const secret = resolveSessionSecret(c.env?.SESSION_SECRET, c.env?.APP_ENV);
  if (!secret) {
    c.set('user', null);
    await next();
    return;
  }

  const user = await verifySessionToken(token, secret);
  c.set('user', user);
  await next();
};

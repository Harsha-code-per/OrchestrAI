// Cross-cutting request guards: security headers on every reply, and a same-origin check on state-changing requests.
import type { MiddlewareHandler } from 'hono';
import { SECURITY_HEADERS } from '../config/security-policy';
import { AppError } from '../lib/errors';
import { HTTP } from '../config/http';
import { logger } from '../lib/logger';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

export const securityHeaders: MiddlewareHandler = async (c, next) => {
  await next();
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) c.header(name, value);
};

/** True when the Origin header names the same host the request was sent to. A malformed Origin is simply not the same. */
function sameHost(origin: string, host: string | undefined): boolean {
  try {
    return new URL(origin).host === host;
  } catch (error) {
    logger.debug('unparseable Origin header', { reason: String(error) });
    return false;
  }
}

/** Browsers always send Origin on cross-site POSTs; a different or unparseable one is refused with 403. */
export const sameOrigin: MiddlewareHandler = async (c, next) => {
  const origin = c.req.header('origin');
  if (
    !SAFE_METHODS.has(c.req.method) &&
    origin !== undefined &&
    !sameHost(origin, c.req.header('host'))
  ) {
    throw new AppError(HTTP.forbidden, 'cross_origin', 'Cross-site requests are not allowed.');
  }
  await next();
};

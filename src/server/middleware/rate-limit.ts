// Fixed-window rate limit per client address. On Cloud Run the client is the last X-Forwarded-For hop,
// the one the platform's own proxy appended; earlier hops can be forged by the caller.
import type { MiddlewareHandler } from 'hono';
import { RATE_BUCKETS_MAX, RATE_LIMIT_PER_MINUTE, RATE_WINDOW_MS } from '../config/limits';
import { AppError } from '../lib/errors';
import { HTTP } from '../config/http';

interface Bucket {
  count: number;
  resetAt: number;
}

export function clientAddress(forwardedFor: string | undefined): string {
  const hops = (forwardedFor ?? '')
    .split(',')
    .map((hop) => hop.trim())
    .filter(Boolean);
  return hops.at(-1) ?? 'local';
}

export function rateLimit(now: () => number = Date.now): MiddlewareHandler {
  const buckets = new Map<string, Bucket>();
  return async (c, next) => {
    const key = clientAddress(c.req.header('x-forwarded-for'));
    const time = now();
    if (buckets.size >= RATE_BUCKETS_MAX) buckets.clear();
    const current = buckets.get(key);
    const bucket =
      !current || current.resetAt <= time ? { count: 0, resetAt: time + RATE_WINDOW_MS } : current;
    bucket.count += 1;
    buckets.set(key, bucket);
    if (bucket.count > RATE_LIMIT_PER_MINUTE) {
      c.header('Retry-After', String(Math.ceil((bucket.resetAt - time) / 1000)));
      throw new AppError(
        HTTP.tooManyRequests,
        'rate_limited',
        'Too many plans requested. Please wait a minute and try again.',
      );
    }
    await next();
  };
}

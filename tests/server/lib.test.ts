import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadEnv } from '../../src/server/config/env';
import { LruCache } from '../../src/server/lib/cache';
import { logger, setLogLevel } from '../../src/server/lib/logger';
import { clientAddress } from '../../src/server/middleware/rate-limit';

describe('LruCache', () => {
  it('evicts the least recently used key when full, and reading a key keeps it fresh', () => {
    const cache = new LruCache<number>(2, 1000);
    cache.set('a', 1);
    cache.set('b', 2);
    cache.get('a');
    cache.set('c', 3);
    expect([cache.get('a'), cache.get('b'), cache.get('c')]).toEqual([1, undefined, 3]);
  });

  it('forgets an entry once its time to live has passed', () => {
    let now = 0;
    const cache = new LruCache<string>(5, 100, () => now);
    cache.set('k', 'v');
    now = 99;
    expect(cache.get('k')).toBe('v');
    now = 200;
    expect(cache.get('k')).toBeUndefined();
  });

  it('never holds more than its capacity', () => {
    const cache = new LruCache<number>(1, 1000);
    cache.set('a', 1);
    cache.set('b', 2);
    expect(cache.get('a')).toBeUndefined();
    expect(cache.get('b')).toBe(2);
  });
});

describe('clientAddress', () => {
  it('takes the last forwarded hop, which the platform proxy appended, not the first, which the caller can forge', () => {
    expect(clientAddress('forged, proxy-appended')).toBe('proxy-appended');
    expect(clientAddress(undefined)).toBe('local');
    expect(clientAddress(' , ')).toBe('local');
  });
});

describe('loadEnv', () => {
  it('has safe defaults: port 8080, no key, a fast-first model chain', () => {
    expect(loadEnv({})).toMatchObject({ port: 8080, logLevel: 'info', geminiApiKey: '' });
    expect(loadEnv({}).geminiModels.length).toBeGreaterThan(1);
  });

  it('reads and validates the values it is given', () => {
    const env = loadEnv({
      PORT: '9000',
      LOG_LEVEL: 'warn',
      GEMINI_API_KEY: 'k',
      GEMINI_MODELS: 'a, b ,',
    });
    expect(env).toEqual({
      port: 9000,
      logLevel: 'warn',
      geminiApiKey: 'k',
      geminiModels: ['a', 'b'],
    });
    expect(() => loadEnv({ PORT: '0' })).toThrow();
    expect(() => loadEnv({ LOG_LEVEL: 'loud' })).toThrow();
  });
});

describe('logger', () => {
  afterEach(() => {
    setLogLevel('silent');
    vi.restoreAllMocks();
  });

  it('writes one JSON line per event at or above the level, to the right stream', () => {
    const out = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const err = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    setLogLevel('info');
    logger.debug('hidden');
    logger.info('shown', { port: 1 });
    logger.warn('careful');
    logger.error('bad');
    expect(out).toHaveBeenCalledTimes(1);
    expect(JSON.parse(String(out.mock.calls[0]?.[0]))).toEqual({
      severity: 'INFO',
      message: 'shown',
      port: 1,
    });
    expect(err).toHaveBeenCalledTimes(2);
    setLogLevel('debug');
    logger.debug('now shown');
    expect(out).toHaveBeenCalledTimes(2);
  });
});

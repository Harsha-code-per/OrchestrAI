import { afterEach, describe, expect, it, vi } from 'vitest';
import { logger, setLogLevel } from '../../../src/server/lib/logger';

describe('logger', () => {
  afterEach(() => {
    setLogLevel('silent');
    vi.restoreAllMocks();
  });

  it('prints one JSON line per event at or above the level: info to stdout, warnings and errors to stderr', () => {
    const out = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const err = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    setLogLevel('info');
    logger.debug('hidden');
    logger.info('shown', { port: 1 });
    logger.warn('careful');
    logger.error('bad');
    expect(JSON.parse(String(out.mock.calls[0]?.[0]))).toEqual({
      severity: 'INFO',
      message: 'shown',
      port: 1,
    });
    expect(out).toHaveBeenCalledTimes(1);
    expect(err).toHaveBeenCalledTimes(2);
    setLogLevel('debug');
    logger.debug('now visible');
    expect(out).toHaveBeenCalledTimes(2);
  });
});

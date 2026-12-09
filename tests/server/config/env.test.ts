import { describe, expect, it } from 'vitest';
import { loadEnv } from '../../../src/server/config/env';

describe('loadEnv', () => {
  it('runs with nothing set: port 8080, no key, and a chain that tries the fast model first', () => {
    const env = loadEnv({});
    expect(env).toMatchObject({ port: 8080, logLevel: 'info', geminiApiKey: '' });
    expect(env.geminiModels.length).toBeGreaterThan(1);
  });

  it('reads what it is given, trimming the model list', () => {
    expect(
      loadEnv({ PORT: '9000', LOG_LEVEL: 'warn', GEMINI_API_KEY: 'k', GEMINI_MODELS: 'a, b ,' }),
    ).toEqual({ port: 9000, logLevel: 'warn', geminiApiKey: 'k', geminiModels: ['a', 'b'] });
  });

  it('refuses values that make no sense', () => {
    expect(() => loadEnv({ PORT: '0' })).toThrow();
    expect(() => loadEnv({ LOG_LEVEL: 'loud' })).toThrow();
  });
});

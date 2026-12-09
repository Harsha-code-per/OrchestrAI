import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import { createApp } from '../../src/server/app';
import { createPlanService, type PlanService } from '../../src/server/features/planning/service';
import { AgentEventSchema } from '../../src/shared/schemas/agents';
import { REQUEST, TODAY } from '../support/fixtures';

const service = (): PlanService => createPlanService({ ai: null, today: () => TODAY });
const post = (
  app: ReturnType<typeof createApp>,
  body: unknown,
  headers: Record<string, string> = {},
): Promise<Response> =>
  Promise.resolve(
    app.request('/api/plan', {
      method: 'POST',
      headers: { 'content-type': 'application/json', host: 'localhost', ...headers },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
  );

describe('POST /api/plan', () => {
  it('streams the agents turn by turn and ends with a valid plan', async () => {
    const response = await post(createApp(service()), REQUEST);
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('text/event-stream');
    const events = (await response.text())
      .split('\n\n')
      .filter(Boolean)
      .map((block) => AgentEventSchema.parse(JSON.parse(block.replace(/^data: /, ''))));
    expect(events.at(-1)?.type).toBe('plan');
    expect(events.filter((event) => event.type === 'turn').length).toBeGreaterThanOrEqual(3);
  });

  it('refuses invalid input with a 400 that names the field', async () => {
    const response = await post(createApp(service()), { ...REQUEST, budget: 5 });
    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      error: { code: 'invalid_request', message: expect.stringContaining('budget') as string },
    });
  });

  it('refuses a body that is not JSON, an empty object, and a date in the past, all with a 400', async () => {
    const app = createApp(service());
    expect((await post(app, '{bad')).status).toBe(400);
    expect((await post(app, {})).status).toBe(400);
    const past = await post(app, { ...REQUEST, date: '2026-01-01' });
    expect(await past.json()).toMatchObject({ error: { code: 'date_in_past' } });
  });

  it('refuses a cross-site request and a malformed Origin with a 403, but accepts the same origin and none', async () => {
    const app = createApp(service());
    expect((await post(app, REQUEST, { origin: 'https://evil.example' })).status).toBe(403);
    expect((await post(app, REQUEST, { origin: 'not a url' })).status).toBe(403);
    expect((await post(app, REQUEST, { origin: 'http://localhost' })).status).toBe(200);
  });

  it('refuses an oversized body with a 413', async () => {
    const response = await post(createApp(service()), { ...REQUEST, notes: 'x'.repeat(6000) });
    expect(response.status).toBe(413);
  });

  it('rate limits one client address and keeps counting separately for another', async () => {
    const app = createApp(service());
    const statuses: number[] = [];
    for (let i = 0; i < 14; i += 1)
      statuses.push((await post(app, REQUEST, { 'x-forwarded-for': 'spoofed, client-a' })).status);
    expect(statuses.at(-1)).toBe(429);
    expect(statuses[0]).toBe(200);
    expect((await post(app, REQUEST, { 'x-forwarded-for': 'client-b' })).status).toBe(200);
  });

  it('turns a planner failure into one final error event instead of a broken stream', async () => {
    const failing: PlanService = { ...service(), plan: () => Promise.reject(new Error('boom')) };
    const body = await (await post(createApp(failing), REQUEST)).text();
    expect(AgentEventSchema.parse(JSON.parse(body.replace(/^data: /, '').trim()))).toMatchObject({
      type: 'error',
    });
    expect(body).not.toContain('boom');
  });

  it('answers an unexpected exception with a generic 500', async () => {
    const throwing: PlanService = {
      ...service(),
      validate: () => {
        throw new Error('secret detail');
      },
    };
    const response = await post(createApp(throwing), REQUEST);
    expect(response.status).toBe(500);
    expect(await response.text()).not.toContain('secret detail');
  });
});

describe('the rest of the app', () => {
  it('reports health and whether the model is configured', async () => {
    const response = await createApp(service()).request('/api/health');
    expect(await response.json()).toEqual({ status: 'ok', ai: false });
  });

  it('puts the security headers on every reply, errors included', async () => {
    const response = await createApp(service()).request('/api/missing');
    expect(response.status).toBe(404);
    expect(response.headers.get('content-security-policy')).toContain("default-src 'self'");
    expect(response.headers.get('content-security-policy')).not.toContain('unsafe');
    expect(response.headers.get('x-content-type-options')).toBe('nosniff');
    expect(response.headers.get('strict-transport-security')).toContain('max-age');
  });

  it('serves the built client, with hashed assets cached for a year', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'orchestrai-'));
    mkdirSync(join(dir, 'assets'));
    writeFileSync(join(dir, 'index.html'), '<h1>hi</h1>');
    writeFileSync(join(dir, 'assets', 'app-abc.js'), 'export {}');
    const app = createApp(service(), relative(process.cwd(), dir));
    expect(await (await app.request('/')).text()).toBe('<h1>hi</h1>');
    expect((await app.request('/assets/app-abc.js')).headers.get('cache-control')).toContain(
      'immutable',
    );
    // Every page path gets the same shell, so a reload or a shared link works; any other path is a 404.
    for (const path of ['/planner', '/plan', '/how-it-works', '/guide', '/faq', '/faq/']) {
      expect(await (await app.request(path)).text()).toBe('<h1>hi</h1>');
    }
    expect((await app.request('/nowhere')).status).toBe(404);
  });
});

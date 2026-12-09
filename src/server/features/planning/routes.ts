// POST /api/plan: validate the request, then stream the agents' turns as server-sent events, ending with the plan.
// GET /api/health: liveness, and whether the model team is configured.
import { Hono, type Context } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { streamSSE } from 'hono/streaming';
import type { AgentEvent } from '../../../shared/schemas/agents';
import { EventRequestSchema, type EventRequest } from '../../../shared/schemas/request';
import { BODY_LIMIT_BYTES } from '../../config/limits';
import { AppError } from '../../lib/errors';
import { logger } from '../../lib/logger';
import { rateLimit } from '../../middleware/rate-limit';
import type { PlanService } from './service';
import { HTTP } from '../../config/http';

const FAILURE: AgentEvent = {
  type: 'error',
  message: 'The planner hit a problem. Please try again.',
};

async function parseRequest(c: Context): Promise<EventRequest> {
  const body: unknown = await c.req.json().catch(() => {
    throw new AppError(HTTP.badRequest, 'bad_json', 'The request body must be JSON.');
  });
  const parsed = EventRequestSchema.safeParse(body);
  if (parsed.success) return parsed.data;
  const issue = parsed.error.issues[0];
  throw new AppError(
    HTTP.badRequest,
    'invalid_request',
    `${issue?.path.join('.') ?? 'request'}: ${issue?.message ?? 'invalid'}`,
  );
}

/** Stream the run: each turn is written in order, and a failure becomes one final error event. */
function streamRun(c: Context, service: PlanService, request: EventRequest): Response {
  return streamSSE(c, async (stream) => {
    let queue: Promise<void> = Promise.resolve();
    const send = (event: AgentEvent): void => {
      queue = queue.then(() => stream.writeSSE({ data: JSON.stringify(event) }));
    };
    try {
      await service.plan(request, send);
    } catch (error) {
      logger.error('planning failed', {
        reason: error instanceof Error ? error.message : 'unknown',
      });
      send(FAILURE);
    }
    await queue;
  });
}

const tooLarge = (c: Context): Response =>
  c.json({ error: { code: 'too_large', message: 'That request is too large.' } }, HTTP.tooLarge);

export function planningRoutes(service: PlanService): Hono {
  const routes = new Hono();
  routes.get('/health', (c) => c.json({ status: 'ok', ai: service.aiEnabled }));
  routes.post(
    '/plan',
    rateLimit(),
    bodyLimit({ maxSize: BODY_LIMIT_BYTES, onError: tooLarge }),
    async (c) => {
      const request = await parseRequest(c);
      service.validate(request);
      return streamRun(c, service, request);
    },
  );
  return routes;
}

// The HTTP app: security headers, the same-origin guard, the API routes, the error handler and (in production) the built client.
import { serveStatic } from '@hono/node-server/serve-static';
import { Hono } from 'hono';
import { compress } from 'hono/compress';
import { pagePathOf } from '../shared/routes';
import { IMMUTABLE_CACHE } from './config/limits';
import { planningRoutes } from './features/planning/routes';
import type { PlanService } from './features/planning/service';
import { AppError } from './lib/errors';
import { logger } from './lib/logger';
import { sameOrigin, securityHeaders } from './middleware/security';
import { HTTP } from './config/http';

const errorBody = (
  code: string,
  message: string,
): { error: { code: string; message: string } } => ({ error: { code, message } });

export function createApp(service: PlanService, clientRoot?: string): Hono {
  const app = new Hono();
  app.use('*', securityHeaders);
  app.use('/api/*', sameOrigin);
  app.route('/api', planningRoutes(service));

  if (clientRoot) {
    app.use('*', compress());
    app.use('/assets/*', async (c, next) => {
      await next();
      c.header('Cache-Control', IMMUTABLE_CACHE);
    });
    // Every page path gets the app shell; the client router draws the page.
    const rewriteRequestPath = (path: string): string => (pagePathOf(path) ? '/index.html' : path);
    app.use('*', serveStatic({ root: clientRoot, rewriteRequestPath }));
  }

  app.notFound((c) => c.json(errorBody('not_found', 'Not found.'), HTTP.notFound));
  app.onError((error, c) => {
    if (error instanceof AppError)
      return c.json(errorBody(error.code, error.message), error.status);
    logger.error('unhandled error', { reason: error.message });
    return c.json(errorBody('internal', 'Something went wrong.'), HTTP.internal);
  });
  return app;
}

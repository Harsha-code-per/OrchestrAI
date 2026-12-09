// Composition root: the only file that reads the environment and wires real services together.
import { serve } from '@hono/node-server';
import { todayIso } from '../shared/dates';
import { createApp } from './app';
import { AI_CALL_TIMEOUT_MS } from './config/limits';
import { loadEnv } from './config/env';
import { geminiTeam } from './features/agents/providers/gemini';
import { createModelCall } from './features/agents/providers/gemini-client';
import { createPlanService } from './features/planning/service';
import { logger, setLogLevel } from './lib/logger';

const env = loadEnv(process.env);
setLogLevel(env.logLevel);

const ai = env.geminiApiKey
  ? geminiTeam(createModelCall(env.geminiApiKey, env.geminiModels, AI_CALL_TIMEOUT_MS))
  : null;
const service = createPlanService({ ai, today: () => todayIso() });
const app = createApp(service, './dist/client');

serve({ fetch: app.fetch, port: env.port }, (info) => {
  logger.info('orchestrai listening', { port: info.port, ai: ai !== null });
});

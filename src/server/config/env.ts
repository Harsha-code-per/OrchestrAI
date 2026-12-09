// The one place the process environment is read and validated. Everything else receives typed values.
import { z } from 'zod';

const EnvSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(8080),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error', 'silent']).default('info'),
  /** Empty means "no model": the rules team plans on its own. */
  GEMINI_API_KEY: z.string().default(''),
  /** Fast model first; the next one is tried when a model is overloaded or unavailable. */
  GEMINI_MODELS: z.string().default('gemini-3.1-flash-lite,gemini-3.5-flash'),
});

export interface Env {
  readonly port: number;
  readonly logLevel: z.infer<typeof EnvSchema>['LOG_LEVEL'];
  readonly geminiApiKey: string;
  readonly geminiModels: readonly string[];
}

export function loadEnv(source: Record<string, string | undefined>): Env {
  const parsed = EnvSchema.parse(source);
  return {
    port: parsed.PORT,
    logLevel: parsed.LOG_LEVEL,
    geminiApiKey: parsed.GEMINI_API_KEY,
    geminiModels: parsed.GEMINI_MODELS.split(',')
      .map((model) => model.trim())
      .filter(Boolean),
  };
}

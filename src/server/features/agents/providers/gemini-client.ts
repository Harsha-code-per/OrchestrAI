// The only file that talks to the Gemini SDK. It turns a zod schema into the response schema, walks the model chain
// (fast model first, next model when one is overloaded or missing) and validates every answer against the schema.
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { z } from 'zod';
import { AI_TEMPERATURE } from '../../../config/limits';
import { logger } from '../../../lib/logger';

export interface Prompt {
  readonly system: string;
  readonly user: string;
}

/** Ask the model for one answer in the shape of `schema`. Rejects when no model in the chain gives a valid one. */
export type ModelCall = <T>(schema: z.ZodType<T>, prompt: Prompt) => Promise<T>;

/** Keys Gemini's structured output rejects or turns into "too many states"; only the shape and enums are sent. */
const UNSUPPORTED_KEYS = new Set([
  '$schema',
  'minimum',
  'maximum',
  'exclusiveMinimum',
  'exclusiveMaximum',
  'minLength',
  'maxLength',
  'pattern',
  'format',
  'minItems',
  'maxItems',
]);

/** JSON Schema of `schema` reduced to what the model needs: types, properties, required and enums. */
export function shapeOf(schema: z.ZodType): unknown {
  const strip = (node: unknown): unknown => {
    if (Array.isArray(node)) return node.map(strip);
    if (node === null || typeof node !== 'object') return node;
    return Object.fromEntries(
      Object.entries(node)
        .filter(([key]) => !UNSUPPORTED_KEYS.has(key))
        .map(([key, value]) => [key, strip(value)]),
    );
  };
  return strip(z.toJSONSchema(schema));
}

interface Attempt {
  readonly client: GoogleGenAI;
  readonly model: string;
  readonly timeoutMs: number;
}

/** One model, one try: the request in the schema's shape, the answer validated against the schema. */
async function ask<T>(attempt: Attempt, schema: z.ZodType<T>, prompt: Prompt): Promise<T> {
  const response = await attempt.client.models.generateContent({
    model: attempt.model,
    contents: prompt.user,
    config: {
      systemInstruction: prompt.system,
      temperature: AI_TEMPERATURE,
      responseMimeType: 'application/json',
      responseJsonSchema: shapeOf(schema),
      thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
      httpOptions: { timeout: attempt.timeoutMs },
    },
  });
  return schema.parse(JSON.parse(response.text ?? ''));
}

export function createModelCall(
  apiKey: string,
  models: readonly string[],
  timeoutMs: number,
): ModelCall {
  const client = new GoogleGenAI({ apiKey });
  return async <T>(schema: z.ZodType<T>, prompt: Prompt): Promise<T> => {
    let lastError: unknown = new Error('no model configured');
    for (const model of models) {
      try {
        return await ask({ client, model, timeoutMs }, schema, prompt);
      } catch (error) {
        lastError = error;
        logger.warn('model failed, trying the next one', {
          model,
          reason: error instanceof Error ? error.message.slice(0, 160) : 'unknown',
        });
      }
    }
    throw lastError instanceof Error ? lastError : new Error('model call failed');
  };
}

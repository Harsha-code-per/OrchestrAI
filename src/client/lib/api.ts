// The one call the client makes: POST the request, read the agents' turns as they stream in, validate each against the contract.
import { AgentEventSchema, type AgentEvent } from '../../shared/schemas/agents';
import type { EventRequest } from '../../shared/schemas/request';
import { takeEvents } from './sse';
import { PLAN_REQUEST_TIMEOUT_MS } from '../config/network';

export class PlanRequestError extends Error {}

async function failureMessage(response: Response): Promise<string> {
  const body: unknown = await response.json().catch(() => null);
  const message = (body as { error?: { message?: unknown } } | null)?.error?.message;
  return typeof message === 'string'
    ? message
    : 'The planner could not be reached. Please try again.';
}

/** Stream the team's run. Resolves when the server closes the stream; rejects with a user-safe message otherwise. */
export async function streamPlan(
  request: EventRequest,
  onEvent: (event: AgentEvent) => void,
  signal: AbortSignal,
): Promise<void> {
  const response = await fetch('/api/plan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
    signal: AbortSignal.any([signal, AbortSignal.timeout(PLAN_REQUEST_TIMEOUT_MS)]),
  });
  if (!response.ok || !response.body) throw new PlanRequestError(await failureMessage(response));
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return;
    buffer += value;
    const { payloads, rest } = takeEvents(buffer);
    buffer = rest;
    for (const payload of payloads) onEvent(AgentEventSchema.parse(JSON.parse(payload)));
  }
}

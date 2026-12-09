// Shared test data: one request, a fixed "today", a clean draft, and a finished plan built by the real rules team.
import { orchestrate } from '../../src/server/features/agents/orchestrator';
import { rulesTeam } from '../../src/server/features/agents/providers/rules';
import type { CheckContext } from '../../src/server/features/plan/findings';
import { allocateBudget } from '../../src/server/features/plan/budget';
import type { Draft } from '../../src/server/features/plan/checks';
import { buildChecklist } from '../../src/server/features/plan/checklist';
import { buildSchedule } from '../../src/server/features/plan/schedule';
import type { AgentEvent } from '../../src/shared/schemas/agents';
import type { Plan } from '../../src/shared/schemas/plan';
import type { EventRequest } from '../../src/shared/schemas/request';

export const TODAY = '2026-12-09';

export const REQUEST: EventRequest = {
  eventType: 'birthday',
  date: '2026-12-20',
  budget: 25000,
  guests: 25,
};

export function context(overrides: Partial<CheckContext> = {}): CheckContext {
  return { request: REQUEST, daysUntil: 11, round: 0, ...overrides };
}

export function cleanDraft(request: EventRequest = REQUEST, daysUntil = 11): Draft {
  return {
    schedule: buildSchedule(request),
    budget: allocateBudget(request),
    checklist: buildChecklist(request, daysUntil),
  };
}

export function samplePlan(request: EventRequest = REQUEST): Promise<Plan> {
  return orchestrate(request, {
    team: rulesTeam,
    authorship: () => 'rules',
    emit: () => undefined,
    today: TODAY,
  });
}

/** The real events the rules team streams for a request, in order: what the server would send over SSE. */
export async function runEvents(request: EventRequest = REQUEST): Promise<AgentEvent[]> {
  const events: AgentEvent[] = [];
  await orchestrate(request, {
    team: rulesTeam,
    authorship: () => 'rules',
    emit: (event) => events.push(event),
    today: TODAY,
  });
  return events;
}

/** The same events as the SSE text a browser would read. */
export const asSse = (events: readonly AgentEvent[]): string =>
  events.map((event) => `data: ${JSON.stringify(event)}\n\n`).join('');

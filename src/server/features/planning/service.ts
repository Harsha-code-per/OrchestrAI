// The planning service: picks the Gemini team (when a key is set) with the rules team behind it, caches finished runs
// by request, and gives the AI run a deadline after which the rules team finishes the plan.
import { createHash } from 'node:crypto';
import { daysBetween } from '../../../shared/dates';
import { MAX_DAYS_AHEAD } from '../../../shared/limits';
import type { AgentEvent } from '../../../shared/schemas/agents';
import type { Plan } from '../../../shared/schemas/plan';
import type { EventRequest } from '../../../shared/schemas/request';
import { AI_RUN_DEADLINE_MS, PLAN_CACHE_MAX, PLAN_CACHE_TTL_MS } from '../../config/limits';
import { LruCache } from '../../lib/cache';
import { AppError } from '../../lib/errors';
import { orchestrate, type Emit } from '../agents/orchestrator';
import { rulesTeam } from '../agents/providers/rules';
import { withFallback, type ResilientTeam } from '../agents/resilient';
import type { AgentTeam } from '../agents/types';
import { HTTP } from '../../config/http';

export interface PlanService {
  /** True when a model is configured, so the screen can say which team is working. */
  readonly aiEnabled: boolean;
  /** Reject a request the planner cannot serve (the date is gone or too far off). */
  validate: (request: EventRequest) => void;
  /** Run the team, streaming each turn to `emit`; resolves with the finished plan. */
  plan: (request: EventRequest, emit: Emit) => Promise<Plan>;
}

interface Options {
  readonly ai: AgentTeam | null;
  readonly today: () => string;
  readonly deadlineMs?: number;
}

const RULES_ONLY: ResilientTeam = { team: rulesTeam, authorship: () => 'rules' };
const TIMEOUT_NOTICE = 'The model ran out of time, so the rules team is finishing the plan.';

const cacheKey = (request: EventRequest, today: string): string =>
  createHash('sha256').update(JSON.stringify({ request, today })).digest('hex');

function withDeadline<T>(work: Promise<T>, ms: number): Promise<T> {
  let timer: NodeJS.Timeout | undefined;
  const expiry = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error('AI run deadline reached'));
    }, ms);
  });
  return Promise.race([work, expiry]).finally(() => {
    clearTimeout(timer);
  });
}

/** Replay a finished run from the cache, or return null when there is none. */
function replay(events: AgentEvent[] | undefined, emit: Emit): Plan | null {
  const done = events?.find((event) => event.type === 'plan');
  if (!events || done?.type !== 'plan') return null;
  events.forEach(emit);
  return done.plan;
}

function checkDate(request: EventRequest, today: string): void {
  const days = daysBetween(today, request.date);
  if (days < 0)
    throw new AppError(
      HTTP.badRequest,
      'date_in_past',
      'That date has already passed. Pick today or a later day.',
    );
  if (days > MAX_DAYS_AHEAD)
    throw new AppError(HTTP.badRequest, 'date_too_far', 'Pick a date within the next two years.');
}

interface Runner {
  readonly cache: LruCache<AgentEvent[]>;
  readonly aiTeam: ResilientTeam;
  readonly today: () => string;
  readonly deadlineMs: number;
}

interface Job {
  readonly request: EventRequest;
  readonly sink: Emit;
}

/** One attempt. Once it ends (finished or timed out) a late turn from a straggling model call is dropped. */
async function attempt(runner: Runner, team: ResilientTeam, job: Job): Promise<Plan> {
  let live = true;
  const emit: Emit = (event) => {
    if (live) job.sink(event);
  };
  try {
    return await withDeadline(
      orchestrate(job.request, { ...team, emit, today: runner.today() }),
      runner.deadlineMs,
    );
  } finally {
    live = false;
  }
}

/** Serve from the cache when possible; otherwise run the AI team, and the rules team if the AI run fails or times out. */
async function runPlan(runner: Runner, request: EventRequest, emit: Emit): Promise<Plan> {
  const key = cacheKey(request, runner.today());
  const cached = replay(runner.cache.get(key), emit);
  if (cached) return cached;
  const events: AgentEvent[] = [];
  const sink: Emit = (event) => {
    events.push(event);
    emit(event);
  };
  const result = await attempt(runner, runner.aiTeam, { request, sink }).catch(() => {
    events.length = 0;
    sink({ type: 'turn', agent: 'mastermind', round: 0, headline: TIMEOUT_NOTICE, findings: [] });
    return attempt(runner, RULES_ONLY, { request, sink });
  });
  runner.cache.set(key, events);
  return result;
}

export function createPlanService({
  ai,
  today,
  deadlineMs = AI_RUN_DEADLINE_MS,
}: Options): PlanService {
  const runner: Runner = {
    cache: new LruCache<AgentEvent[]>(PLAN_CACHE_MAX, PLAN_CACHE_TTL_MS),
    aiTeam: ai ? withFallback(ai, rulesTeam) : RULES_ONLY,
    today,
    deadlineMs,
  };
  return {
    aiEnabled: ai !== null,
    validate: (request) => {
      checkDate(request, today());
    },
    plan: (request, emit) => runPlan(runner, request, emit),
  };
}

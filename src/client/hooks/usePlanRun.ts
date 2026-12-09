// The run state machine: idle, then running (collecting the agents' turns as they stream in), then done or failed.
import { useCallback, useEffect, useReducer, useRef } from 'react';
import type { AgentEvent } from '../../shared/schemas/agents';
import type { Plan } from '../../shared/schemas/plan';
import type { EventRequest } from '../../shared/schemas/request';
import { streamPlan } from '../lib/api';
import { loadPlan, savePlan } from '../lib/storage';

export type Turn = Extract<AgentEvent, { type: 'turn' }>;

export type RunState =
  | { status: 'idle'; plan: Plan | null }
  | { status: 'running'; turns: Turn[] }
  | { status: 'done'; turns: Turn[]; plan: Plan }
  | { status: 'failed'; message: string };

type Action =
  { type: 'start' } | { type: 'event'; event: AgentEvent } | { type: 'fail'; message: string };

const CONNECTION_LOST = 'The connection dropped before the plan was ready. Please try again.';

export function reduce(state: RunState, action: Action): RunState {
  if (action.type === 'start') return { status: 'running', turns: [] };
  if (action.type === 'fail') return { status: 'failed', message: action.message };
  const turns = state.status === 'running' ? state.turns : [];
  const { event } = action;
  if (event.type === 'turn') return { status: 'running', turns: [...turns, event] };
  if (event.type === 'plan') return { status: 'done', turns, plan: event.plan };
  return { status: 'failed', message: event.message };
}

type Dispatch = (action: Action) => void;

/** Stream one run into the reducer; a dropped connection or a stream that never delivered a plan becomes a failure. */
function runStream(request: EventRequest, dispatch: Dispatch, signal: AbortSignal): void {
  let finished = false;
  const onEvent = (event: AgentEvent): void => {
    if (event.type === 'plan') {
      finished = true;
      savePlan(event.plan);
    }
    dispatch({ type: 'event', event });
  };
  const lost = (error?: unknown): void => {
    if (signal.aborted) return;
    const message = error instanceof Error && error.message ? error.message : CONNECTION_LOST;
    dispatch({ type: 'fail', message });
  };
  streamPlan(request, onEvent, signal)
    .then(() => {
      if (!finished) lost();
    })
    .catch(lost);
}

export function usePlanRun(): { state: RunState; start: (request: EventRequest) => void } {
  const [state, dispatch] = useReducer(reduce, undefined, (): RunState => ({
    status: 'idle',
    plan: loadPlan(),
  }));
  const controller = useRef<AbortController | null>(null);

  useEffect(
    () => () => {
      controller.current?.abort();
    },
    [],
  );

  const start = useCallback((request: EventRequest) => {
    controller.current?.abort();
    controller.current = new AbortController();
    dispatch({ type: 'start' });
    runStream(request, dispatch, controller.current.signal);
  }, []);

  return { state, start };
}

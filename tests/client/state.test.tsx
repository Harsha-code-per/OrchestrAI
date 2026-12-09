// @vitest-environment jsdom
import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type * as Api from '../../src/client/lib/api';
import { reduce, usePlanRun, type RunState } from '../../src/client/hooks/usePlanRun';
import { loadChecked, loadPlan, saveChecked, savePlan } from '../../src/client/lib/storage';
import { PlanRequestError } from '../../src/client/lib/api';
import type { AgentEvent } from '../../src/shared/schemas/agents';
import { REQUEST, runEvents, samplePlan } from '../support/fixtures';

const streamPlan = vi.fn();
vi.mock('../../src/client/lib/api', async (original) => ({
  ...(await original<typeof Api>()),
  streamPlan: (...args: unknown[]) => streamPlan(...args) as Promise<void>,
}));

beforeEach(() => {
  localStorage.clear();
  streamPlan.mockReset();
});

describe('reduce', () => {
  it('goes idle, running with turns, then done with the plan', async () => {
    const events = await runEvents();
    let state: RunState = { status: 'idle', plan: null };
    state = reduce(state, { type: 'start' });
    for (const event of events) state = reduce(state, { type: 'event', event });
    expect(state.status).toBe('done');
    if (state.status === 'done')
      expect(state.turns.map((turn) => turn.agent)).toEqual([
        'mastermind',
        'workhorse',
        'devils_advocate',
      ]);
  });

  it('turns an error event or a failure into the failed state with its message', () => {
    const error: AgentEvent = { type: 'error', message: 'Busy.' };
    expect(reduce({ status: 'running', turns: [] }, { type: 'event', event: error })).toEqual({
      status: 'failed',
      message: 'Busy.',
    });
    expect(reduce({ status: 'running', turns: [] }, { type: 'fail', message: 'Down.' })).toEqual({
      status: 'failed',
      message: 'Down.',
    });
  });
});

describe('usePlanRun', () => {
  it('starts idle with the plan remembered from last time, and runs a new request to done', async () => {
    const remembered = await samplePlan();
    savePlan(remembered);
    const events = await runEvents();
    streamPlan.mockImplementation((_request: unknown, onEvent: (event: AgentEvent) => void) => {
      events.forEach(onEvent);
      return Promise.resolve();
    });
    const { result } = renderHook(() => usePlanRun());
    expect(result.current.state).toEqual({ status: 'idle', plan: remembered });
    act(() => {
      result.current.start(REQUEST);
    });
    await waitFor(() => {
      expect(result.current.state.status).toBe('done');
    });
    expect(loadPlan()).toMatchObject({ request: REQUEST });
  });

  it('fails with the server message, and with a generic one when the stream ends without a plan', async () => {
    streamPlan.mockRejectedValueOnce(new PlanRequestError('Too many requests.'));
    const { result } = renderHook(() => usePlanRun());
    act(() => {
      result.current.start(REQUEST);
    });
    await waitFor(() => {
      expect(result.current.state).toEqual({ status: 'failed', message: 'Too many requests.' });
    });
    streamPlan.mockResolvedValueOnce(undefined);
    act(() => {
      result.current.start(REQUEST);
    });
    await waitFor(() => {
      expect(result.current.state).toMatchObject({
        status: 'failed',
        message: expect.stringContaining('connection dropped') as string,
      });
    });
  });

  it('stays quiet when a run is cancelled by a newer one', async () => {
    streamPlan.mockImplementation(
      (_r: unknown, _e: unknown, signal: AbortSignal) =>
        new Promise((_, reject) => {
          signal.addEventListener('abort', () => {
            reject(new Error('aborted'));
          });
        }),
    );
    const { result, unmount } = renderHook(() => usePlanRun());
    act(() => {
      result.current.start(REQUEST);
    });
    unmount();
    await Promise.resolve();
    expect(result.current.state.status).toBe('running');
  });
});

describe('storage', () => {
  it('round-trips a plan and the ticked tasks, and ignores corrupt or tampered entries', async () => {
    expect(loadPlan()).toBeNull();
    savePlan(await samplePlan());
    expect(loadPlan()?.request).toEqual(REQUEST);
    saveChecked([1, 3]);
    expect(loadChecked()).toEqual([1, 3]);
    localStorage.setItem('orchestrai:plan', '{not json');
    expect(loadPlan()).toBeNull();
    localStorage.setItem('orchestrai:plan', JSON.stringify({ request: 1 }));
    expect(loadPlan()).toBeNull();
    localStorage.setItem('orchestrai:checked', JSON.stringify({ a: 1 }));
    expect(loadChecked()).toEqual([]);
  });

  it('keeps working when the browser refuses to store anything', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota');
    });
    expect(() => {
      savePlan({} as never);
      saveChecked([1]);
    }).not.toThrow();
  });
});

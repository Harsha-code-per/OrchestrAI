import { describe, expect, it, vi } from 'vitest';
import { rulesTeam } from '../../../src/server/features/agents/providers/rules';
import type { AgentTeam } from '../../../src/server/features/agents/types';
import { createPlanService } from '../../../src/server/features/planning/service';
import type { AgentEvent } from '../../../src/shared/schemas/agents';
import { REQUEST, TODAY } from '../../support/fixtures';

const today = (): string => TODAY;
const collect = (): { events: AgentEvent[]; emit: (event: AgentEvent) => void } => {
  const events: AgentEvent[] = [];
  return { events, emit: (event) => events.push(event) };
};

describe('createPlanService', () => {
  it('plans with the rules team when no model is configured', async () => {
    const service = createPlanService({ ai: null, today });
    expect(service.aiEnabled).toBe(false);
    const { emit } = collect();
    expect((await service.plan(REQUEST, emit)).author).toBe('rules');
  });

  it('refuses a date that has passed and one that is too far away', () => {
    const service = createPlanService({ ai: null, today });
    expect(() => {
      service.validate({ ...REQUEST, date: '2026-12-01' });
    }).toThrow('already passed');
    expect(() => {
      service.validate({ ...REQUEST, date: '2031-01-01' });
    }).toThrow('two years');
    expect(() => {
      service.validate(REQUEST);
    }).not.toThrow();
  });

  it('answers a repeated request from the cache without asking the team again', async () => {
    const mastermind = vi.fn(rulesTeam.mastermind);
    const service = createPlanService({ ai: { ...rulesTeam, author: 'ai', mastermind }, today });
    const first = collect();
    const second = collect();
    const plan = await service.plan(REQUEST, first.emit);
    expect(await service.plan(REQUEST, second.emit)).toEqual(plan);
    expect(mastermind).toHaveBeenCalledTimes(1);
    expect(second.events).toEqual(first.events);
  });

  it('does not share a cached plan between different requests', async () => {
    const mastermind = vi.fn(rulesTeam.mastermind);
    const service = createPlanService({ ai: { ...rulesTeam, author: 'ai', mastermind }, today });
    await service.plan(REQUEST, collect().emit);
    await service.plan({ ...REQUEST, guests: 26 }, collect().emit);
    expect(mastermind).toHaveBeenCalledTimes(2);
  });

  it('lets the rules team finish the plan when the model run misses its deadline, and drops the straggler', async () => {
    const stuck: AgentTeam = {
      ...rulesTeam,
      author: 'ai',
      mastermind: () => new Promise(() => undefined),
    };
    const service = createPlanService({ ai: stuck, today, deadlineMs: 20 });
    const { events, emit } = collect();
    const plan = await service.plan(REQUEST, emit);
    expect(plan.author).toBe('rules');
    expect(events[0]).toMatchObject({
      type: 'turn',
      headline: expect.stringContaining('ran out of time') as string,
    });
  });
});

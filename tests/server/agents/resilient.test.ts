import { describe, expect, it } from 'vitest';
import { rulesTeam } from '../../../src/server/features/agents/providers/rules';
import { withFallback } from '../../../src/server/features/agents/resilient';
import type { AgentTeam } from '../../../src/server/features/agents/types';
import { REQUEST } from '../../support/fixtures';

const job = { request: REQUEST, daysUntil: 11 };
const order = { focus: 'x', feedback: [], previous: null };
const broken = (): Promise<never> => Promise.reject(new Error('503 overloaded'));
const goodPrimary: AgentTeam = { ...rulesTeam, author: 'ai' };

describe('withFallback', () => {
  it('labels the plan "ai" when every call is answered by the primary team', async () => {
    const { team, authorship } = withFallback(goodPrimary, rulesTeam);
    await team.mastermind(job);
    await team.workhorse('schedule', job, order);
    expect(authorship()).toBe('ai');
  });

  it('answers a failed call with the rules team and labels the plan "mixed"', async () => {
    const primary: AgentTeam = { ...goodPrimary, devilsAdvocate: broken };
    const { team, authorship } = withFallback(primary, rulesTeam);
    await team.mastermind(job);
    const review = await team.devilsAdvocate(job, { schedule: [], budget: [], checklist: [] });
    expect(review.risks.length).toBeGreaterThan(0);
    expect(authorship()).toBe('mixed');
  });

  it('labels the plan "rules" when the primary team answered nothing', async () => {
    const primary: AgentTeam = { ...goodPrimary, mastermind: broken, workhorse: broken };
    const { team, authorship } = withFallback(primary, rulesTeam);
    await team.mastermind(job);
    await team.workhorse('budget', job, order);
    expect(authorship()).toBe('rules');
  });
});

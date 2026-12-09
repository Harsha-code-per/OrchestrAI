import { describe, expect, it } from 'vitest';
import { orchestrate, type Run } from '../../../src/server/features/agents/orchestrator';
import { rulesTeam } from '../../../src/server/features/agents/providers/rules';
import type { AgentTeam, JobContext, WorkOrder } from '../../../src/server/features/agents/types';
import { allocateBudget } from '../../../src/server/features/plan/budget';
import { MAX_REVISION_ROUNDS } from '../../../src/shared/limits';
import type { AgentEvent, Deliverable } from '../../../src/shared/schemas/agents';
import type { BudgetLine } from '../../../src/shared/schemas/plan';
import { REQUEST, TODAY } from '../../support/fixtures';

function harness(team: AgentTeam): { run: Run; events: AgentEvent[] } {
  const events: AgentEvent[] = [];
  return {
    events,
    run: { team, authorship: () => team.author, emit: (event) => events.push(event), today: TODAY },
  };
}

const wrongSum = (): BudgetLine[] =>
  allocateBudget(REQUEST).map((line) =>
    line.category === 'venue' ? { ...line, amount: line.amount + 500 } : line,
  );

/** A Workhorse that gets the budget wrong until told about it (when `learns`), like a model that fixes itself when sent back. */
function forgetfulTeam(learns: boolean): AgentTeam {
  const workhorse = (
    deliverable: Deliverable,
    job: JobContext,
    order: WorkOrder,
  ): Promise<unknown> =>
    deliverable === 'budget' && !(learns && order.previous)
      ? Promise.resolve(wrongSum())
      : rulesTeam.workhorse(deliverable, job, order);
  return { ...rulesTeam, workhorse: workhorse as unknown as AgentTeam['workhorse'] };
}

describe('orchestrate', () => {
  it('runs the three agents in order and ends with the plan when nothing blocks', async () => {
    const { run, events } = harness(rulesTeam);
    const plan = await orchestrate(REQUEST, run);
    expect(events.map((event) => (event.type === 'turn' ? event.agent : event.type))).toEqual([
      'mastermind',
      'workhorse',
      'devils_advocate',
      'plan',
    ]);
    expect(plan).toMatchObject({ rounds: 0, verdict: 'ready', author: 'rules' });
    expect(plan.risks.length).toBeGreaterThan(0);
  });

  it('sends a blocking finding back to the Workhorse and records it as fixed', async () => {
    const { run, events } = harness(forgetfulTeam(true));
    const plan = await orchestrate(REQUEST, run);
    expect(plan.rounds).toBe(1);
    expect(plan.ledger).toMatchObject([
      { code: 'budget_sum', severity: 'blocking', status: 'fixed' },
    ]);
    expect(
      events.some(
        (event) =>
          event.type === 'turn' &&
          event.agent === 'workhorse' &&
          event.headline.startsWith('Reworking budget'),
      ),
    ).toBe(true);
    expect(plan.verdict).toBe('ready');
  });

  it('repairs with the engine when the Workhorse never fixes it, so the plan still passes the rules', async () => {
    const { run, events } = harness(forgetfulTeam(false));
    const plan = await orchestrate(REQUEST, run);
    expect(
      events.some(
        (event) => event.type === 'turn' && event.headline.includes('1 rule problem(s) survived'),
      ),
    ).toBe(true);
    expect(plan.rounds).toBe(MAX_REVISION_ROUNDS);
    expect(plan.ledger.find((finding) => finding.code === 'budget_sum')?.status).toBe('repaired');
    expect(plan.budget.reduce((total, line) => total + line.amount, 0)).toBe(REQUEST.budget);
  });

  it("keeps the model's own unresolved blocking opinion open and says so in the verdict, without overwriting the plan", async () => {
    const team: AgentTeam = {
      ...rulesTeam,
      devilsAdvocate: () =>
        Promise.resolve({
          findings: [{ area: 'schedule', severity: 'blocking', message: 'Opening is too early.' }],
          risks: [],
        }),
    };
    const { run, events } = harness(team);
    const plan = await orchestrate(REQUEST, run);
    expect(
      events.some(
        (event) =>
          event.type === 'turn' &&
          event.headline.includes('1 concern(s) from the review stay open'),
      ),
    ).toBe(true);
    expect(plan.verdict).toBe('ready_with_notes');
    expect(plan.ledger).toMatchObject([{ source: 'ai', severity: 'blocking', status: 'open' }]);
    expect(plan.schedule[0]?.start).toBe('17:00');
  });

  it('treats a risk raised by the model as advice, because there is nothing to send back', async () => {
    const team: AgentTeam = {
      ...rulesTeam,
      devilsAdvocate: () =>
        Promise.resolve({
          findings: [{ area: 'risk', severity: 'blocking', message: 'Rain.' }],
          risks: [],
        }),
    };
    const plan = await orchestrate(REQUEST, harness(team).run);
    expect(plan.rounds).toBe(0);
    expect(plan.ledger[0]?.severity).toBe('advice');
  });

  it('fills a step the Mastermind left out, so all three deliverables are always produced', async () => {
    const team: AgentTeam = {
      ...rulesTeam,
      mastermind: () =>
        Promise.resolve({
          summary: 'Only a schedule.',
          steps: [{ produces: 'schedule', focus: 'Be quick.' }],
        }),
    };
    const plan = await orchestrate(REQUEST, harness(team).run);
    expect(plan.budget).toHaveLength(8);
    expect(plan.checklist.length).toBeGreaterThan(0);
  });
});

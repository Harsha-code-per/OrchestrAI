import { describe, expect, it } from 'vitest';
import { rulesTeam } from '../../../src/server/features/agents/providers/rules';
import { checkDraft } from '../../../src/server/features/plan/checks';
import { DELIVERABLES } from '../../../src/shared/schemas/agents';
import { REQUEST, cleanDraft, context } from '../../support/fixtures';

const job = { request: REQUEST, daysUntil: 11 };
const first = { focus: 'x', feedback: [], previous: null };

describe('rulesTeam', () => {
  it('has the Mastermind assign one specific step per deliverable', async () => {
    const plan = await rulesTeam.mastermind(job);
    expect(plan.steps.map((step) => step.produces)).toEqual([...DELIVERABLES]);
    expect(plan.steps[0]?.focus).toContain('4-hour');
    expect(plan.summary).toContain('25 guests');
  });

  it("has the Workhorse build every deliverable so that it passes the Devil's Advocate rules", async () => {
    const draft = {
      schedule: await rulesTeam.workhorse('schedule', job, first),
      budget: await rulesTeam.workhorse('budget', job, first),
      checklist: await rulesTeam.workhorse('checklist', job, first),
    };
    expect(
      checkDraft(draft, context()).filter((finding) => finding.severity === 'blocking'),
    ).toEqual([]);
  });

  it('repairs a previous draft when asked to revise it', async () => {
    const broken = cleanDraft();
    const budget = await rulesTeam.workhorse('budget', job, {
      focus: 'fix',
      feedback: [],
      previous: { ...broken, budget: [{ category: 'venue', amount: 1, reason: 'x' }] },
    });
    expect(budget.reduce((total, line) => total + line.amount, 0)).toBe(REQUEST.budget);
    const checklist = await rulesTeam.workhorse('checklist', job, {
      focus: 'fix',
      feedback: [],
      previous: { ...broken, checklist: [] },
    });
    expect(checklist.length).toBeGreaterThan(0);
  });

  it("gives the Devil's Advocate a risk list for this kind of event", async () => {
    const review = await rulesTeam.devilsAdvocate(job, cleanDraft());
    expect(review.findings).toEqual([]);
    expect(review.risks.map((risk) => risk.title)).toContain('Food allergies');
  });
});

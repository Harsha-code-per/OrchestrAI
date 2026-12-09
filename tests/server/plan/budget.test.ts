import { describe, expect, it } from 'vitest';
import { EVENT_TYPES } from '../../../src/shared/catalog/event-profiles';
import {
  allocateBudget,
  boundsFor,
  checkBudget,
  repairBudget,
} from '../../../src/server/features/plan/budget';
import type { BudgetLine } from '../../../src/shared/schemas/plan';
import type { EventRequest } from '../../../src/shared/schemas/request';
import { REQUEST, context } from '../../support/fixtures';

const sum = (lines: readonly BudgetLine[]): number =>
  lines.reduce((total, line) => total + line.amount, 0);
const codes = (lines: readonly BudgetLine[], request = REQUEST): string[] =>
  checkBudget(lines, context({ request })).map((finding) => finding.code);

describe('allocateBudget', () => {
  it.each(EVENT_TYPES)('splits a %s budget into whole rupees that add up exactly', (eventType) => {
    for (const budget of [1000, 25000, 99999, 1234567]) {
      expect(sum(allocateBudget({ ...REQUEST, eventType, budget }))).toBe(budget);
    }
  });

  it('gives food the largest share of a birthday and passes its own audit', () => {
    const lines = allocateBudget(REQUEST);
    const food = lines.find((line) => line.category === 'catering');
    expect(food?.amount).toBe(8750);
    expect(checkBudget(lines, context())).toEqual([]);
  });
});

describe('checkBudget', () => {
  const base = allocateBudget(REQUEST);
  const bump = (category: string, by: number): BudgetLine[] =>
    base.map((line) => (line.category === category ? { ...line, amount: line.amount + by } : line));

  it('flags a split that does not add up to the budget', () => {
    expect(codes(bump('venue', 100))).toContain('budget_sum');
  });

  it('flags a category outside its band and says which', () => {
    const lopsided = bump('catering', 9000).map((line) =>
      line.category === 'decor' ? { ...line, amount: line.amount - 9000 } : line,
    );
    const messages = checkBudget(lopsided, context()).map((finding) => finding.message);
    expect(messages.some((message) => message.startsWith('Food and drink is'))).toBe(true);
  });

  it('flags a missing category', () => {
    const without = base.filter((line) => line.category !== 'contingency');
    expect(codes(without)).toContain('budget_category_missing');
  });

  it('merges duplicate lines before auditing', () => {
    const duplicated = [...base, { category: 'venue' as const, amount: 0, reason: 'again' }];
    expect(codes(duplicated)).toEqual([]);
  });

  it('warns, without blocking, when food per guest is below the floor for this kind of event', () => {
    const crowded: EventRequest = { ...REQUEST, guests: 500 };
    const findings = checkBudget(allocateBudget(crowded), context({ request: crowded }));
    expect(findings).toMatchObject([{ code: 'budget_catering_floor', severity: 'advice' }]);
  });
});

describe('repairBudget', () => {
  it('turns a one-line answer into a complete split that sums to the budget', () => {
    const repaired = repairBudget(
      [{ category: 'catering', amount: 25000, reason: 'All on food.' }],
      REQUEST,
    );
    expect(repaired).toHaveLength(8);
    expect(sum(repaired)).toBe(25000);
    expect(repaired.find((line) => line.category === 'catering')?.reason).toBe('All on food.');
  });

  it('always returns a split that passes the audit, for every event type and a spread of budgets', () => {
    for (const eventType of EVENT_TYPES) {
      for (const budget of [1000, 7777, 25000, 99999, 1234567]) {
        const request = { ...REQUEST, eventType, budget, guests: 1 };
        const repaired = repairBudget([], request);
        const blocking = checkBudget(repaired, context({ request })).filter(
          (f) => f.severity === 'blocking',
        );
        expect(blocking).toEqual([]);
        for (const line of repaired) {
          const { min, max } = boundsFor(request, line.category);
          expect(line.amount).toBeGreaterThanOrEqual(min);
          expect(line.amount).toBeLessThanOrEqual(max);
        }
      }
    }
  });

  it('pulls an overspent split back down to the budget', () => {
    const inflated = allocateBudget(REQUEST).map((line) => ({ ...line, amount: line.amount * 2 }));
    expect(sum(repairBudget(inflated, REQUEST))).toBe(25000);
  });
});

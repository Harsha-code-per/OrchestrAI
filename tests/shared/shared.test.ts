import { describe, expect, it } from 'vitest';
import { addDays, daysBetween, toClock, toMinutes, todayIso } from '../../src/shared/dates';
import { EVENT_PROFILES, EVENT_TYPES } from '../../src/shared/catalog/event-profiles';
import { EventRequestSchema } from '../../src/shared/schemas/request';
import { PlanSchema } from '../../src/shared/schemas/plan';
import { REQUEST, samplePlan } from '../support/fixtures';

describe('dates', () => {
  it('counts whole days between calendar dates, negative for the past', () => {
    expect(daysBetween('2026-12-09', '2026-12-20')).toBe(11);
    expect(daysBetween('2026-12-09', '2026-12-09')).toBe(0);
    expect(daysBetween('2026-12-09', '2026-12-01')).toBe(-8);
  });

  it('adds and subtracts days across month and year ends', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('converts clock times both ways, wrapping past midnight', () => {
    expect(toMinutes('09:30')).toBe(570);
    expect(toClock(570)).toBe('09:30');
    expect(toClock(24 * 60 + 5)).toBe('00:05');
    expect(toClock(-30)).toBe('23:30');
  });

  it("reports today's date in Indian time, even when UTC is still the day before", () => {
    expect(todayIso(new Date('2026-12-09T20:00:00Z'))).toBe('2026-12-10');
    expect(todayIso(new Date('2026-12-09T05:00:00Z'))).toBe('2026-12-09');
  });
});

describe('catalogue', () => {
  it.each(EVENT_TYPES)('keeps the %s budget shares adding up to exactly 1', (type) => {
    const total = Object.values(EVENT_PROFILES[type].shares).reduce((sum, share) => sum + share, 0);
    expect(total).toBeCloseTo(1, 10);
  });
});

describe('schemas', () => {
  it('accepts a good request and rejects each bad field', () => {
    expect(EventRequestSchema.safeParse(REQUEST).success).toBe(true);
    for (const bad of [
      { ...REQUEST, eventType: 'wedding' },
      { ...REQUEST, date: '20-12-2026' },
      { ...REQUEST, budget: 10.5 },
      { ...REQUEST, guests: 0 },
      { ...REQUEST, startTime: '25:00' },
      { ...REQUEST, notes: 'x'.repeat(501) },
    ]) {
      expect(EventRequestSchema.safeParse(bad).success).toBe(false);
    }
  });

  it('validates a finished plan and rejects one with an unknown verdict', async () => {
    const plan = await samplePlan();
    expect(PlanSchema.safeParse(plan).success).toBe(true);
    expect(PlanSchema.safeParse({ ...plan, verdict: 'maybe' }).success).toBe(false);
  });
});

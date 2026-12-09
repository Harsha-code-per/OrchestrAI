import { describe, expect, it } from 'vitest';
import { buildSchedule, checkSchedule } from '../../../src/server/features/plan/schedule';
import type { ScheduleItem } from '../../../src/shared/schemas/plan';
import { REQUEST, context } from '../../support/fixtures';

const slot = (
  start: string,
  end: string,
  kind: ScheduleItem['kind'] = 'program',
): ScheduleItem => ({
  start,
  end,
  kind,
  title: `${start} slot`,
});
const codes = (items: ScheduleItem[]): string[] =>
  checkSchedule(items, context()).map((finding) => finding.code);

describe('buildSchedule', () => {
  it('starts at the profile default and passes its own audit', () => {
    const items = buildSchedule(REQUEST);
    expect(items[0]).toMatchObject({ start: '17:00', kind: 'setup' });
    expect(items.at(-1)).toMatchObject({ end: '21:00', kind: 'wrapup' });
    expect(checkSchedule(items, context())).toEqual([]);
  });

  it("starts at the organiser's start time when given", () => {
    expect(buildSchedule({ ...REQUEST, startTime: '15:30' })[0]?.start).toBe('15:30');
  });
});

describe('checkSchedule', () => {
  it('flags two items that overlap', () => {
    expect(
      codes([slot('09:00', '10:00', 'setup'), slot('09:30', '10:30'), slot('10:30', '11:00')]),
    ).toContain('schedule_overlap');
  });

  it('flags an item that does not end after it starts, which also catches crossing midnight', () => {
    expect(codes([slot('23:00', '01:00', 'setup')])).toContain('schedule_bad_time');
  });

  it('flags a long event with no meal or break', () => {
    expect(codes([slot('09:00', '10:00', 'setup'), slot('10:00', '14:00', 'program')])).toContain(
      'schedule_missing_break',
    );
  });

  it('accepts a long event that has a break', () => {
    expect(
      codes([
        slot('09:00', '10:00', 'setup'),
        slot('10:00', '12:00'),
        slot('12:00', '12:30', 'break'),
        slot('12:30', '14:00'),
      ]),
    ).toEqual([]);
  });

  it('advises on a long idle gap and on a missing setup slot', () => {
    const found = checkSchedule([slot('09:00', '09:30'), slot('11:00', '11:30')], context());
    expect(found.map((finding) => finding.code).sort((a, b) => a.localeCompare(b))).toEqual([
      'schedule_idle_gap',
      'schedule_no_setup',
    ]);
    expect(found.every((finding) => finding.severity === 'advice')).toBe(true);
  });

  it('sorts before checking, so an unordered schedule is judged fairly', () => {
    expect(codes([slot('10:00', '10:30'), slot('09:00', '10:00', 'setup')])).toEqual([]);
  });

  it('has nothing to say about an empty schedule', () => {
    expect(codes([])).toEqual([]);
  });
});

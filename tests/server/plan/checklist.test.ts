import { describe, expect, it } from 'vitest';
import { EVENT_TYPES } from '../../../src/shared/catalog/event-profiles';
import {
  buildChecklist,
  checkChecklist,
  repairChecklist,
  requiredTopics,
} from '../../../src/server/features/plan/checklist';
import type { ChecklistItem } from '../../../src/shared/schemas/plan';
import { REQUEST, context } from '../../support/fixtures';

const item = (topic: ChecklistItem['topic'], dueDaysBefore = 5): ChecklistItem => ({
  title: `Do ${topic}`,
  topic,
  dueDaysBefore,
  owner: 'Organiser',
});
const codes = (items: ChecklistItem[], daysUntil = 11): string[] =>
  checkChecklist(items, context({ daysUntil })).map((finding) => finding.code);

describe('buildChecklist', () => {
  it('names the guest count and passes its own audit', () => {
    const items = buildChecklist(REQUEST, 11);
    expect(items.some((entry) => entry.title.includes('25 guests'))).toBe(true);
    expect(codes(items)).toEqual([]);
  });

  it('squeezes due dates into the days that are left', () => {
    const items = buildChecklist(REQUEST, 3);
    expect(Math.max(...items.map((entry) => entry.dueDaysBefore))).toBe(3);
    expect(codes(items, 3)).toEqual(['rush_planning']);
  });
});

describe('requiredTopics', () => {
  it('adds safety once the crowd is large enough', () => {
    expect(requiredTopics(REQUEST)).not.toContain('safety');
    expect(requiredTopics({ ...REQUEST, guests: 30 })).toContain('safety');
  });
});

describe('checkChecklist', () => {
  it('flags every required topic nothing covers', () => {
    const findings = checkChecklist([item('venue')], context());
    const missing = findings.filter((finding) => finding.code === 'checklist_missing_topic');
    expect(missing).toHaveLength(requiredTopics(REQUEST).length - 1);
    expect(missing.every((finding) => finding.severity === 'blocking')).toBe(true);
  });

  it('flags tasks whose due date has already passed, naming the first few', () => {
    const items = [...buildChecklist(REQUEST, 11), item('venue', 30), item('food', 40)];
    const overdue = checkChecklist(items, context()).find(
      (finding) => finding.code === 'checklist_overdue',
    );
    expect(overdue?.message).toContain('2 task(s)');
    expect(overdue?.message).toContain('Do venue');
  });
});

describe('repairChecklist', () => {
  it('clamps overdue dates and adds a task for every missing topic', () => {
    const repaired = repairChecklist([item('venue', 30)], REQUEST, 4);
    expect(repaired[0]?.dueDaysBefore).toBe(4);
    expect(codes(repaired, 4).filter((code) => code !== 'rush_planning')).toEqual([]);
  });

  it('has a catalogue step for every required topic of every event type, so repair can always fill a gap', () => {
    for (const eventType of EVENT_TYPES) {
      const request = { ...REQUEST, eventType, guests: 100 };
      const repaired = repairChecklist([], request, 20);
      const topics = new Set(repaired.map((entry) => entry.topic));
      for (const topic of requiredTopics(request)) expect(topics.has(topic)).toBe(true);
    }
  });
});

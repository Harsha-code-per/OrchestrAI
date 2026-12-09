import { describe, expect, it } from 'vitest';
import { planToIcs, planToText } from '../../src/client/lib/exports';
import { dueLabel, longDate, percentOf, rupees } from '../../src/client/lib/format';
import { takeEvents } from '../../src/client/lib/sse';
import { EMPTY_FORM, validateForm } from '../../src/client/lib/validate';
import { samplePlan } from '../support/fixtures';

describe('takeEvents', () => {
  it('returns complete payloads and keeps the unfinished tail for the next chunk', () => {
    const first = takeEvents('data: {"a":1}\n\ndata: {"b"');
    expect(first).toEqual({ payloads: ['{"a":1}'], rest: 'data: {"b"' });
    expect(takeEvents(`${first.rest}:2}\n\n`).payloads).toEqual(['{"b":2}']);
  });

  it('copes with CRLF, comments and multi-line data', () => {
    expect(takeEvents(': keepalive\r\n\r\ndata: x\r\ndata: y\r\n\r\n').payloads).toEqual(['x\ny']);
  });
});

describe('format', () => {
  it('writes rupees the Indian way and shares as whole percents', () => {
    expect(rupees(125000)).toBe('₹1,25,000');
    expect(percentOf(8750, 25000)).toBe('35%');
  });

  it('writes dates and due dates independent of the viewer time zone', () => {
    expect(longDate('2026-12-20')).toMatch(/^Sun,? 20 Dec,? 2026$/);
    expect(dueLabel('2026-12-20', 0)).toBe('On the day');
    expect(dueLabel('2026-12-20', 7)).toMatch(/^By Sun,? 13 Dec,? 2026$/);
  });
});

describe('validateForm', () => {
  const filled = {
    ...EMPTY_FORM,
    eventType: 'birthday' as const,
    date: '2026-12-20',
    budget: '25000',
    guests: '25',
  };

  it('returns the request, with optional fields left out when blank', () => {
    const result = validateForm(filled, '2026-12-09');
    expect(result.request).toEqual({
      eventType: 'birthday',
      date: '2026-12-20',
      budget: 25000,
      guests: 25,
    });
    expect(result.errors).toBeNull();
  });

  it('gives each wrong or missing field its own plain message', () => {
    const { errors } = validateForm(EMPTY_FORM, '2026-12-09');
    expect(Object.keys(errors ?? {}).sort((a, b) => a.localeCompare(b))).toEqual([
      'budget',
      'date',
      'eventType',
      'guests',
    ]);
    expect(errors?.budget).toContain('₹1,000');
  });

  it('rejects a date in the past, and an over-long note or bad time', () => {
    expect(validateForm({ ...filled, date: '2026-12-01' }, '2026-12-09').errors?.date).toContain(
      'already passed',
    );
    const bad = validateForm(
      { ...filled, startTime: '9am', notes: 'x'.repeat(501) },
      '2026-12-09',
    ).errors;
    expect(bad).toMatchObject({ notes: expect.any(String) as string });
  });
});

describe('exports', () => {
  it('writes the plan as plain text a person can paste into a chat', async () => {
    const text = planToText(await samplePlan());
    expect(text).toMatch(/^Birthday party on Sun,? 20 Dec,? 2026/);
    expect(text).toContain('17:00-17:45  Decorate and arrange seating');
    expect(text).toContain('Food and drink: ₹8,750');
    expect(text).toMatch(/\[ \] Confirm and book the venue/);
  });

  it('writes a valid calendar file: every slot and task, folded lines, escaped text', async () => {
    const plan = await samplePlan();
    const ics = planToIcs({
      ...plan,
      schedule: [
        {
          start: '17:00',
          end: '18:00',
          kind: 'program',
          title:
            'Cake, candles; and a very long title that must be folded because it is more than seventy five characters',
        },
      ],
    });
    expect(ics.startsWith('BEGIN:VCALENDAR\r\nVERSION:2.0')).toBe(true);
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true);
    expect(ics).toContain('DTSTART:20261220T170000');
    expect(ics).toContain(String.raw`Cake\, candles\; and`);
    expect(ics).toContain('\r\n ');
    expect(ics.split('\r\n').every((line) => line.length <= 75)).toBe(true);
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(1 + plan.checklist.length);
    expect(ics).toContain('DTSTART;VALUE=DATE:20261217');
  });
});

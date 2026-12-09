// Run-of-show: build a schedule from the event's template and audit any schedule (the AI's included) for clashes,
// day limits, missing meal breaks and idle time. Repair of a broken schedule is the template itself.
import { EVENT_PROFILES } from '../../../shared/catalog/event-profiles';
import { SCHEDULE_TEMPLATES } from '../../../shared/catalog/templates';
import { toClock, toMinutes } from '../../../shared/dates';
import { BREAK_REQUIRED_MINUTES, MAX_IDLE_GAP_MINUTES } from '../../../shared/limits';
import type { Finding, ScheduleItem } from '../../../shared/schemas/plan';
import type { EventRequest } from '../../../shared/schemas/request';
import { ruleFinding, type CheckContext } from './findings';

/** The event's first minute: the organiser's start time, or the profile default. */
export function startMinutes(request: EventRequest): number {
  return toMinutes(request.startTime ?? EVENT_PROFILES[request.eventType].defaultStart);
}

export function buildSchedule(request: EventRequest): ScheduleItem[] {
  const origin = startMinutes(request);
  return SCHEDULE_TEMPLATES[request.eventType].map((step) => ({
    start: toClock(origin + step.offset),
    end: toClock(origin + step.offset + step.minutes),
    title: step.title,
    kind: step.kind,
  }));
}

function timeFindings(items: readonly ScheduleItem[], ctx: CheckContext): Finding[] {
  const findings: Finding[] = [];
  for (const item of items) {
    if (toMinutes(item.end) <= toMinutes(item.start)) {
      findings.push(
        ruleFinding(ctx, {
          code: 'schedule_bad_time',
          area: 'schedule',
          severity: 'blocking',
          message: `"${item.title}" ends at ${item.end}, not after it starts at ${item.start}. Events must finish before midnight.`,
        }),
      );
    }
  }
  return findings;
}

function overlapFindings(sorted: readonly ScheduleItem[], ctx: CheckContext): Finding[] {
  const findings: Finding[] = [];
  sorted.forEach((item, index) => {
    const next = sorted[index + 1];
    if (next && toMinutes(next.start) < toMinutes(item.end)) {
      findings.push(
        ruleFinding(ctx, {
          code: 'schedule_overlap',
          area: 'schedule',
          severity: 'blocking',
          message: `"${item.title}" (until ${item.end}) overlaps "${next.title}" (from ${next.start}).`,
        }),
      );
    }
  });
  return findings;
}

function gapFindings(sorted: readonly ScheduleItem[], ctx: CheckContext): Finding[] {
  const findings: Finding[] = [];
  sorted.forEach((item, index) => {
    const next = sorted[index + 1];
    const gap = next ? toMinutes(next.start) - toMinutes(item.end) : 0;
    if (gap > MAX_IDLE_GAP_MINUTES) {
      findings.push(
        ruleFinding(ctx, {
          code: 'schedule_idle_gap',
          area: 'schedule',
          severity: 'advice',
          message: `${String(gap)} idle minutes between "${item.title}" and "${next?.title ?? ''}"; guests will drift away.`,
        }),
      );
    }
  });
  return findings;
}

function breakFinding(sorted: readonly ScheduleItem[], ctx: CheckContext): Finding | null {
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  if (!first || !last) return null;
  const span = toMinutes(last.end) - toMinutes(first.start);
  const hasBreak = sorted.some((item) => item.kind === 'meal' || item.kind === 'break');
  if (span < BREAK_REQUIRED_MINUTES || hasBreak) return null;
  return ruleFinding(ctx, {
    code: 'schedule_missing_break',
    area: 'schedule',
    severity: 'blocking',
    message: `The event runs ${String(Math.round(span / 60))} hours with no meal or break.`,
  });
}

/** Audit a schedule: valid times, no overlaps, a break for long events, no long idle gaps, a setup slot. */
export function checkSchedule(items: readonly ScheduleItem[], ctx: CheckContext): Finding[] {
  const sorted = [...items].sort((a, b) => toMinutes(a.start) - toMinutes(b.start));
  const findings = [
    ...timeFindings(sorted, ctx),
    ...overlapFindings(sorted, ctx),
    ...gapFindings(sorted, ctx),
  ];
  const missingBreak = breakFinding(sorted, ctx);
  if (missingBreak) findings.push(missingBreak);
  if (sorted[0] && sorted[0].kind !== 'setup') {
    findings.push(
      ruleFinding(ctx, {
        code: 'schedule_no_setup',
        area: 'schedule',
        severity: 'advice',
        message: 'Nothing is scheduled for setup before guests arrive.',
      }),
    );
  }
  return findings;
}

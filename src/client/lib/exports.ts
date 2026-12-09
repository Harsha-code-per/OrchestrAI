// Ready-to-use outputs: a plain-text copy for WhatsApp or email, and an .ics calendar file with the run of show and every task due date.
import { BUDGET_CATEGORY_LABELS } from '../../shared/catalog/categories';
import { EVENT_PROFILES } from '../../shared/catalog/event-profiles';
import { addDays } from '../../shared/dates';
import type { Plan } from '../../shared/schemas/plan';
import { dueLabel, longDate, rupees } from './format';

export function planToText(plan: Plan): string {
  const { request } = plan;
  const lines = [
    `${EVENT_PROFILES[request.eventType].label} on ${longDate(request.date)}`,
    `${String(request.guests)} guests, budget ${rupees(request.budget)}`,
    '',
    'SCHEDULE',
    ...plan.schedule.map((item) => `${item.start}-${item.end}  ${item.title}`),
    '',
    'BUDGET',
    ...plan.budget.map(
      (line) => `${BUDGET_CATEGORY_LABELS[line.category]}: ${rupees(line.amount)}`,
    ),
    '',
    'CHECKLIST',
    ...plan.checklist.map(
      (item) => `[ ] ${item.title} (${item.owner}, ${dueLabel(request.date, item.dueDaysBefore)})`,
    ),
    '',
    'RISKS',
    ...plan.risks.map((risk) => `- ${risk.title}: ${risk.mitigation}`),
  ];
  return lines.join('\n');
}

const compact = (dateIso: string): string => dateIso.replaceAll('-', '');
const clock = (time: string): string => `${time.replace(':', '')}00`;

/** Escape the characters iCalendar treats as separators. */
function escapeText(text: string): string {
  return text
    .replaceAll('\\', '\\\\')
    .replaceAll(';', '\\;')
    .replaceAll(',', '\\,')
    .replaceAll('\n', '\\n');
}

/** Lines longer than 75 characters are folded with a leading space, as RFC 5545 requires. */
function fold(line: string): string {
  const parts: string[] = [];
  for (let i = 0; i < line.length; i += 74) parts.push(line.slice(i, i + 74));
  return parts.join('\r\n ');
}

interface Slot {
  readonly uid: string;
  readonly start: string;
  readonly end: string | null;
  readonly summary: string;
}

function event({ uid, start, end, summary }: Slot): string[] {
  const span = end ? [`DTSTART:${start}`, `DTEND:${end}`] : [`DTSTART;VALUE=DATE:${start}`];
  return [
    'BEGIN:VEVENT',
    `UID:${uid}@orchestrai`,
    'DTSTAMP:20260101T000000Z',
    ...span,
    `SUMMARY:${escapeText(summary)}`,
    'END:VEVENT',
  ];
}

export function planToIcs(plan: Plan): string {
  const day = compact(plan.request.date);
  const slots = plan.schedule.flatMap((item, index) =>
    event({
      uid: `slot-${String(index)}`,
      start: `${day}T${clock(item.start)}`,
      end: `${day}T${clock(item.end)}`,
      summary: item.title,
    }),
  );
  const tasks = plan.checklist.flatMap((item, index) =>
    event({
      uid: `task-${String(index)}`,
      start: compact(addDays(plan.request.date, -item.dueDaysBefore)),
      end: null,
      summary: `Due: ${item.title}`,
    }),
  );
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//OrchestrAI//Event Planner//EN',
    ...slots,
    ...tasks,
    'END:VCALENDAR',
  ];
  return `${lines.map(fold).join('\r\n')}\r\n`;
}

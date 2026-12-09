// Checklist: build from the event's catalogue, audit any checklist (the AI's included) for missing topics and
// tasks whose due date has already passed, and repair what is left so the plan is usable on the day it is made.
import { EVENT_PROFILES, type ChecklistTopic } from '../../../shared/catalog/event-profiles';
import {
  CHECKLIST_EXTRAS,
  COMMON_CHECKLIST,
  type ChecklistStep,
} from '../../../shared/catalog/templates';
import { RUSH_DAYS, SAFETY_GUEST_THRESHOLD } from '../../../shared/limits';
import type { ChecklistItem, Finding } from '../../../shared/schemas/plan';
import type { EventRequest } from '../../../shared/schemas/request';
import { ruleFinding, type CheckContext } from './findings';

function catalogue(request: EventRequest): readonly ChecklistStep[] {
  return [...COMMON_CHECKLIST, ...CHECKLIST_EXTRAS[request.eventType]];
}

function toItem(step: ChecklistStep, request: EventRequest, daysUntil: number): ChecklistItem {
  return {
    title: step.title.replace('{guests}', String(request.guests)),
    topic: step.topic,
    dueDaysBefore: Math.min(step.daysBefore, daysUntil),
    owner: step.owner,
  };
}

/** The full catalogue for this event, with due dates squeezed to fit the days that are left. */
export function buildChecklist(request: EventRequest, daysUntil: number): ChecklistItem[] {
  return catalogue(request).map((step) => toItem(step, request, daysUntil));
}

/** Topics the plan must cover: the profile's list, plus safety once the crowd is big enough. */
export function requiredTopics(request: EventRequest): ChecklistTopic[] {
  const topics = [...EVENT_PROFILES[request.eventType].requiredTopics];
  return request.guests >= SAFETY_GUEST_THRESHOLD ? [...topics, 'safety'] : topics;
}

function missingTopicFindings(items: readonly ChecklistItem[], ctx: CheckContext): Finding[] {
  const covered = new Set(items.map((item) => item.topic));
  return requiredTopics(ctx.request)
    .filter((topic) => !covered.has(topic))
    .map((topic) =>
      ruleFinding(ctx, {
        code: 'checklist_missing_topic',
        area: 'checklist',
        severity: 'blocking',
        message: `Nothing on the checklist covers ${topic}.`,
      }),
    );
}

function overdueFinding(items: readonly ChecklistItem[], ctx: CheckContext): Finding | null {
  const overdue = items.filter((item) => item.dueDaysBefore > ctx.daysUntil);
  if (overdue.length === 0) return null;
  const names = overdue
    .slice(0, 3)
    .map((item) => `"${item.title}"`)
    .join(', ');
  return ruleFinding(ctx, {
    code: 'checklist_overdue',
    area: 'checklist',
    severity: 'blocking',
    message: `${String(overdue.length)} task(s) were due before today with only ${String(ctx.daysUntil)} day(s) left: ${names}.`,
  });
}

/** Audit a checklist: required topics covered, nothing due in the past, a warning for rush jobs. */
export function checkChecklist(items: readonly ChecklistItem[], ctx: CheckContext): Finding[] {
  const findings = missingTopicFindings(items, ctx);
  const overdue = overdueFinding(items, ctx);
  if (overdue) findings.push(overdue);
  if (ctx.daysUntil < RUSH_DAYS) {
    findings.push(
      ruleFinding(ctx, {
        code: 'rush_planning',
        area: 'checklist',
        severity: 'advice',
        message: `Only ${String(ctx.daysUntil)} day(s) to the event: book the venue and caterer today.`,
      }),
    );
  }
  return findings;
}

function stepForTopic(topic: ChecklistTopic, request: EventRequest): ChecklistStep {
  const found = catalogue(request).find((step) => step.topic === topic);
  return found ?? { title: `Cover ${topic}`, topic, daysBefore: 7, owner: 'Organiser' };
}

/** Clamp overdue due dates and add one catalogue task for every required topic still missing. */
export function repairChecklist(
  items: readonly ChecklistItem[],
  request: EventRequest,
  daysUntil: number,
): ChecklistItem[] {
  const clamped = items.map((item) => ({
    ...item,
    dueDaysBefore: Math.min(item.dueDaysBefore, daysUntil),
  }));
  const covered = new Set(clamped.map((item) => item.topic));
  const added = requiredTopics(request)
    .filter((topic) => !covered.has(topic))
    .map((topic) => toItem(stepForTopic(topic, request), request, daysUntil));
  return [...clamped, ...added];
}

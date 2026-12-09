// One entry point for the deterministic checks the Devil's Advocate runs on a draft, and for the last-resort repair.
import type {
  BudgetLine,
  ChecklistItem,
  Finding,
  ScheduleItem,
} from '../../../shared/schemas/plan';
import { checkBudget, repairBudget } from './budget';
import { checkChecklist, repairChecklist } from './checklist';
import type { CheckContext } from './findings';
import { buildSchedule, checkSchedule } from './schedule';

/** The three deliverables of one planning run. */
export interface Draft {
  readonly schedule: ScheduleItem[];
  readonly budget: BudgetLine[];
  readonly checklist: ChecklistItem[];
}

export function checkDraft(draft: Draft, ctx: CheckContext): Finding[] {
  return [
    ...checkSchedule(draft.schedule, ctx),
    ...checkBudget(draft.budget, ctx),
    ...checkChecklist(draft.checklist, ctx),
  ];
}

/** Replace every part that still has a blocking finding with an engine-built, rule-compliant version. */
export function repairDraft(
  draft: Draft,
  blocking: readonly Finding[],
  ctx: Pick<CheckContext, 'request' | 'daysUntil'>,
): Draft {
  const { request, daysUntil } = ctx;
  const broken = new Set(blocking.map((finding) => finding.area));
  return {
    schedule: broken.has('schedule') ? buildSchedule(request) : draft.schedule,
    budget: broken.has('budget') ? repairBudget(draft.budget, request) : draft.budget,
    checklist: broken.has('checklist')
      ? repairChecklist(draft.checklist, request, daysUntil)
      : draft.checklist,
  };
}

// The rules team: the same three roles answered by the planning engine alone. It is the resilience path
// (no key, a timeout, a malformed model answer) and it is labelled as such everywhere the plan is shown.
import { BUDGET_CATEGORY_LABELS } from '../../../../shared/catalog/categories';
import { EVENT_PROFILES } from '../../../../shared/catalog/event-profiles';
import { RISK_CATALOG } from '../../../../shared/catalog/templates';
import type { Deliverable } from '../../../../shared/schemas/agents';
import { allocateBudget, repairBudget } from '../../plan/budget';
import type { Draft } from '../../plan/checks';
import { buildChecklist, repairChecklist } from '../../plan/checklist';
import { buildSchedule } from '../../plan/schedule';
import type { AgentTeam, JobContext, WorkOrder } from '../types';

function focusFor(deliverable: Deliverable, job: JobContext): string {
  const { request } = job;
  const profile = EVENT_PROFILES[request.eventType];
  const hours = String(profile.durationMinutes / 60);
  const focus: Record<Deliverable, string> = {
    schedule: `Lay out a ${hours}-hour run of show for ${String(request.guests)} guests, with setup first and a break in the middle.`,
    budget: `Split ₹${String(request.budget)} across ${String(Object.keys(BUDGET_CATEGORY_LABELS).length)} categories, food first.`,
    checklist: `List every task for a ${profile.label.toLowerCase()} with ${String(job.daysUntil)} day(s) to go, most urgent first.`,
  };
  return focus[deliverable];
}

function work<D extends Deliverable>(deliverable: D, job: JobContext, order: WorkOrder): Draft[D] {
  const { request, daysUntil } = job;
  const { previous } = order;
  const drafts: { [K in Deliverable]: () => Draft[K] } = {
    schedule: () => buildSchedule(request),
    budget: () => (previous ? repairBudget(previous.budget, request) : allocateBudget(request)),
    checklist: () =>
      previous
        ? repairChecklist(previous.checklist, request, daysUntil)
        : buildChecklist(request, daysUntil),
  };
  return drafts[deliverable]();
}

export const rulesTeam: AgentTeam = {
  author: 'rules',
  mastermind: (job) =>
    Promise.resolve({
      summary: `A ${EVENT_PROFILES[job.request.eventType].label.toLowerCase()} for ${String(job.request.guests)} guests on ${job.request.date}, planned in three steps.`,
      steps: (['schedule', 'budget', 'checklist'] as const).map((produces) => ({
        produces,
        focus: focusFor(produces, job),
      })),
    }),
  workhorse: (deliverable, job, order) => Promise.resolve(work(deliverable, job, order)),
  devilsAdvocate: (job) =>
    Promise.resolve({
      findings: [],
      risks: RISK_CATALOG[job.request.eventType].map((risk) => ({ ...risk })),
    }),
};

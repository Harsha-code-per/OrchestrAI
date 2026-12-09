// The plan the three agents hand over: schedule, budget split, checklist, risks and the ledger of what was caught and fixed.
import { z } from 'zod';
import { BUDGET_CATEGORIES, CHECKLIST_TOPICS } from '../catalog/event-profiles';
import { MAX_DAYS_AHEAD } from '../limits';
import { EventRequestSchema, TimeSchema } from './request';

export const SCHEDULE_KINDS = ['setup', 'program', 'meal', 'break', 'wrapup'] as const;

export const ScheduleItemSchema = z.object({
  start: TimeSchema,
  end: TimeSchema,
  title: z.string().trim().min(1).max(120),
  kind: z.enum(SCHEDULE_KINDS),
});

export const BudgetLineSchema = z.object({
  category: z.enum(BUDGET_CATEGORIES),
  amount: z.number().int().min(0),
  reason: z.string().trim().min(1).max(200),
});

export const ChecklistItemSchema = z.object({
  title: z.string().trim().min(1).max(140),
  topic: z.enum(CHECKLIST_TOPICS),
  dueDaysBefore: z.number().int().min(0).max(MAX_DAYS_AHEAD),
  owner: z.string().trim().min(1).max(40),
});

export const RiskSchema = z.object({
  title: z.string().trim().min(1).max(120),
  mitigation: z.string().trim().min(1).max(240),
});

export const FINDING_AREAS = ['schedule', 'budget', 'checklist', 'risk'] as const;

export const FindingSchema = z.object({
  /** Stable code for rule findings; "ai_review" for the model's own observations. */
  code: z.string().min(1).max(40),
  area: z.enum(FINDING_AREAS),
  severity: z.enum(['blocking', 'advice']),
  message: z.string().min(1).max(300),
  round: z.number().int().min(0),
  source: z.enum(['rules', 'ai']),
  /** open: still true in the final plan. fixed: Workhorse corrected it. repaired: the engine corrected it. */
  status: z.enum(['open', 'fixed', 'repaired']),
});

export const AUTHORS = ['ai', 'mixed', 'rules'] as const;

export const PlanSchema = z.object({
  request: EventRequestSchema,
  summary: z.string().min(1).max(400),
  schedule: z.array(ScheduleItemSchema).min(1),
  budget: z.array(BudgetLineSchema).min(1),
  checklist: z.array(ChecklistItemSchema).min(1),
  risks: z.array(RiskSchema).max(8),
  ledger: z.array(FindingSchema),
  rounds: z.number().int().min(0),
  verdict: z.enum(['ready', 'ready_with_notes']),
  /** Who wrote the plan: the model, the rules agents, or a mix when some calls had to fall back to the rules. */
  author: z.enum(AUTHORS),
});

export type ScheduleItem = z.infer<typeof ScheduleItemSchema>;
export type BudgetLine = z.infer<typeof BudgetLineSchema>;
export type ChecklistItem = z.infer<typeof ChecklistItemSchema>;
export type Risk = z.infer<typeof RiskSchema>;
export type Finding = z.infer<typeof FindingSchema>;
export type Plan = z.infer<typeof PlanSchema>;

// What each agent returns and what the server streams to the war-room screen.
// The model answers in exactly these shapes (as JSON Schema); anything else is rejected and falls back to the rules agents.
import { z } from 'zod';
import {
  BudgetLineSchema,
  ChecklistItemSchema,
  FINDING_AREAS,
  FindingSchema,
  PlanSchema,
  RiskSchema,
  ScheduleItemSchema,
} from './plan';

export const AGENT_NAMES = ['mastermind', 'workhorse', 'devils_advocate'] as const;
export const DELIVERABLES = ['schedule', 'budget', 'checklist'] as const;
export type Deliverable = (typeof DELIVERABLES)[number];

export const MastermindOutputSchema = z.object({
  summary: z.string().trim().min(1).max(400),
  steps: z
    .array(
      z.object({
        produces: z.enum(DELIVERABLES),
        focus: z.string().trim().min(1).max(240),
      }),
    )
    .min(1)
    .max(6),
});

export const ScheduleOutputSchema = z.object({ items: z.array(ScheduleItemSchema).min(3).max(20) });
export const BudgetOutputSchema = z.object({ lines: z.array(BudgetLineSchema).min(1).max(12) });
export const ChecklistOutputSchema = z.object({
  items: z.array(ChecklistItemSchema).min(3).max(40),
});

export const CriticOutputSchema = z.object({
  findings: z
    .array(
      z.object({
        area: z.enum(FINDING_AREAS),
        severity: z.enum(['blocking', 'advice']),
        message: z.string().trim().min(1).max(300),
      }),
    )
    .max(8),
  risks: z.array(RiskSchema).max(6),
});

export const AgentEventSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('turn'),
    agent: z.enum(AGENT_NAMES),
    round: z.number().int().min(0),
    headline: z.string().min(1).max(300),
    findings: z.array(FindingSchema),
  }),
  z.object({ type: z.literal('plan'), plan: PlanSchema }),
  z.object({ type: z.literal('error'), message: z.string().min(1).max(300) }),
]);

export type MastermindOutput = z.infer<typeof MastermindOutputSchema>;
export type CriticOutput = z.infer<typeof CriticOutputSchema>;
export type AgentEvent = z.infer<typeof AgentEventSchema>;
export type AgentName = (typeof AGENT_NAMES)[number];

// The organiser's input: the four things the brief names (event type, date, budget, guests) plus two optional extras.
// This schema is the single contract for the form, the API body and the agent prompts.
import { z } from 'zod';
import { EVENT_TYPES } from '../catalog/event-profiles';
import {
  MAX_BUDGET_INR,
  MAX_GUESTS,
  MAX_NOTES_LENGTH,
  MIN_BUDGET_INR,
  MIN_GUESTS,
} from '../limits';

export const TimeSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use a 24-hour time like 09:30');

export const EventRequestSchema = z.object({
  eventType: z.enum(EVENT_TYPES),
  date: z.iso.date(),
  budget: z.number().int().min(MIN_BUDGET_INR).max(MAX_BUDGET_INR),
  guests: z.number().int().min(MIN_GUESTS).max(MAX_GUESTS),
  startTime: TimeSchema.optional(),
  notes: z.string().trim().max(MAX_NOTES_LENGTH).optional(),
});

export type EventRequest = z.infer<typeof EventRequestSchema>;

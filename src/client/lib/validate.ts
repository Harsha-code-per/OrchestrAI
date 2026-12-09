// Form validation: the shared request schema decides what is valid; this file only turns its verdict into plain-language messages.
import { EVENT_TYPES, type EventType } from '../../shared/catalog/event-profiles';
import { daysBetween } from '../../shared/dates';
import {
  MAX_BUDGET_INR,
  MAX_GUESTS,
  MAX_NOTES_LENGTH,
  MIN_BUDGET_INR,
  MIN_GUESTS,
} from '../../shared/limits';
import { EventRequestSchema, type EventRequest } from '../../shared/schemas/request';
import { rupees } from './format';

export interface FormValues {
  eventType: EventType | '';
  date: string;
  budget: string;
  guests: string;
  startTime: string;
  notes: string;
}

export type FieldName = keyof FormValues;
export type FormErrors = Partial<Record<FieldName, string>>;

export const EMPTY_FORM: FormValues = {
  eventType: '',
  date: '',
  budget: '',
  guests: '',
  startTime: '',
  notes: '',
};

const MESSAGES: Record<FieldName, string> = {
  eventType: `Choose one: ${EVENT_TYPES.length.toString()} kinds of event are supported.`,
  date: 'Pick the date of the event.',
  budget: `Enter a budget between ${rupees(MIN_BUDGET_INR)} and ${rupees(MAX_BUDGET_INR)}, in whole rupees.`,
  guests: `Enter between ${String(MIN_GUESTS)} and ${MAX_GUESTS.toLocaleString('en-IN')} guests.`,
  startTime: 'Use a 24-hour time like 09:30, or leave it empty.',
  notes: `Keep the notes under ${String(MAX_NOTES_LENGTH)} characters.`,
};

function asRequest(values: FormValues): unknown {
  return {
    eventType: values.eventType === '' ? undefined : values.eventType,
    date: values.date,
    budget: values.budget.trim() === '' ? undefined : Number(values.budget),
    guests: values.guests.trim() === '' ? undefined : Number(values.guests),
    startTime: values.startTime === '' ? undefined : values.startTime,
    notes: values.notes.trim() === '' ? undefined : values.notes,
  };
}

/** Returns the request when valid, otherwise a message per field. `today` is YYYY-MM-DD in the planner's time zone. */
export function validateForm(
  values: FormValues,
  today: string,
): { request: EventRequest; errors: null } | { request: null; errors: FormErrors } {
  const parsed = EventRequestSchema.safeParse(asRequest(values));
  const errors: FormErrors = {};
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const field = issue.path[0] as FieldName;
      errors[field] ??= MESSAGES[field];
    }
  } else if (daysBetween(today, parsed.data.date) < 0) {
    errors.date = 'That date has already passed. Pick today or a later day.';
  }
  return parsed.success && Object.keys(errors).length === 0
    ? { request: parsed.data, errors: null }
    : { request: null, errors };
}

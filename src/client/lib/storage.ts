// Everything the app remembers lives in this browser's localStorage: the last plan and which tasks are ticked.
// Nothing is sent anywhere. Stored plans are validated again on load, so a stale or edited entry is ignored.
import { PlanSchema, type Plan } from '../../shared/schemas/plan';
import { logger } from './logger';

const PLAN_KEY = 'orchestrai:plan';
const CHECKED_KEY = 'orchestrai:checked';

function read(key: string): unknown {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? null : JSON.parse(raw);
  } catch (error) {
    logger.warn('could not read saved data', error);
    return null;
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    // Private mode or a full disk: the plan still works, it just is not remembered.
    logger.warn('could not save data', error);
  }
}

export function loadPlan(): Plan | null {
  const parsed = PlanSchema.safeParse(read(PLAN_KEY));
  return parsed.success ? parsed.data : null;
}

export function savePlan(plan: Plan): void {
  write(PLAN_KEY, plan);
  write(CHECKED_KEY, []);
}

/** Indexes of the checklist items the organiser has ticked off for the saved plan. */
export function loadChecked(): number[] {
  const stored = read(CHECKED_KEY);
  return Array.isArray(stored)
    ? stored.filter((value): value is number => typeof value === 'number')
    : [];
}

export function saveChecked(checked: readonly number[]): void {
  write(CHECKED_KEY, checked);
}

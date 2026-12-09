// Display formatting for money, dates and the plan's due dates, so every screen and export says them the same way.
import { addDays } from '../../shared/dates';

const RUPEES = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export function rupees(amount: number): string {
  return RUPEES.format(amount);
}

export function percentOf(amount: number, total: number): string {
  return `${String(Math.round((amount / total) * 100))}%`;
}

/** "Sat, 20 Dec 2026" for a YYYY-MM-DD date, independent of the viewer's time zone. */
export function longDate(dateIso: string): string {
  return new Date(`${dateIso}T00:00:00Z`).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/** When a task is due: the calendar date, or "on the day" for the event day itself. */
export function dueLabel(eventDate: string, daysBefore: number): string {
  return daysBefore === 0 ? 'On the day' : `By ${longDate(addDays(eventDate, -daysBefore))}`;
}

// Calendar arithmetic on plain YYYY-MM-DD strings and HH:MM clock times, in UTC so the server's time zone never matters.
import { MINUTES_PER_DAY } from './limits';

/** The planner works in Indian time: "today" and "in 3 days" mean the organiser's calendar. */
export const PLANNER_TIME_ZONE = 'Asia/Kolkata';

const MS_PER_DAY = MINUTES_PER_DAY * 60_000;

/** Today's date in the planner's time zone, as YYYY-MM-DD. */
export function todayIso(now: Date = new Date()): string {
  return now.toLocaleDateString('en-CA', { timeZone: PLANNER_TIME_ZONE });
}

/** Whole days from `fromIso` to `toIso`; negative when `toIso` is earlier. */
export function daysBetween(fromIso: string, toIso: string): number {
  return Math.round((Date.parse(toIso) - Date.parse(fromIso)) / MS_PER_DAY);
}

/** The date `days` after `dateIso` (before it when negative), as YYYY-MM-DD. */
export function addDays(dateIso: string, days: number): string {
  return new Date(Date.parse(dateIso) + days * MS_PER_DAY).toISOString().slice(0, 10);
}

/** "09:30" becomes 570. */
export function toMinutes(time: string): number {
  const [hours = '0', minutes = '0'] = time.split(':');
  return Number(hours) * 60 + Number(minutes);
}

/** 570 becomes "09:30". Values past midnight wrap, so callers check the day limit first. */
export function toClock(minutes: number): string {
  const wrapped = ((minutes % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  const hours = String(Math.floor(wrapped / 60)).padStart(2, '0');
  const mins = String(wrapped % 60).padStart(2, '0');
  return `${hours}:${mins}`;
}

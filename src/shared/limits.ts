// Every number with a meaning lives here once; the form, the API schema, the agents and the engine all import it.

/** Largest guest count the planner accepts (bigger events need a professional agency). */
export const MAX_GUESTS = 5000;
export const MIN_GUESTS = 1;

/** Budget bounds in rupees. The floor keeps the allocator's whole-rupee split meaningful. */
export const MIN_BUDGET_INR = 1000;
export const MAX_BUDGET_INR = 100_000_000;

/** Free-text notes the organiser can add; fenced and escaped before they reach any prompt. */
export const MAX_NOTES_LENGTH = 500;

/** How far ahead an event may be planned. */
export const MAX_DAYS_AHEAD = 730;

/** Devil's Advocate may send work back this many times before the engine repairs what is left. */
export const MAX_REVISION_ROUNDS = 2;

/** A budget category may drift from its guideline share by this band before it is flagged. */
export const SHARE_BAND = { low: 0.5, high: 1.6 } as const;

/** Contingency never drops below this share of the budget, whatever the band says. */
export const MIN_CONTINGENCY_SHARE = 0.05;

/** From this headcount a safety item (first aid, exits, emergency contact) is mandatory. */
export const SAFETY_GUEST_THRESHOLD = 30;

/** Events at least this long need a meal or a break in the schedule. */
export const BREAK_REQUIRED_MINUTES = 240;

/** A gap between two schedule items longer than this is idle time worth flagging. */
export const MAX_IDLE_GAP_MINUTES = 60;

/** An event planned with fewer days than this is a rush job and is warned about. */
export const RUSH_DAYS = 7;

export const MINUTES_PER_DAY = 24 * 60;

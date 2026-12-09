// The ground rules of the planner, written from the same limits the code enforces.
import {
  BREAK_REQUIRED_MINUTES,
  MAX_BUDGET_INR,
  MAX_DAYS_AHEAD,
  MAX_GUESTS,
  MIN_BUDGET_INR,
  MIN_CONTINGENCY_SHARE,
  RUSH_DAYS,
  SAFETY_GUEST_THRESHOLD,
  SHARE_BAND,
} from '../../../shared/limits';
import { rupees } from '../../lib/format';

const RULES: readonly string[] = [
  'Every event is a single day, in Indian time, with money in whole rupees.',
  `Budgets run from ${rupees(MIN_BUDGET_INR)} to ${rupees(MAX_BUDGET_INR)}, for up to ${MAX_GUESTS.toLocaleString('en-IN')} guests, up to ${String(MAX_DAYS_AHEAD)} days ahead.`,
  `A category may drift from its guideline share by ${String(SHARE_BAND.low)}x to ${String(SHARE_BAND.high)}x before it is flagged, and contingency is never below ${String(MIN_CONTINGENCY_SHARE * 100)}%.`,
  `From ${String(SAFETY_GUEST_THRESHOLD)} guests a safety task (first aid, exits, an emergency contact) is required.`,
  `An event of ${String(BREAK_REQUIRED_MINUTES / 60)} hours or more needs a meal or a break.`,
  `Planning with fewer than ${String(RUSH_DAYS)} days to go is flagged as a rush.`,
  'The plan is advice to review. It does not book anything.',
];

export function Assumptions(): React.JSX.Element {
  return (
    <section className="land" aria-labelledby="assume-title">
      <h2 id="assume-title" className="land__title">
        Ground rules
      </h2>
      <ul className="rules">
        {RULES.map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ul>
    </section>
  );
}

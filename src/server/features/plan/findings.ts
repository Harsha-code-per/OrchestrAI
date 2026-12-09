// Shared vocabulary of the checks: the context every check receives and the one constructor for a finding.
import type { EventRequest } from '../../../shared/schemas/request';
import type { Finding } from '../../../shared/schemas/plan';

export interface CheckContext {
  readonly request: EventRequest;
  /** Whole days between today and the event date. */
  readonly daysUntil: number;
  /** The revision round the draft belongs to (0 is the first draft). */
  readonly round: number;
}

/** A finding raised by the deterministic rules; always starts open. */
export function ruleFinding(
  ctx: CheckContext,
  what: Pick<Finding, 'code' | 'area' | 'severity' | 'message'>,
): Finding {
  return { ...what, round: ctx.round, source: 'rules', status: 'open' };
}

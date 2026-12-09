// The last step of a run: turn what the rounds produced into the delivered plan and its ledger of caught-and-fixed findings.
import type { MastermindOutput } from '../../../shared/schemas/agents';
import { daysBetween } from '../../../shared/dates';
import { PlanSchema, type Finding, type Plan, type Risk } from '../../../shared/schemas/plan';
import type { EventRequest } from '../../../shared/schemas/request';
import { checkDraft, type Draft } from '../plan/checks';
import { buildLedger, findingKey } from './ledger';

/** One look at a draft by the Devil's Advocate. */
export interface Inspection {
  readonly findings: Finding[];
  readonly risks: Risk[];
}

export const isBlocking = (finding: Finding): boolean => finding.severity === 'blocking';

export interface Outcome {
  readonly draft: Draft;
  readonly history: Inspection[];
  /** Rule findings the engine had to repair because the rounds ran out. */
  readonly repaired: Finding[];
}

export interface Delivery {
  readonly request: EventRequest;
  readonly brief: MastermindOutput;
  /** Today in the planner's time zone, and who wrote the plan (read last, because fallbacks happen during the run). */
  readonly today: string;
  readonly authorship: () => Plan['author'];
}

/** The ledger: every finding of every round and what became of it by the time the plan was delivered. */
function ledgerOf({ request, today }: Delivery, outcome: Outcome): Finding[] {
  const { draft, history, repaired } = outcome;
  const last = history.at(-1);
  const finalRules = checkDraft(draft, {
    request,
    daysUntil: daysBetween(today, request.date),
    round: history.length,
  });
  const stillTrue = [
    ...finalRules,
    ...(last?.findings ?? []).filter((finding) => finding.source === 'ai'),
  ];
  return buildLedger(
    history.map((entry) => entry.findings),
    new Set(stillTrue.map(findingKey)),
    new Set(repaired.map(findingKey)),
  );
}

/** Turn the run's outcome into the delivered plan. */
export function assemble(delivery: Delivery, outcome: Outcome): Plan {
  const ledger = ledgerOf(delivery, outcome);
  const open = ledger.some((finding) => finding.status === 'open' && isBlocking(finding));
  return PlanSchema.parse({
    request: delivery.request,
    summary: delivery.brief.summary,
    ...outcome.draft,
    risks: outcome.history.at(-1)?.risks ?? [],
    ledger,
    rounds: outcome.history.length - 1,
    verdict: open ? 'ready_with_notes' : 'ready',
    author: delivery.authorship(),
  });
}

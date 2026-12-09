// The "caught and fixed" ledger: every distinct finding of a run, with what finally became of it.
import type { Finding } from '../../../shared/schemas/plan';

/** Rule findings are the same finding when code and message match; model findings when area and severity match. */
export function findingKey(finding: Finding): string {
  return finding.source === 'rules'
    ? `rules:${finding.code}:${finding.message}`
    : `ai:${finding.area}:${finding.severity}`;
}

function statusOf(finding: Finding, stillPresent: boolean, repaired: boolean): Finding['status'] {
  if (stillPresent) return 'open';
  return repaired && finding.severity === 'blocking' ? 'repaired' : 'fixed';
}

/**
 * Collapse the findings of every round into one ledger, keeping the first sighting of each.
 * `finalKeys` are the findings still true in the delivered plan; `repairedKeys` were fixed by the engine, not the Workhorse.
 */
export function buildLedger(
  rounds: readonly (readonly Finding[])[],
  finalKeys: ReadonlySet<string>,
  repairedKeys: ReadonlySet<string>,
): Finding[] {
  const first = new Map<string, Finding>();
  for (const finding of rounds.flat()) {
    const key = findingKey(finding);
    if (!first.has(key)) first.set(key, finding);
  }
  return [...first.entries()].map(([key, finding]) => ({
    ...finding,
    status: statusOf(finding, finalKeys.has(key), repairedKeys.has(key)),
  }));
}

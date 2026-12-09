// What the Devil's Advocate found. Severity and outcome are always words; the stamp animation is decoration on top.
import type { Finding } from '../../shared/schemas/plan';

const STATUS_LABELS: Record<Finding['status'], string> = {
  open: 'Still open',
  fixed: 'Fixed by the Workhorse',
  repaired: 'Repaired by the engine',
};

interface Props {
  readonly findings: readonly Finding[];
  /** Show what became of each finding (the ledger); live turns do not know yet. */
  readonly showStatus?: boolean;
}

export function FindingList({ findings, showStatus = false }: Props): React.JSX.Element | null {
  if (findings.length === 0) return null;
  return (
    <ul className="findings">
      {findings.map((finding, index) => (
        <li
          key={`${finding.code}-${String(index)}`}
          className={`finding finding--${finding.severity}`}
        >
          <span className="finding__tag">
            {finding.severity === 'blocking' ? 'Blocking' : 'Advice'} · {finding.area}
          </span>
          <span className="finding__text">{finding.message}</span>
          {showStatus && (
            <span className={`stamp stamp--${finding.status}`}>
              {STATUS_LABELS[finding.status]}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

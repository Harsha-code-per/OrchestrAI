// The verdict first: is the plan ready, who wrote it, and how many problems the team caught on the way.
import type { Plan } from '../../../shared/schemas/plan';
import { AUTHOR_LABELS } from '../../config/agents';

export function Verdict({ plan }: { readonly plan: Plan }): React.JSX.Element {
  const caught = plan.ledger.filter(
    (finding) => finding.severity === 'blocking' && finding.status !== 'open',
  ).length;
  const ready = plan.verdict === 'ready';
  return (
    <div className={`verdict verdict--${plan.verdict}`}>
      <p className="verdict__headline">
        {ready ? 'Checked and ready to use' : 'Ready, with notes to read first'}
      </p>
      <p>{plan.summary}</p>
      <p className="verdict__meta">
        {AUTHOR_LABELS[plan.author]}. The Devil&apos;s Advocate sent work back {String(plan.rounds)}{' '}
        time(s) and caught {String(caught)} blocking problem(s) that were fixed before you saw the
        plan.
      </p>
    </div>
  );
}

// The budget split: each category with its amount, share, a meter and the reason, plus the per-guest figure.
import { BUDGET_CATEGORY_LABELS } from '../../../shared/catalog/categories';
import type { BudgetLine } from '../../../shared/schemas/plan';
import { percentOf, rupees } from '../../lib/format';

interface Props {
  readonly lines: readonly BudgetLine[];
  readonly budget: number;
  readonly guests: number;
}

export function BudgetSection({ lines, budget, guests }: Props): React.JSX.Element {
  return (
    <section className="block" aria-labelledby="budget-title">
      <h3 id="budget-title" className="block__title">
        Budget split
      </h3>
      <p className="block__lead">
        {rupees(budget)} in total, about {rupees(Math.round(budget / guests))} per guest.
      </p>
      <ul className="budget">
        {lines.map((line) => (
          <li key={line.category} className="budget__line">
            <span className="budget__name">{BUDGET_CATEGORY_LABELS[line.category]}</span>
            <span className="budget__amount">
              {rupees(line.amount)} · {percentOf(line.amount, budget)}
            </span>
            <meter
              className="budget__meter"
              min={0}
              max={budget}
              value={line.amount}
              aria-label={`${BUDGET_CATEGORY_LABELS[line.category]} share of budget`}
            />
            <span className="budget__reason">{line.reason}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

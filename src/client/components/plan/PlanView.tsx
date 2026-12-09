// The finished plan. Focus moves to its heading when a run completes so keyboard and screen-reader users land on the result.
import { useEffect, useRef } from 'react';
import { EVENT_PROFILES } from '../../../shared/catalog/event-profiles';
import type { Plan } from '../../../shared/schemas/plan';
import { longDate, rupees } from '../../lib/format';
import { FindingList } from '../FindingList';
import { BudgetSection } from './BudgetSection';
import { ChecklistSection } from './ChecklistSection';
import { ExportBar } from './ExportBar';
import { RisksSection } from './RisksSection';
import { ScheduleSection } from './ScheduleSection';
import { Verdict } from './Verdict';

interface Props {
  readonly plan: Plan;
  /** True right after a run finishes; false when the plan is restored from this browser. */
  readonly takeFocus: boolean;
}

export function PlanView({ plan, takeFocus }: Props): React.JSX.Element {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (takeFocus) heading.current?.focus();
  }, [takeFocus]);
  const { request } = plan;
  return (
    <section className="plan" aria-labelledby="plan-title">
      <h2 id="plan-title" className="plan__title" tabIndex={-1} ref={heading}>
        {EVENT_PROFILES[request.eventType].label}, {longDate(request.date)}
      </h2>
      <p className="plan__facts">
        {String(request.guests)} guests · {rupees(request.budget)}
      </p>
      <Verdict plan={plan} />
      <ExportBar plan={plan} />
      <ScheduleSection items={plan.schedule} />
      <BudgetSection lines={plan.budget} budget={request.budget} guests={request.guests} />
      <ChecklistSection items={plan.checklist} eventDate={request.date} />
      <RisksSection risks={plan.risks} />
      {plan.ledger.length > 0 && (
        <section className="block" aria-labelledby="ledger-title">
          <h3 id="ledger-title" className="block__title">
            Caught and fixed
          </h3>
          <p className="block__lead">
            Everything the Devil&apos;s Advocate raised, and what became of it.
          </p>
          <FindingList findings={plan.ledger} showStatus />
        </section>
      )}
    </section>
  );
}

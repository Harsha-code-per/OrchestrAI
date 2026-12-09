// The numbers and rules behind the checks, and what a plan contains.
import { Assumptions } from '../components/info/Assumptions';
import { BudgetGuide } from '../components/info/BudgetGuide';
import { Deliverables } from '../components/info/Deliverables';

export function GuidePage(): React.JSX.Element {
  return (
    <div className="stack">
      <Deliverables />
      <BudgetGuide />
      <Assumptions />
    </div>
  );
}

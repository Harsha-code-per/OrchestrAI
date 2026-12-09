// Everything under the planner that explains the product: workflow, what you get, why a team, and the FAQ.
import { Faq } from './Faq';
import { Outcome } from './Outcome';
import { Workflow } from './Workflow';

export function Landing(): React.JSX.Element {
  return (
    <div className="landing no-print">
      <Workflow />
      <Outcome />
      <Faq />
    </div>
  );
}

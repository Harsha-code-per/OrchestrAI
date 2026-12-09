// The last plan, on its own page. Reads the same run state as the planner, so a plan that just finished is here too.
import type { PagePath } from '../../shared/routes';
import { PlanView } from '../components/plan/PlanView';
import { PageLink } from '../components/shell/PageLink';
import type { RunState } from '../hooks/usePlanRun';

interface Props {
  readonly state: RunState;
  readonly onNavigate: (to: PagePath) => void;
}

export function MyPlanPage({ state, onNavigate }: Props): React.JSX.Element {
  if (state.status === 'running') {
    return (
      <p className="notice" role="status">
        The team is still working on your plan.{' '}
        <PageLink to="/planner" onNavigate={onNavigate}>
          Watch it on the planner
        </PageLink>
      </p>
    );
  }
  const plan = state.status === 'failed' ? null : state.plan;
  if (plan) return <PlanView plan={plan} takeFocus={false} />;
  return (
    <p className="notice">
      No plan yet.{' '}
      <PageLink to="/planner" onNavigate={onNavigate}>
        Brief the team
      </PageLink>{' '}
      and your plan will be kept here, in this browser.
    </p>
  );
}

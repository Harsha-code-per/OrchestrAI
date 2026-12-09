// The planner: the brief across the full width, and under it the team at work (or the explainer before the first run).
import type { EventRequest } from '../../shared/schemas/request';
import { RequestForm } from '../components/RequestForm';
import { Stage } from '../components/Stage';
import type { RunState } from '../hooks/usePlanRun';

interface Props {
  readonly state: RunState;
  readonly onSubmit: (request: EventRequest) => void;
}

export function PlannerPage({ state, onSubmit }: Props): React.JSX.Element {
  return (
    <>
      <RequestForm busy={state.status === 'running'} onSubmit={onSubmit} />
      <Stage state={state} />
    </>
  );
}

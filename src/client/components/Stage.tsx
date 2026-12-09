// The right-hand side of the screen: the explainer when idle, the war room while the team works, the plan when it is done.
import type { RunState } from '../hooks/usePlanRun';
import { AgentSeats } from './AgentSeats';
import { Routing } from './info/Routing';
import { PlanView } from './plan/PlanView';
import { WarRoom } from './WarRoom';

function HowItWorks(): React.JSX.Element {
  return (
    <section className="room" aria-labelledby="how-title">
      <h2 id="how-title" className="room__title">
        How the team works
      </h2>
      <AgentSeats speaking={null} />
      <Routing />
    </section>
  );
}

export function Stage({ state }: { readonly state: RunState }): React.JSX.Element {
  switch (state.status) {
    case 'running':
      return <WarRoom turns={state.turns} running />;
    case 'done':
      return (
        <>
          <PlanView plan={state.plan} takeFocus />
          <details className="history no-print">
            <summary>How the team got here</summary>
            <WarRoom turns={state.turns} running={false} />
          </details>
        </>
      );
    case 'failed':
      return (
        <p className="alert" role="alert">
          {state.message}
        </p>
      );
    case 'idle':
      return state.plan ? <PlanView plan={state.plan} takeFocus={false} /> : <HowItWorks />;
  }
}

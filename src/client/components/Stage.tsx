// The right-hand side of the screen: the explainer when idle, the war room while the team works, the plan when it is done.
import type { RunState } from '../hooks/usePlanRun';
import { AgentSeats } from './AgentSeats';
import { PlanView } from './plan/PlanView';
import { WarRoom } from './WarRoom';

function HowItWorks(): React.JSX.Element {
  return (
    <section className="room" aria-labelledby="how-title">
      <h2 id="how-title" className="room__title">
        How the team works
      </h2>
      <AgentSeats speaking={null} />
      <ol className="how">
        <li>
          <strong>Mastermind</strong> splits your brief into a schedule, a budget split and a
          checklist, and assigns each one.
        </li>
        <li>
          <strong>Workhorse</strong> builds each part using your date, budget, guests and notes.
        </li>
        <li>
          <strong>Devil&apos;s Advocate</strong> checks sums, clashing times, missing tasks and
          risks, and sends the work back until it holds up.
        </li>
      </ol>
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

// "How it works": the run from brief to plan, one step per card, with each agent's own shape.
import { WORKFLOW } from '../../config/landing';
import { AgentMark } from '../AgentSeats';

export function Workflow(): React.JSX.Element {
  return (
    <section className="land" id="workflow" aria-labelledby="workflow-title">
      <h2 id="workflow-title" className="land__title">
        How the team gets from your brief to a plan
      </h2>
      <ol className="steps">
        {WORKFLOW.map((step) => (
          <li key={step.title} className={`step step--${step.agent ?? 'you'}`}>
            {step.agent && <AgentMark name={step.agent} />}
            <h3 className="step__title">{step.title}</h3>
            <p>{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

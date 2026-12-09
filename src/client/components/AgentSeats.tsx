// The three agents as seats on a stage. The one that spoke last is lit; each has its own shape so colour is never the only cue.
import type { AgentName } from '../../shared/schemas/agents';
import { AGENT_PROFILES } from '../config/agents';

interface Props {
  readonly speaking: AgentName | null;
}

const SHAPES: Record<AgentName, React.JSX.Element> = {
  mastermind: <polygon points="20,3 35,12 35,28 20,37 5,28 5,12" />,
  workhorse: <rect x="6" y="6" width="28" height="28" rx="3" />,
  devils_advocate: <polygon points="20,4 36,35 4,35" />,
};

/** The agent's own shape, drawn the same everywhere it appears. */
export function AgentMark({ name }: { readonly name: AgentName }): React.JSX.Element {
  return (
    <svg className="seat__shape" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      {SHAPES[name]}
    </svg>
  );
}

export function AgentSeats({ speaking }: Props): React.JSX.Element {
  return (
    <ul className="seats" aria-label="The three agents">
      {AGENT_PROFILES.map((agent) => (
        <li
          key={agent.name}
          className={`seat seat--${agent.name}`}
          data-speaking={speaking === agent.name}
        >
          <AgentMark name={agent.name} />
          <span className="seat__name">{agent.title}</span>
          <span className="seat__role">{agent.role}</span>
          {speaking === agent.name && <span className="seat__status">Speaking</span>}
        </li>
      ))}
    </ul>
  );
}

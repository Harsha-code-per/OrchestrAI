// The war room: the three seats and the team's conversation, turn by turn, as it streams in.
import { AGENT_TITLES } from '../config/agents';
import type { Turn } from '../hooks/usePlanRun';
import { AgentSeats } from './AgentSeats';
import { FindingList } from './FindingList';

interface Props {
  readonly turns: readonly Turn[];
  readonly running: boolean;
}

export function WarRoom({ turns, running }: Props): React.JSX.Element {
  const last = turns.at(-1);
  return (
    <section className="room" aria-labelledby="room-title">
      <h2 id="room-title" className="room__title">
        The war room
      </h2>
      <AgentSeats speaking={running && last ? last.agent : null} />
      {turns.length === 0 && running && <p role="status">The Mastermind is reading your brief…</p>}
      <ol className="turns" aria-live="polite" aria-label="What the team said">
        {turns.map((turn, index) => (
          <li key={`${turn.agent}-${String(index)}`} className={`turn turn--${turn.agent}`}>
            <p className="turn__who">
              {AGENT_TITLES[turn.agent]}
              <span className="turn__round">
                {turn.round === 0 ? 'First pass' : `Round ${String(turn.round)}`}
              </span>
            </p>
            <p className="turn__said">{turn.headline}</p>
            <FindingList findings={turn.findings} />
          </li>
        ))}
      </ol>
    </section>
  );
}

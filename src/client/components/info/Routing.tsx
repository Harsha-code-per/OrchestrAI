// The route a brief takes, in one line a person can read at a glance, with the loop back that makes the team a team.
import { MAX_REVISION_ROUNDS } from '../../../shared/limits';

const STOPS = ['Your brief', 'Mastermind', 'Workhorse', "Devil's Advocate", 'Your plan'] as const;

export function Routing(): React.JSX.Element {
  return (
    <div className="route">
      <ol className="route__stops" aria-label="The route of a brief">
        {STOPS.map((stop) => (
          <li key={stop}>{stop}</li>
        ))}
      </ol>
      <p className="route__loop">
        Blocking problems go back to the Workhorse, up to {String(MAX_REVISION_ROUNDS)} times.
        Whatever is left, the engine repairs.
      </p>
    </div>
  );
}

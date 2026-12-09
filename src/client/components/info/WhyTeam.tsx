// Why three agents beat one: what the Devil's Advocate looks at, and a sample of the list it leaves next to your plan.
import { CHECKS, SAMPLE_LEDGER } from '../../config/landing';
import { FindingList } from '../FindingList';

export function WhyTeam(): React.JSX.Element {
  return (
    <section className="land land--split" aria-labelledby="argue-title">
      <div>
        <h2 id="argue-title" className="land__title">
          Why three agents beat one
        </h2>
        <p className="land__lead">
          One AI drafts a plan and misses its own mistakes. Here a second agent is paid to find
          them, and every catch is listed next to your plan.
        </p>
        <dl className="checks">
          {CHECKS.map((check) => (
            <div key={check.area}>
              <dt>{check.area}</dt>
              <dd>{check.text}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="sample" role="group" aria-labelledby="sample-title">
        <h3 id="sample-title" className="sample__title">
          Caught and fixed (an illustration)
        </h3>
        <FindingList findings={SAMPLE_LEDGER} showStatus />
      </div>
    </section>
  );
}

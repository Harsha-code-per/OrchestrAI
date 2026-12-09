// What you get, what the Devil's Advocate checks, and a sample of the caught-and-fixed list.
import { CHECKS, DELIVERABLES_COPY, SAMPLE_LEDGER } from '../../config/landing';
import { FindingList } from '../FindingList';

export function Outcome(): React.JSX.Element {
  return (
    <>
      <section className="land" aria-labelledby="deliver-title">
        <h2 id="deliver-title" className="land__title">
          Three things, ready to use
        </h2>
        <ul className="cards">
          {DELIVERABLES_COPY.map((item) => (
            <li key={item.title} className="cardlet">
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </li>
          ))}
        </ul>
        <p className="land__note">
          Copy the plan as text, download it as a calendar file with every slot and due date, or
          print it.
        </p>
      </section>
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
    </>
  );
}

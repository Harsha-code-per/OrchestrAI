// The first screen: the promise, two ways forward, and an illustrated run so the idea is clear before anything is typed.
import type { PagePath } from '../../../shared/routes';
import { AGENT_TITLES } from '../../config/agents';
import { DEMO_RUN } from '../../config/landing';
import { PageLink } from '../shell/PageLink';

interface Props {
  readonly onNavigate: (to: PagePath) => void;
  readonly headingRef: React.Ref<HTMLHeadingElement>;
}

export function Hero({ onNavigate, headingRef }: Props): React.JSX.Element {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__copy">
        <p className="hero__eyebrow">Event planning for organisers in India</p>
        <h1 id="hero-title" className="hero__title" tabIndex={-1} ref={headingRef}>
          Three agents. One plan that has been argued with.
        </h1>
        <p className="hero__lead">
          Tell us the event type, date, budget and guests. A Mastermind plans it, a Workhorse builds
          it, and a Devil&apos;s Advocate sends the work back until the schedule, the budget split
          and the checklist hold up.
        </p>
        <div className="hero__actions">
          <PageLink to="/planner" onNavigate={onNavigate} className="button">
            Start planning
          </PageLink>
          <a href="#workflow" className="button button--quiet">
            See how it works
          </a>
        </div>
        <ul className="hero__points">
          <li>Free, no sign-up</li>
          <li>Every mistake it caught is listed</li>
          <li>Copy, calendar file or print</li>
        </ul>
      </div>
      <figure className="demo">
        <figcaption className="demo__caption">An illustration of a run</figcaption>
        <ol className="demo__turns" aria-label="An illustration of a run">
          {DEMO_RUN.map((turn) => (
            <li key={turn.text} className={`turn turn--${turn.agent}`}>
              <p className="turn__who">{AGENT_TITLES[turn.agent]}</p>
              <p>{turn.text}</p>
            </li>
          ))}
        </ol>
      </figure>
    </section>
  );
}

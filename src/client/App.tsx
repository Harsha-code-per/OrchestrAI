// The whole screen: skip link, header, the promise, then the brief on one side and the team's work on the other.
import { Landing } from './components/landing/Landing';
import { RequestForm } from './components/RequestForm';
import { Stage } from './components/Stage';
import { usePlanRun } from './hooks/usePlanRun';

export function App(): React.JSX.Element {
  const { state, start } = usePlanRun();
  return (
    <>
      <a className="skip" href="#main">
        Skip to the planner
      </a>
      <header className="top no-print">
        <p className="brand">OrchestrAI</p>
        <nav className="top__nav" aria-label="Page sections">
          <a href="#planner">Planner</a>
          <a href="#workflow">How it works</a>
          <a href="#faq">Questions</a>
        </nav>
      </header>
      <main id="main" className="page">
        <section className="hero no-print" aria-labelledby="hero-title">
          <h1 id="hero-title" className="hero__title">
            Three agents. One plan that has been argued with.
          </h1>
          <p className="hero__lead">
            Tell us the event. A Mastermind plans it, a Workhorse builds it, and a Devil&apos;s
            Advocate sends the work back until the schedule, the budget split and the checklist hold
            up.
          </p>
          <ul className="hero__points">
            <li>Free, no sign-up</li>
            <li>Schedule, budget split and checklist</li>
            <li>Every mistake it caught is listed</li>
          </ul>
        </section>
        <div className="workspace" id="planner">
          <div className="workspace__brief no-print">
            <RequestForm busy={state.status === 'running'} onSubmit={start} />
          </div>
          <div className="workspace__stage">
            <Stage state={state} />
          </div>
        </div>
        <Landing />
      </main>
      <footer className="foot no-print">
        <p>
          Your brief is used to make one plan and is never stored on our server. Saved plans stay in
          this browser.
        </p>
        <p>
          An open-source entry for the PromptWars Agent Trio challenge.{' '}
          <a href="https://github.com/Harsha-code-per/OrchestrAI">Source code on GitHub</a>
        </p>
      </footer>
    </>
  );
}

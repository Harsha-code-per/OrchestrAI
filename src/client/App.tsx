// The whole screen: skip link, header, the promise, then the brief on one side and the team's work on the other.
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
        <p className="top__tag">An event planner run by three agents</p>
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
        </section>
        <div className="workspace">
          <div className="workspace__brief no-print">
            <RequestForm busy={state.status === 'running'} onSubmit={start} />
          </div>
          <div className="workspace__stage">
            <Stage state={state} />
          </div>
        </div>
      </main>
      <footer className="foot no-print">
        <p>
          Your brief is used to make one plan and is never stored on our server. Saved plans stay in
          this browser.
        </p>
      </footer>
    </>
  );
}

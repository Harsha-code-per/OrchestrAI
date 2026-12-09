// The app shell: a sidebar, and the page for the current address. Run state lives here so the planner and "My plan" share it.
import { useEffect, useRef } from 'react';
import type { PagePath } from '../shared/routes';
import { Page } from './components/shell/Page';
import { Sidebar } from './components/shell/Sidebar';
import { NOT_FOUND, PAGES } from './config/pages';
import { usePlanRun, type RunState } from './hooks/usePlanRun';
import { useRoute } from './hooks/useRoute';
import { FaqPage } from './pages/FaqPage';
import { GuidePage } from './pages/GuidePage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { LandingPage } from './pages/LandingPage';
import { MyPlanPage } from './pages/MyPlanPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PlannerPage } from './pages/PlannerPage';

const hasPlan = (state: RunState): boolean =>
  state.status === 'done' || (state.status === 'idle' && state.plan !== null);

export function App(): React.JSX.Element {
  const { state, start } = usePlanRun();
  const { page, navigate } = useRoute();
  const heading = useRef<HTMLHeadingElement>(null);
  const arrived = useRef(false);
  const info = page ? PAGES[page] : NOT_FOUND;

  // Moving to another page names it in the tab and moves focus to its heading; the first load keeps the browser's own focus.
  useEffect(() => {
    document.title = page === '/' ? info.title : `${info.title} · OrchestrAI`;
    if (arrived.current) {
      window.scrollTo(0, 0);
      heading.current?.focus();
    }
    arrived.current = true;
  }, [info, page]);

  if (page === '/') return <LandingPage onNavigate={navigate} headingRef={heading} />;

  const views: Record<Exclude<PagePath, '/'>, React.JSX.Element> = {
    '/planner': <PlannerPage state={state} onSubmit={start} />,
    '/plan': <MyPlanPage state={state} onNavigate={navigate} />,
    '/how-it-works': <HowItWorksPage />,
    '/guide': <GuidePage />,
    '/faq': <FaqPage />,
  };

  return (
    <div className="shell">
      <a className="skip" href="#main">
        Skip to the page
      </a>
      <Sidebar page={page} onNavigate={navigate} hasPlan={hasPlan(state)} />
      <main id="main" className="main">
        <Page info={info} headingRef={heading}>
          {page ? views[page] : <NotFoundPage onNavigate={navigate} />}
        </Page>
      </main>
    </div>
  );
}

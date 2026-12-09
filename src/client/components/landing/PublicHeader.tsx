// The public header: the brand, the sections of this page, and the way into the planner.
import type { PagePath } from '../../../shared/routes';
import { PageLink } from '../shell/PageLink';

export function PublicHeader({
  onNavigate,
}: {
  readonly onNavigate: (to: PagePath) => void;
}): React.JSX.Element {
  return (
    <header className="pub__bar">
      <div className="pub__wrap pub__barin">
        <PageLink to="/" onNavigate={onNavigate} current className="pub__brand">
          OrchestrAI
        </PageLink>
        <nav aria-label="This page">
          <ul className="pub__links">
            <li>
              <a href="#workflow">How it works</a>
            </li>
            <li>
              <a href="#deliver">What you get</a>
            </li>
            <li>
              <a href="#faq">Questions</a>
            </li>
          </ul>
        </nav>
        <PageLink to="/planner" onNavigate={onNavigate} className="button pub__cta">
          Open the planner
        </PageLink>
      </div>
    </header>
  );
}

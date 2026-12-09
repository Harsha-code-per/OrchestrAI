// The app's sidebar: where you are, where you can go, and a reminder of what is kept. On a phone it becomes the top bar.
import { PAGE_PATHS, type PagePath } from '../../../shared/routes';
import { PAGES } from '../../config/pages';
import { PageLink } from './PageLink';

interface Props {
  readonly page: PagePath | null;
  readonly onNavigate: (to: PagePath) => void;
  /** A plan is saved in this browser, so "My plan" has something to show. */
  readonly hasPlan: boolean;
}

export function Sidebar({ page, onNavigate, hasPlan }: Props): React.JSX.Element {
  return (
    <aside className="side no-print">
      <PageLink to="/" onNavigate={onNavigate} className="side__brand">
        OrchestrAI
      </PageLink>
      <p className="side__tag">An event planner run by three agents</p>
      <nav aria-label="Pages">
        <ul className="side__nav">
          {PAGE_PATHS.map((path) => (
            <li key={path}>
              <PageLink to={path} onNavigate={onNavigate} current={page === path}>
                {PAGES[path].label}
                {path === '/plan' && hasPlan && <span className="side__badge">saved</span>}
              </PageLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="side__foot">
        <p>Your brief is never stored on our server. Saved plans stay in this browser.</p>
        <a href="https://github.com/Harsha-code-per/OrchestrAI">Source code on GitHub</a>
      </div>
    </aside>
  );
}

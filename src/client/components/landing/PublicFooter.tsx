// The public footer: the other pages, the privacy promise and the source.
import type { PagePath } from '../../../shared/routes';
import { APP_NAV, PAGES } from '../../config/pages';
import { PageLink } from '../shell/PageLink';

export function PublicFooter({
  onNavigate,
}: {
  readonly onNavigate: (to: PagePath) => void;
}): React.JSX.Element {
  return (
    <footer className="pub__foot">
      <div className="pub__wrap pub__footin">
        <div>
          <p className="pub__brand">OrchestrAI</p>
          <p>Your brief makes one plan and is not stored on our server.</p>
        </div>
        <nav aria-label="More pages">
          <ul className="pub__links">
            {APP_NAV.map((path) => (
              <li key={path}>
                <PageLink to={path} onNavigate={onNavigate}>
                  {PAGES[path].label}
                </PageLink>
              </li>
            ))}
          </ul>
        </nav>
        <p>
          An open-source entry for the PromptWars Agent Trio challenge.{' '}
          <a href="https://github.com/Harsha-code-per/OrchestrAI">Source code on GitHub</a>
        </p>
      </div>
    </footer>
  );
}

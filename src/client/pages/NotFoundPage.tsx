// An address that is not a page of the app.
import type { PagePath } from '../../shared/routes';
import { PageLink } from '../components/shell/PageLink';

export function NotFoundPage({
  onNavigate,
}: {
  readonly onNavigate: (to: PagePath) => void;
}): React.JSX.Element {
  return (
    <p className="notice">
      Try the{' '}
      <PageLink to="/planner" onNavigate={onNavigate}>
        planner
      </PageLink>
      , or pick a page from the sidebar.
    </p>
  );
}

// The closing call to action, with the kinds of event it plans.
import type { PagePath } from '../../../shared/routes';
import { EVENT_LABELS } from '../../config/landing';
import { PageLink } from '../shell/PageLink';

export function CtaBand({
  onNavigate,
}: {
  readonly onNavigate: (to: PagePath) => void;
}): React.JSX.Element {
  return (
    <section className="cta" aria-labelledby="cta-title">
      <h2 id="cta-title" className="cta__title">
        Brief the team in a minute.
      </h2>
      <ul className="cta__tags" aria-label="Events it plans">
        {EVENT_LABELS.map((label) => (
          <li key={label}>{label}</li>
        ))}
      </ul>
      <PageLink to="/planner" onNavigate={onNavigate} className="button button--light">
        Start planning
      </PageLink>
    </section>
  );
}

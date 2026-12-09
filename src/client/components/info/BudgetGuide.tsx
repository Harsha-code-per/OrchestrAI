// The guideline numbers behind every check, straight from the catalogue the engine reads, so this page cannot disagree with the plans.
import { BUDGET_CATEGORY_LABELS } from '../../../shared/catalog/categories';
import {
  BUDGET_CATEGORIES,
  EVENT_PROFILES,
  EVENT_TYPES,
  type EventType,
} from '../../../shared/catalog/event-profiles';
import { rupees } from '../../lib/format';

const percent = (share: number): string => `${String(Math.round(share * 100))}%`;

function Profile({ type }: { readonly type: EventType }): React.JSX.Element {
  const profile = EVENT_PROFILES[type];
  return (
    <li className="cardlet guide">
      <h3>{profile.label}</h3>
      <p className="guide__meta">
        About {String(profile.durationMinutes / 60)} hours from {profile.defaultStart}. Food and
        drink at least {rupees(profile.minCateringPerGuest)} a guest.
      </p>
      <dl className="guide__shares">
        {BUDGET_CATEGORIES.map((category) => (
          <div key={category}>
            <dt>{BUDGET_CATEGORY_LABELS[category]}</dt>
            <dd>{percent(profile.shares[category])}</dd>
          </div>
        ))}
      </dl>
      <p className="guide__meta">Checklist must cover: {profile.requiredTopics.join(', ')}.</p>
    </li>
  );
}

export function BudgetGuide(): React.JSX.Element {
  return (
    <section className="land" aria-labelledby="guide-title">
      <h2 id="guide-title" className="land__title">
        What a sensible budget looks like
      </h2>
      <ul className="cards cards--wide">
        {EVENT_TYPES.map((type) => (
          <Profile key={type} type={type} />
        ))}
      </ul>
    </section>
  );
}

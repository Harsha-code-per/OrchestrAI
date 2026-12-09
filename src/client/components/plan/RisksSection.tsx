// What could go wrong on the day, each with the way to blunt it.
import type { Risk } from '../../../shared/schemas/plan';

export function RisksSection({
  risks,
}: {
  readonly risks: readonly Risk[];
}): React.JSX.Element | null {
  if (risks.length === 0) return null;
  return (
    <section className="block" aria-labelledby="risks-title">
      <h3 id="risks-title" className="block__title">
        Risks to watch
      </h3>
      <ul className="risks">
        {risks.map((risk) => (
          <li key={risk.title} className="risks__item">
            <strong>{risk.title}</strong>
            <span>{risk.mitigation}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

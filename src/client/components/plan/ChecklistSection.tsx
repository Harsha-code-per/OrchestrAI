// The checklist, most urgent first, with tick-boxes that are remembered in this browser.
import type { ChecklistItem } from '../../../shared/schemas/plan';
import { useChecklist } from '../../hooks/useChecklist';
import { dueLabel } from '../../lib/format';

interface Props {
  readonly items: readonly ChecklistItem[];
  readonly eventDate: string;
}

export function ChecklistSection({ items, eventDate }: Props): React.JSX.Element {
  const { done, toggle } = useChecklist();
  const ordered = items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => b.item.dueDaysBefore - a.item.dueDaysBefore);
  const finished = ordered.filter(({ index }) => done.has(index)).length;
  return (
    <section className="block" aria-labelledby="checklist-title">
      <h3 id="checklist-title" className="block__title">
        Checklist
      </h3>
      <p className="block__lead" role="status">
        {String(finished)} of {String(items.length)} done
      </p>
      <ul className="checklist">
        {ordered.map(({ item, index }) => (
          <li key={`${item.topic}:${item.title}`} className="checklist__item">
            <label>
              <input
                type="checkbox"
                checked={done.has(index)}
                onChange={() => {
                  toggle(index);
                }}
              />
              <span className="checklist__text">
                {item.title}
                <span className="checklist__meta">
                  {dueLabel(eventDate, item.dueDaysBefore)} · {item.owner}
                </span>
              </span>
            </label>
          </li>
        ))}
      </ul>
    </section>
  );
}

// The run of show, in time order.
import type { ScheduleItem } from '../../../shared/schemas/plan';

export function ScheduleSection({
  items,
}: {
  readonly items: readonly ScheduleItem[];
}): React.JSX.Element {
  return (
    <section className="block" aria-labelledby="schedule-title">
      <h3 id="schedule-title" className="block__title">
        Schedule
      </h3>
      <ol className="schedule">
        {items.map((item, index) => (
          <li key={`${item.start}-${String(index)}`} className="schedule__item">
            <time className="schedule__time">
              {item.start} to {item.end}
            </time>
            <span className="schedule__title">{item.title}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

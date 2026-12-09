// The three things every plan contains.
import { DELIVERABLES_COPY } from '../../config/landing';

export function Deliverables(): React.JSX.Element {
  return (
    <section className="land" id="deliver" aria-labelledby="deliver-title">
      <h2 id="deliver-title" className="land__title">
        Three things, ready to use
      </h2>
      <ul className="cards">
        {DELIVERABLES_COPY.map((item) => (
          <li key={item.title} className="cardlet">
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </li>
        ))}
      </ul>
      <p className="land__note">
        Copy the plan as text, download it as a calendar file with every slot and due date, or print
        it.
      </p>
    </section>
  );
}

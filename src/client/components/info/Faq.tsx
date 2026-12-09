// Plain answers to the questions an organiser asks before trusting a plan, and the event types covered.
import { EVENT_LABELS, FAQ } from '../../config/landing';

export function Faq(): React.JSX.Element {
  return (
    <section className="land" id="faq" aria-labelledby="faq-title">
      <h2 id="faq-title" className="land__title">
        Questions, answered
      </h2>
      <ul className="tags" aria-label="Events it plans">
        {EVENT_LABELS.map((label) => (
          <li key={label}>{label}</li>
        ))}
      </ul>
      <div className="faq">
        {FAQ.map((item) => (
          <details key={item.question}>
            <summary>{item.question}</summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

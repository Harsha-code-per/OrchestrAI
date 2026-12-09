// The event-type radios: one fieldset with a legend, so a screen reader announces "What kind of event?" with the group.
import { EVENT_PROFILES, EVENT_TYPES, type EventType } from '../../shared/catalog/event-profiles';

interface Props {
  readonly value: EventType | '';
  readonly error?: string | undefined;
  readonly onChange: (type: EventType) => void;
}

export function EventTypeChoice({ value, error, onChange }: Props): React.JSX.Element {
  return (
    <fieldset className="field" aria-describedby={error ? 'eventType-error' : undefined}>
      <legend className="field__label">What kind of event?</legend>
      <div className="choices">
        {EVENT_TYPES.map((type) => (
          <label key={type} className="choice">
            <input
              type="radio"
              name="eventType"
              value={type}
              checked={value === type}
              onChange={() => {
                onChange(type);
              }}
            />
            <span>{EVENT_PROFILES[type].label}</span>
          </label>
        ))}
      </div>
      {error && (
        <p id="eventType-error" className="field__error">
          {error}
        </p>
      )}
    </fieldset>
  );
}

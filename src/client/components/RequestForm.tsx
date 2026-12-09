// The brief's four inputs (event type, date, budget, guests) plus an optional start time and notes, with examples one tap away.
import { useEffect, useRef } from 'react';
import type { EventRequest } from '../../shared/schemas/request';
import { EXAMPLES } from '../config/examples';
import { useRequestForm } from '../hooks/useRequestForm';
import { ErrorSummary } from './ErrorSummary';
import { EventTypeChoice } from './EventTypeChoice';
import { Fields, NotesField, SCALE_FIELDS, WHEN_FIELDS } from './FormFields';

interface Props {
  readonly busy: boolean;
  readonly onSubmit: (request: EventRequest) => void;
}

export function RequestForm({ busy, onSubmit }: Props): React.JSX.Element {
  const form = useRequestForm();
  const summary = useRef<HTMLDivElement>(null);
  const errorKey = Object.keys(form.errors).join();

  useEffect(() => {
    if (errorKey) summary.current?.focus();
  }, [errorKey]);

  const handle = (event: React.SyntheticEvent): void => {
    event.preventDefault();
    const request = form.submit();
    if (request) onSubmit(request);
  };

  return (
    <form className="form" onSubmit={handle} noValidate aria-labelledby="form-title">
      <div className="form__head">
        <h2 id="form-title" className="form__title">
          Brief the team
        </h2>
        <div className="examples" role="group" aria-label="Try an example">
          <span className="examples__label" aria-hidden="true">
            Try an example:
          </span>
          {EXAMPLES.map((example) => (
            <button
              key={example.label}
              type="button"
              className="chip"
              onClick={() => {
                form.applyExample(example);
              }}
            >
              {example.label}
            </button>
          ))}
        </div>
      </div>
      {errorKey && <ErrorSummary ref={summary} errors={form.errors} />}
      <EventTypeChoice
        value={form.values.eventType}
        error={form.errors.eventType}
        onChange={(type) => {
          form.setField('eventType', type);
        }}
      />
      <div className="form__grid">
        <Fields specs={WHEN_FIELDS} form={form} />
        <Fields specs={SCALE_FIELDS} form={form} />
      </div>
      <NotesField form={form} />
      <div className="form__foot">
        <p className="form__privacy">Your brief makes one plan and is not stored on our server.</p>
        <button type="submit" className="button" disabled={busy}>
          {busy ? 'The team is working…' : 'Assemble the team'}
        </button>
      </div>
    </form>
  );
}

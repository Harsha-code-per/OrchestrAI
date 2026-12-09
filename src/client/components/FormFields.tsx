// The form's text-like inputs, described as data so one component renders every field and each gets the same label, hint and error wiring.
import {
  MAX_BUDGET_INR,
  MAX_GUESTS,
  MAX_NOTES_LENGTH,
  MIN_BUDGET_INR,
  MIN_GUESTS,
} from '../../shared/limits';
import type { RequestForm } from '../hooks/useRequestForm';
import type { FieldName } from '../lib/validate';
import { Field } from './Field';

interface Spec {
  readonly name: Exclude<FieldName, 'eventType' | 'notes'>;
  readonly label: string;
  readonly type: 'date' | 'time' | 'number';
  readonly hint?: string;
  readonly min?: number;
  readonly max?: number;
}

const inr = (amount: number): string => `₹${amount.toLocaleString('en-IN')}`;

export const WHEN_FIELDS: readonly Spec[] = [
  { name: 'date', label: 'Date', type: 'date', hint: 'Today or a later day' },
  {
    name: 'startTime',
    label: 'Start time (optional)',
    type: 'time',
    hint: 'Left empty, the usual start for the event',
  },
];

export const SCALE_FIELDS: readonly Spec[] = [
  {
    name: 'budget',
    label: 'Budget in ₹',
    type: 'number',
    hint: `${inr(MIN_BUDGET_INR)} to ${inr(MAX_BUDGET_INR)}`,
    min: MIN_BUDGET_INR,
    max: MAX_BUDGET_INR,
  },
  {
    name: 'guests',
    label: 'Guests',
    type: 'number',
    hint: `${String(MIN_GUESTS)} to ${MAX_GUESTS.toLocaleString('en-IN')}`,
    min: MIN_GUESTS,
    max: MAX_GUESTS,
  },
];

interface FieldsProps {
  readonly specs: readonly Spec[];
  readonly form: RequestForm;
}

export function Fields({ specs, form }: FieldsProps): React.JSX.Element {
  return (
    <>
      {specs.map((spec) => (
        <Field
          key={spec.name}
          name={spec.name}
          label={spec.label}
          error={form.errors[spec.name]}
          hint={spec.hint}
        >
          <input
            id={spec.name}
            type={spec.type}
            inputMode={spec.type === 'number' ? 'numeric' : undefined}
            min={spec.type === 'date' ? form.today : spec.min}
            max={spec.max}
            value={form.values[spec.name]}
            onChange={(event) => {
              form.setField(spec.name, event.target.value);
            }}
          />
        </Field>
      ))}
    </>
  );
}

export function NotesField({ form }: { readonly form: RequestForm }): React.JSX.Element {
  return (
    <Field
      name="notes"
      label="Anything the team should know? (optional)"
      error={form.errors.notes}
      hint={`${String(form.values.notes.length)} of ${String(MAX_NOTES_LENGTH)} characters`}
    >
      <textarea
        id="notes"
        rows={3}
        value={form.values.notes}
        onChange={(event) => {
          form.setField('notes', event.target.value);
        }}
      />
    </Field>
  );
}

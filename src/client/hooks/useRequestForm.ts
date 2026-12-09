// Form state: field values, the errors from the last submit, and the three ways to change them (type, example, submit).
import { useState } from 'react';
import { addDays, todayIso } from '../../shared/dates';
import type { EventRequest } from '../../shared/schemas/request';
import type { Example } from '../config/examples';
import {
  EMPTY_FORM,
  validateForm,
  type FieldName,
  type FormErrors,
  type FormValues,
} from '../lib/validate';

export interface RequestForm {
  readonly values: FormValues;
  readonly errors: FormErrors;
  readonly today: string;
  setField: (field: FieldName, value: string) => void;
  applyExample: (example: Example) => void;
  /** Validate; returns the request when valid, otherwise records the errors and returns null. */
  submit: () => EventRequest | null;
}

export function useRequestForm(): RequestForm {
  const [values, setValues] = useState<FormValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const today = todayIso();

  return {
    values,
    errors,
    today,
    setField: (field, value) => {
      setValues((current) => ({ ...current, [field]: value }));
    },
    applyExample: (example) => {
      setErrors({});
      setValues({
        eventType: example.eventType,
        date: addDays(today, example.daysAhead),
        budget: String(example.budget),
        guests: String(example.guests),
        startTime: example.startTime,
        notes: example.notes,
      });
    },
    submit: () => {
      const result = validateForm(values, today);
      setErrors(result.errors ?? {});
      return result.request;
    },
  };
}

// A linked list of what is wrong with the form. It takes focus on a failed submit so a screen reader announces it first.
import { forwardRef } from 'react';
import type { FormErrors } from '../lib/validate';

const TARGETS: Record<string, string> = { eventType: 'form-title' };

export const ErrorSummary = forwardRef<HTMLDivElement, { readonly errors: FormErrors }>(
  function ErrorSummary({ errors }, ref) {
    return (
      <div ref={ref} className="summary" role="alert" tabIndex={-1}>
        <p className="summary__title">
          Please fix {Object.keys(errors).length === 1 ? 'this' : 'these'} before the team starts:
        </p>
        <ul>
          {Object.entries(errors).map(([field, message]) => (
            <li key={field}>
              <a href={`#${TARGETS[field] ?? field}`}>{message}</a>
            </li>
          ))}
        </ul>
      </div>
    );
  },
);

// One-tap hand-offs: copy the plan as text for a group chat, download it as a calendar file, or print it.
import { useState } from 'react';
import type { Plan } from '../../../shared/schemas/plan';
import { planToIcs, planToText } from '../../lib/exports';

function download(name: string, type: string, content: string): void {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

export function ExportBar({ plan }: { readonly plan: Plan }): React.JSX.Element {
  const [message, setMessage] = useState('');
  const copy = (): void => {
    navigator.clipboard.writeText(planToText(plan)).then(
      () => {
        setMessage('Plan copied. Paste it into WhatsApp or an email.');
      },
      () => {
        setMessage('Copying is blocked in this browser. Use Print or the calendar file instead.');
      },
    );
  };
  return (
    <div className="exports no-print">
      <button type="button" className="button button--quiet" onClick={copy}>
        Copy as text
      </button>
      <button
        type="button"
        className="button button--quiet"
        onClick={() => {
          download('event-plan.ics', 'text/calendar', planToIcs(plan));
          setMessage('Calendar file downloaded.');
        }}
      >
        Download calendar (.ics)
      </button>
      <button
        type="button"
        className="button button--quiet"
        onClick={() => {
          window.print();
        }}
      >
        Print
      </button>
      <p className="exports__status" role="status">
        {message}
      </p>
    </div>
  );
}

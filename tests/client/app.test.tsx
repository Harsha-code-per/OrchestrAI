// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../src/client/App';
import { savePlan } from '../../src/client/lib/storage';
import { PlanView } from '../../src/client/components/plan/PlanView';
import { WarRoom } from '../../src/client/components/WarRoom';
import type { Plan } from '../../src/shared/schemas/plan';
import { asSse, runEvents, samplePlan } from '../support/fixtures';

const BIRTHDAY = /Birthday party, 25 guests/;

async function serve(): Promise<void> {
  const body = asSse(await runEvents());
  vi.stubGlobal(
    'fetch',
    vi.fn().mockImplementation(() => Promise.resolve(new Response(body))),
  );
}

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState(null, '', '/planner');
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('the brief to plan flow', () => {
  it('explains the team first, then takes an example through the war room to a focused plan', async () => {
    await serve();
    const user = userEvent.setup();
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Plan an event');
    expect(screen.getByRole('heading', { name: 'How the team works' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: BIRTHDAY }));
    expect(screen.getByLabelText('Guests')).toHaveValue(25);
    expect(screen.getByRole('radio', { name: 'Birthday party' })).toBeChecked();
    await user.click(screen.getByRole('button', { name: 'Assemble the team' }));

    const heading = await screen.findByRole('heading', { level: 2, name: /Birthday party,/ });
    await waitFor(() => {
      expect(heading).toHaveFocus();
    });
    expect(screen.getByText('Checked and ready to use')).toBeInTheDocument();
    for (const section of ['Schedule', 'Budget split', 'Checklist', 'Risks to watch']) {
      expect(screen.getByRole('heading', { level: 3, name: section })).toBeInTheDocument();
    }
    expect(screen.getByText(/Decorate and arrange seating/)).toBeInTheDocument();
    expect(screen.getByText(/₹25,000 in total/)).toBeInTheDocument();
    await user.click(screen.getByText('How the team got here'));
    expect(screen.getByRole('list', { name: 'What the team said' })).toBeInTheDocument();
  });

  it('remembers which tasks are ticked, and restores the saved plan after a reload without stealing focus', async () => {
    savePlan(await samplePlan());
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    expect(screen.queryByRole('heading', { name: 'How the team works' })).not.toBeInTheDocument();
    const status = screen.getByText(/of 9 done/);
    expect(status).toHaveTextContent('0 of 9 done');
    expect(document.body).toHaveFocus();
    await user.click(screen.getAllByRole('checkbox')[0]!);
    expect(status).toHaveTextContent('1 of 9 done');
    unmount();
    render(<App />);
    expect(screen.getByText(/of 9 done/)).toHaveTextContent('1 of 9 done');
    expect(screen.getAllByRole('checkbox')[0]).toBeChecked();
  });
});

describe('every input reaches the planner', () => {
  it('sends the event type, date, start time, budget, guests and notes exactly as entered', async () => {
    await serve();
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('radio', { name: 'Workshop' }));
    fireEvent.change(screen.getByLabelText('Date'), { target: { value: '2027-03-01' } });
    fireEvent.change(screen.getByLabelText('Start time (optional)'), {
      target: { value: '14:30' },
    });
    await user.type(screen.getByLabelText('Budget in ₹'), '40000');
    await user.type(screen.getByLabelText('Guests'), '60');
    await user.type(screen.getByLabelText(/Anything the team should know/), 'Bring chairs');
    expect(screen.getByText('12 of 500 characters')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Assemble the team' }));
    await screen.findByRole('heading', { level: 2, name: /Birthday party,/ }); // the canned stream is the birthday plan; this test checks what was sent
    const init = vi.mocked(fetch).mock.calls[0]?.[1];
    expect(JSON.parse(init?.body as string)).toEqual({
      eventType: 'workshop',
      date: '2027-03-01',
      budget: 40000,
      guests: 60,
      startTime: '14:30',
      notes: 'Bring chairs',
    });
  });
});

describe('form validation', () => {
  it('names every problem in a linked summary that takes focus, and marks each field invalid', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Assemble the team' }));
    const summary = screen.getByRole('alert');
    await waitFor(() => {
      expect(summary).toHaveFocus();
    });
    expect(within(summary).getAllByRole('link')).toHaveLength(4);
    expect(screen.getByLabelText('Date')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText('Guests')).toHaveAccessibleDescription(
      /Enter between 1 and 5,000 guests/,
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('when the planner fails', () => {
  it('tells the organiser what happened instead of leaving the screen blank', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValue(
          new Response(JSON.stringify({ error: { message: 'Too many plans.' } }), { status: 429 }),
        ),
    );
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: BIRTHDAY }));
    await user.click(screen.getByRole('button', { name: 'Assemble the team' }));
    expect(await screen.findByText('Too many plans.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Assemble the team' })).toBeEnabled();
  });
});

describe('hand-offs', () => {
  it('copies the plan as text, downloads a calendar file and prints', async () => {
    savePlan(await samplePlan());
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Copy as text' }));
    expect(await screen.findByText(/Plan copied/)).toBeInTheDocument();
    expect(await navigator.clipboard.readText()).toContain('SCHEDULE');

    const blobs: Blob[] = [];
    URL.createObjectURL = vi.fn((blob: Blob) => {
      blobs.push(blob);
      return 'blob:plan';
    });
    URL.revokeObjectURL = vi.fn();
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => undefined);
    await user.click(screen.getByRole('button', { name: 'Download calendar (.ics)' }));
    expect(click).toHaveBeenCalledOnce();
    expect(await blobs[0]?.text()).toContain('BEGIN:VCALENDAR');
    expect(screen.getByText('Calendar file downloaded.')).toBeInTheDocument();

    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    await user.click(screen.getByRole('button', { name: 'Print' }));
    expect(print).toHaveBeenCalledOnce();
  });

  it('says so, and points to the other exports, when the browser blocks the clipboard', async () => {
    savePlan(await samplePlan());
    const user = userEvent.setup();
    render(<App />);
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'));
    await user.click(screen.getByRole('button', { name: 'Copy as text' }));
    expect(await screen.findByText(/Copying is blocked/)).toBeInTheDocument();
  });
});

describe("what the Devil's Advocate caught", () => {
  it('shows each finding with its severity and what became of it, in words', async () => {
    const plan: Plan = {
      ...(await samplePlan()),
      verdict: 'ready_with_notes',
      rounds: 2,
      ledger: [
        {
          code: 'budget_sum',
          area: 'budget',
          severity: 'blocking',
          message: 'Off by 500.',
          round: 0,
          source: 'rules',
          status: 'fixed',
        },
        {
          code: 'checklist_overdue',
          area: 'checklist',
          severity: 'blocking',
          message: 'Late.',
          round: 1,
          source: 'rules',
          status: 'repaired',
        },
        {
          code: 'ai_review',
          area: 'schedule',
          severity: 'advice',
          message: 'Start earlier.',
          round: 1,
          source: 'ai',
          status: 'open',
        },
      ],
    };
    render(<PlanView plan={plan} takeFocus={false} />);
    expect(screen.getByText('Ready, with notes to read first')).toBeInTheDocument();
    expect(screen.getByText(/caught 2 blocking problem/)).toBeInTheDocument();
    const ledger = screen.getByRole('region', { name: 'Caught and fixed' });
    expect(within(ledger).getByText('Fixed by the Workhorse')).toBeInTheDocument();
    expect(within(ledger).getByText('Repaired by the engine')).toBeInTheDocument();
    expect(within(ledger).getByText('Still open')).toBeInTheDocument();
    expect(within(ledger).getAllByText(/Blocking · /)).toHaveLength(2);
  });

  it('lights the agent that spoke last while the team is working', () => {
    render(
      <WarRoom
        running
        turns={[
          { type: 'turn', agent: 'mastermind', round: 0, headline: 'Plan made.', findings: [] },
          {
            type: 'turn',
            agent: 'devils_advocate',
            round: 1,
            headline: 'Sending work back.',
            findings: [],
          },
        ]}
      />,
    );
    expect(screen.getByText('Round 1')).toBeInTheDocument();
    expect(screen.getAllByText('Speaking')).toHaveLength(1);
  });

  it('waits visibly before the first turn arrives', () => {
    render(<WarRoom running turns={[]} />);
    expect(screen.getByRole('status')).toHaveTextContent('reading your brief');
  });
});

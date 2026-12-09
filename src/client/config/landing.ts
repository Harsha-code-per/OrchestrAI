// The words on the landing sections, as data. Numbers that mean something come from the shared limits, never typed here.
import { EVENT_PROFILES, EVENT_TYPES } from '../../shared/catalog/event-profiles';
import { MAX_REVISION_ROUNDS } from '../../shared/limits';
import type { Finding } from '../../shared/schemas/plan';
import type { AgentName } from '../../shared/schemas/agents';

export interface WorkflowStep {
  readonly title: string;
  readonly text: string;
  /** Which agent does this step; the first and last steps are yours. */
  readonly agent: AgentName | null;
}

export const WORKFLOW: readonly WorkflowStep[] = [
  {
    title: 'You brief the team',
    text: 'Event type, date, budget and guests, plus a start time and notes if you have them.',
    agent: null,
  },
  {
    title: 'Mastermind plans',
    text: 'Splits the job into a schedule, a budget split and a checklist, and gives each one a focus that fits your event.',
    agent: 'mastermind',
  },
  {
    title: 'Workhorse builds',
    text: 'Completes each step using your date, budget, guests and notes. Money is split in whole rupees.',
    agent: 'workhorse',
  },
  {
    title: "Devil's Advocate checks",
    text: `Looks for sums that do not add up, clashing times, missing breaks and safety tasks, and what could go wrong on the day. Anything blocking goes back to the Workhorse, up to ${String(MAX_REVISION_ROUNDS)} times.`,
    agent: 'devils_advocate',
  },
  {
    title: 'The engine settles what is left',
    text: 'If a rule problem survives the rounds, the engine repairs it itself, so a plan marked ready always passes the rules.',
    agent: null,
  },
  {
    title: 'You get a plan to use',
    text: 'A schedule, budget split and checklist, the risks to watch, and a list of everything that was caught and fixed.',
    agent: null,
  },
];

export const DELIVERABLES_COPY = [
  {
    title: 'A schedule',
    text: 'A timed run of show from setup to wrap-up, with meals and breaks and no overlaps.',
  },
  {
    title: 'A budget split',
    text: 'Rupee amounts per category that add up exactly to your budget, each with its reason.',
  },
  {
    title: 'A checklist',
    text: 'Dated tasks with an owner, covering every topic your kind of event needs. Tick them off; they are remembered in this browser.',
  },
] as const;

export const CHECKS = [
  {
    area: 'Numbers',
    text: 'The split adds up, no category is missing, food is not starved or bloated.',
  },
  {
    area: 'Time',
    text: 'No overlaps, a real setup slot, a meal or break in long events, no long idle gaps.',
  },
  {
    area: 'Tasks',
    text: 'Every topic the event needs is covered, nothing is due in the past, rushed plans are flagged.',
  },
  {
    area: 'Risks',
    text: 'A review of what could go wrong on the day, each risk with a way to handle it.',
  },
] as const;

/** An illustration, written for this page, of the kind of thing the ledger records. It is not output from a real run. */
export const SAMPLE_LEDGER: readonly Finding[] = [
  {
    code: 'budget_sum',
    area: 'budget',
    severity: 'blocking',
    message: 'The split adds up to ₹25,500 but the budget is ₹25,000.',
    round: 0,
    source: 'rules',
    status: 'fixed',
  },
  {
    code: 'schedule_missing_break',
    area: 'schedule',
    severity: 'blocking',
    message: 'The event runs 4 hours with no meal or break.',
    round: 0,
    source: 'rules',
    status: 'fixed',
  },
  {
    code: 'rush_planning',
    area: 'checklist',
    severity: 'advice',
    message: 'Only 4 days to the event: book the venue and caterer today.',
    round: 0,
    source: 'rules',
    status: 'open',
  },
];

export const EVENT_LABELS: readonly string[] = EVENT_TYPES.map(
  (type) => EVENT_PROFILES[type].label,
);

export const FAQ = [
  {
    question: 'Is a real AI doing this?',
    answer:
      'Yes. The three agents are Gemini models with structured output. After each step an engine checks the work with exact rules, because models are good at judgement and weak at arithmetic. Each plan says who wrote it.',
  },
  {
    question: 'What happens if the AI is busy or down?',
    answer:
      'A built-in rules team with the same three roles finishes the plan, and the plan is labelled so you always know. You still get a checked plan.',
  },
  {
    question: 'Can I trust the numbers?',
    answer:
      'The budget always adds up to what you entered, to the rupee, and the engine rejects a split that starves food or drops the contingency below 5%. The guideline shares are defaults for Indian events, so treat them as a sensible starting point and adjust to your quotes.',
  },
  {
    question: 'Is my information stored?',
    answer:
      'No. Your brief is used to make one plan and is not kept on the server. The last plan and the tasks you tick stay in this browser only.',
  },
  {
    question: 'What kind of events does it plan?',
    answer: `${EVENT_LABELS.join(', ')}: single-day events in India, from 1 to 5,000 guests, in rupees and Indian time.`,
  },
  {
    question: 'Does it book anything?',
    answer:
      'No. It gives you a plan to review and use: copy it, download it as a calendar file, or print it.',
  },
] as const;

export interface DemoTurn {
  readonly agent: AgentName;
  readonly text: string;
}

/** An illustration of a run, written for the landing page. It is not output from a real run. */
export const DEMO_RUN: readonly DemoTurn[] = [
  {
    agent: 'mastermind',
    text: 'A 4-hour birthday for 25 guests on a ₹25,000 budget. Three steps: schedule, budget split, checklist.',
  },
  { agent: 'workhorse', text: 'First draft done: 7 schedule slots, 11 tasks and a budget split.' },
  {
    agent: 'devils_advocate',
    text: 'Sending work back: the split adds up to ₹25,500, not ₹25,000, and there is no break in 4 hours.',
  },
  { agent: 'workhorse', text: 'Reworked the budget and added a dinner break.' },
  {
    agent: 'devils_advocate',
    text: 'Nothing blocking is left. Two notes for you to read, then it is ready.',
  },
];

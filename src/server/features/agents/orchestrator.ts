// The Agent Trio's run: Mastermind plans, Workhorse drafts, Devil's Advocate checks and sends work back for up to
// MAX_REVISION_ROUNDS rounds; what survives the rounds is repaired by the engine, so the delivered plan always passes the rules.
import { DELIVERABLES, type AgentName, type Deliverable } from '../../../shared/schemas/agents';
import { daysBetween } from '../../../shared/dates';
import { MAX_REVISION_ROUNDS } from '../../../shared/limits';
import type { Finding, Plan } from '../../../shared/schemas/plan';
import type { AgentEvent } from '../../../shared/schemas/agents';
import type { EventRequest } from '../../../shared/schemas/request';
import { checkDraft, repairDraft, type Draft } from '../plan/checks';
import { assemble, isBlocking, type Inspection, type Outcome } from './delivery';
import type { AgentTeam, JobContext } from './types';

export type Emit = (event: AgentEvent) => void;

export interface Run {
  readonly team: AgentTeam;
  /** Who wrote the plan, read after the run because fallbacks happen during it. */
  readonly authorship: () => Plan['author'];
  readonly emit: Emit;
  /** Today's date in the planner's time zone, injected so the clock is testable. */
  readonly today: string;
}

/** One look at a draft: the job, the draft and which round it belongs to. */
interface Pass {
  readonly job: JobContext;
  readonly draft: Draft;
  readonly round: number;
}

interface Turn {
  readonly agent: AgentName;
  readonly round: number;
  readonly headline: string;
  readonly findings?: readonly Finding[];
}

function say(run: Run, turn: Turn): void {
  run.emit({ type: 'turn', ...turn, findings: [...(turn.findings ?? [])] });
}

async function produce(
  run: Run,
  job: JobContext,
  focus: Record<Deliverable, string>,
): Promise<Draft> {
  const order = (deliverable: Deliverable) => ({
    focus: focus[deliverable],
    feedback: [],
    previous: null,
  });
  const [schedule, budget, checklist] = await Promise.all([
    run.team.workhorse('schedule', job, order('schedule')),
    run.team.workhorse('budget', job, order('budget')),
    run.team.workhorse('checklist', job, order('checklist')),
  ]);
  return { schedule, budget, checklist };
}

/** The Devil's Advocate looks twice: the rules check the numbers, the model reads for what would go wrong. */
async function inspect(run: Run, pass: Pass): Promise<Inspection> {
  const { job, draft, round } = pass;
  const review = await run.team.devilsAdvocate(job, draft);
  const modelFindings: Finding[] = review.findings.map((finding) => ({
    ...finding,
    // A risk is advice by nature: there is no deliverable to send back.
    severity: finding.area === 'risk' ? 'advice' : finding.severity,
    code: 'ai_review',
    round,
    source: 'ai',
    status: 'open',
  }));
  return {
    findings: [...checkDraft(draft, { ...job, round }), ...modelFindings],
    risks: review.risks,
  };
}

/** Send each deliverable that has blocking findings back to the Workhorse, together with those findings. */
async function revise(run: Run, pass: Pass, blocking: readonly Finding[]): Promise<Draft> {
  const areas = DELIVERABLES.filter((deliverable) =>
    blocking.some((finding) => finding.area === deliverable),
  );
  const revised: Record<string, unknown> = { ...pass.draft };
  await Promise.all(
    areas.map(async (deliverable) => {
      revised[deliverable] = await run.team.workhorse(deliverable, pass.job, {
        focus: `Fix the findings the Devil's Advocate raised.`,
        feedback: blocking.filter((finding) => finding.area === deliverable),
        previous: pass.draft,
      });
    }),
  );
  say(run, {
    agent: 'workhorse',
    round: pass.round + 1,
    headline: `Reworking ${areas.join(', ')} after ${String(blocking.length)} blocking finding(s).`,
  });
  return revised as unknown as Draft;
}

function describe(findings: readonly Finding[]): string {
  const blocking = findings.filter(isBlocking).length;
  return blocking === 0
    ? `No blocking problems. ${String(findings.length)} note(s) to keep in mind.`
    : `Sending work back: ${String(blocking)} blocking problem(s), ${String(findings.length - blocking)} note(s).`;
}

function focusOf(
  steps: readonly { produces: Deliverable; focus: string }[],
): Record<Deliverable, string> {
  const focus: Record<Deliverable, string> = {
    schedule: 'Draft the run of show.',
    budget: 'Split the budget across the categories.',
    checklist: 'List every task with its due date.',
  };
  for (const step of steps) focus[step.produces] = step.focus;
  return focus;
}

function unresolvedHeadline(rules: number, opinions: number): string {
  const repaired =
    rules > 0
      ? `${String(rules)} rule problem(s) survived the rounds; the engine repaired them.`
      : '';
  const open =
    opinions > 0
      ? `${String(opinions)} concern(s) from the review stay open as notes to read first.`
      : '';
  return [repaired, open].filter(Boolean).join(' ');
}

/** Draft, inspect, send back: until nothing blocking is left or the rounds are used up. */
async function deliberate(run: Run, job: JobContext, first: Draft): Promise<Outcome> {
  const history: Inspection[] = [];
  let draft = first;
  for (let round = 0; ; round += 1) {
    const inspection = await inspect(run, { job, draft, round });
    history.push(inspection);
    say(run, {
      agent: 'devils_advocate',
      round,
      headline: describe(inspection.findings),
      findings: inspection.findings,
    });
    const blocking = inspection.findings.filter(isBlocking);
    if (blocking.length === 0) return { draft, history, repaired: [] };
    if (round === MAX_REVISION_ROUNDS) {
      const rules = blocking.filter((finding) => finding.source === 'rules');
      say(run, {
        agent: 'devils_advocate',
        round,
        headline: unresolvedHeadline(rules.length, blocking.length - rules.length),
      });
      return { draft: repairDraft(draft, rules, job), history, repaired: rules };
    }
    draft = await revise(run, { job, draft, round }, blocking);
  }
}

export async function orchestrate(request: EventRequest, run: Run): Promise<Plan> {
  const job: JobContext = { request, daysUntil: daysBetween(run.today, request.date) };
  const brief = await run.team.mastermind(job);
  say(run, {
    agent: 'mastermind',
    round: 0,
    headline: `${brief.summary} Steps: ${brief.steps.map((step) => step.produces).join(', ')}.`,
  });
  const first = await produce(run, job, focusOf(brief.steps));
  say(run, {
    agent: 'workhorse',
    round: 0,
    headline: `First draft: ${String(first.schedule.length)} schedule slots, ${String(first.checklist.length)} tasks and a budget split.`,
  });
  const plan = assemble(
    { request, brief, today: run.today, authorship: run.authorship },
    await deliberate(run, job, first),
  );
  run.emit({ type: 'plan', plan });
  return plan;
}

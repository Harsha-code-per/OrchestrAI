// The agent port: what the orchestrator needs from "a team of three", independent of who answers (Gemini or the rules).
import type { CriticOutput, Deliverable, MastermindOutput } from '../../../shared/schemas/agents';
import type { Finding } from '../../../shared/schemas/plan';
import type { EventRequest } from '../../../shared/schemas/request';
import type { Draft } from '../plan/checks';

/** Everything an agent is told about the job, whoever it is. */
export interface JobContext {
  readonly request: EventRequest;
  readonly daysUntil: number;
}

/** A Workhorse assignment: the Mastermind's focus, plus the findings to fix and the draft they refer to when revising. */
export interface WorkOrder {
  readonly focus: string;
  readonly feedback: readonly Finding[];
  readonly previous: Draft | null;
}

export interface AgentTeam {
  readonly author: 'ai' | 'rules';
  /** Mastermind: break the job into steps and hand each to the Workhorse. */
  mastermind: (job: JobContext) => Promise<MastermindOutput>;
  /** Workhorse: complete one step, or redo it after the Devil's Advocate sent it back. */
  workhorse: <D extends Deliverable>(
    deliverable: D,
    job: JobContext,
    order: WorkOrder,
  ) => Promise<Draft[D]>;
  /** Devil's Advocate (model half): risks and judgement calls the rules cannot see. */
  devilsAdvocate: (job: JobContext, draft: Draft) => Promise<CriticOutput>;
}

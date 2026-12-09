// The Gemini team: the same three roles answered by the model, each in its own schema. Anything the model gets wrong
// (shape, enum, empty answer) throws, and the resilience decorator hands that one call to the rules team.
import {
  BudgetOutputSchema,
  ChecklistOutputSchema,
  CriticOutputSchema,
  MastermindOutputSchema,
  ScheduleOutputSchema,
  type Deliverable,
} from '../../../../shared/schemas/agents';
import type { Draft } from '../../plan/checks';
import { devilsAdvocatePrompt, mastermindPrompt, SYSTEM, workhorsePrompt } from '../prompts';
import type { AgentTeam, JobContext, WorkOrder } from '../types';
import type { ModelCall } from './gemini-client';

type Worker<D extends Deliverable> = (call: ModelCall, user: string) => Promise<Draft[D]>;

const WORKERS: { [D in Deliverable]: Worker<D> } = {
  schedule: async (call, user) =>
    (await call(ScheduleOutputSchema, { system: SYSTEM.workhorse, user })).items,
  budget: async (call, user) =>
    (await call(BudgetOutputSchema, { system: SYSTEM.workhorse, user })).lines,
  checklist: async (call, user) =>
    (await call(ChecklistOutputSchema, { system: SYSTEM.workhorse, user })).items,
};

export function geminiTeam(call: ModelCall): AgentTeam {
  return {
    author: 'ai',
    mastermind: (job: JobContext) =>
      call(MastermindOutputSchema, { system: SYSTEM.mastermind, user: mastermindPrompt(job) }),
    workhorse: <D extends Deliverable>(
      deliverable: D,
      job: JobContext,
      order: WorkOrder,
    ): Promise<Draft[D]> => WORKERS[deliverable](call, workhorsePrompt(deliverable, job, order)),
    devilsAdvocate: (job, draft) =>
      call(CriticOutputSchema, {
        system: SYSTEM.devilsAdvocate,
        user: devilsAdvocatePrompt(job, draft),
      }),
  };
}

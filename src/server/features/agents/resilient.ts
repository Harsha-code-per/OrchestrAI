// Resilience decorator: each call goes to the primary team (Gemini) and, when it throws or answers badly,
// to the fallback team (the rules). It remembers which happened so the plan can say who wrote it.
import type { Plan } from '../../../shared/schemas/plan';
import { logger } from '../../lib/logger';
import type { AgentTeam } from './types';

export interface ResilientTeam {
  readonly team: AgentTeam;
  readonly authorship: () => Plan['author'];
}

export function withFallback(primary: AgentTeam, fallback: AgentTeam): ResilientTeam {
  let fromPrimary = 0;
  let fromFallback = 0;

  async function attempt<T>(role: string, run: (team: AgentTeam) => Promise<T>): Promise<T> {
    try {
      const answer = await run(primary);
      fromPrimary += 1;
      return answer;
    } catch (error) {
      logger.warn('agent call fell back to rules', {
        role,
        reason: error instanceof Error ? error.message : 'unknown',
      });
      fromFallback += 1;
      return run(fallback);
    }
  }

  const team: AgentTeam = {
    author: primary.author,
    mastermind: (job) => attempt('mastermind', (t) => t.mastermind(job)),
    workhorse: (deliverable, job, order) =>
      attempt(`workhorse:${deliverable}`, (t) => t.workhorse(deliverable, job, order)),
    devilsAdvocate: (job, draft) => attempt('devils_advocate', (t) => t.devilsAdvocate(job, draft)),
  };

  const authorship = (): Plan['author'] => {
    if (fromFallback === 0 && fromPrimary > 0) return primary.author;
    return fromPrimary === 0 ? fallback.author : 'mixed';
  };
  return { team, authorship };
}

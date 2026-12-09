// How each agent is named and described on screen, defined once for the seats, the turn list and the ledger.
import type { AgentName } from '../../shared/schemas/agents';

export interface AgentProfile {
  readonly name: AgentName;
  readonly title: string;
  readonly role: string;
}

export const AGENT_PROFILES: readonly AgentProfile[] = [
  { name: 'mastermind', title: 'Mastermind', role: 'Breaks the job into steps and assigns them' },
  { name: 'workhorse', title: 'Workhorse', role: 'Completes each step' },
  {
    name: 'devils_advocate',
    title: "Devil's Advocate",
    role: 'Checks for mistakes and sends work back',
  },
];

export const AGENT_TITLES: Readonly<Record<AgentName, string>> = {
  mastermind: 'Mastermind',
  workhorse: 'Workhorse',
  devils_advocate: "Devil's Advocate",
};

export const AUTHOR_LABELS = {
  ai: 'Written by the Gemini agent team',
  mixed: 'Written by the Gemini agents, with the rules team covering some steps',
  rules: 'Written by the built-in rules team (the model was not used)',
} as const;

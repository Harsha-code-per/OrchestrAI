// The planner's domain knowledge as data: what each kind of event costs, how long it runs and what it cannot go without.
// One table is read by the client form, the rules agents and the Devil's Advocate checks, so a number is never defined twice.

export const EVENT_TYPES = ['college_fest', 'workshop', 'birthday', 'corporate', 'social'] as const;
export type EventType = (typeof EVENT_TYPES)[number];

export const BUDGET_CATEGORIES = [
  'venue',
  'catering',
  'decor',
  'entertainment',
  'equipment',
  'marketing',
  'logistics',
  'contingency',
] as const;
export type BudgetCategory = (typeof BUDGET_CATEGORIES)[number];

export const CHECKLIST_TOPICS = [
  'venue',
  'permissions',
  'food',
  'invitations',
  'volunteers',
  'safety',
  'equipment',
  'program',
  'publicity',
  'cleanup',
] as const;
export type ChecklistTopic = (typeof CHECKLIST_TOPICS)[number];

export interface EventProfile {
  readonly label: string;
  readonly defaultStart: string;
  readonly durationMinutes: number;
  /** Guideline share of the budget per category; sums to 1. */
  readonly shares: Readonly<Record<BudgetCategory, number>>;
  /** Cheapest sensible catering spend per guest, in rupees. */
  readonly minCateringPerGuest: number;
  /** Checklist topics a plan must cover before it counts as ready. */
  readonly requiredTopics: readonly ChecklistTopic[];
}

export const EVENT_PROFILES: Readonly<Record<EventType, EventProfile>> = {
  college_fest: {
    label: 'College fest',
    defaultStart: '09:00',
    durationMinutes: 480,
    shares: {
      venue: 0.12,
      catering: 0.22,
      decor: 0.08,
      entertainment: 0.2,
      equipment: 0.14,
      marketing: 0.08,
      logistics: 0.06,
      contingency: 0.1,
    },
    minCateringPerGuest: 80,
    requiredTopics: ['venue', 'permissions', 'volunteers', 'food', 'publicity', 'cleanup'],
  },
  workshop: {
    label: 'Workshop',
    defaultStart: '10:00',
    durationMinutes: 300,
    shares: {
      venue: 0.18,
      catering: 0.2,
      decor: 0.03,
      entertainment: 0.02,
      equipment: 0.25,
      marketing: 0.1,
      logistics: 0.1,
      contingency: 0.12,
    },
    minCateringPerGuest: 150,
    requiredTopics: ['venue', 'equipment', 'program', 'invitations', 'cleanup'],
  },
  birthday: {
    label: 'Birthday party',
    defaultStart: '17:00',
    durationMinutes: 240,
    shares: {
      venue: 0.15,
      catering: 0.35,
      decor: 0.15,
      entertainment: 0.15,
      equipment: 0.03,
      marketing: 0.01,
      logistics: 0.06,
      contingency: 0.1,
    },
    minCateringPerGuest: 200,
    requiredTopics: ['venue', 'food', 'invitations', 'program', 'cleanup'],
  },
  corporate: {
    label: 'Corporate event',
    defaultStart: '09:30',
    durationMinutes: 360,
    shares: {
      venue: 0.25,
      catering: 0.25,
      decor: 0.05,
      entertainment: 0.05,
      equipment: 0.15,
      marketing: 0.07,
      logistics: 0.08,
      contingency: 0.1,
    },
    minCateringPerGuest: 350,
    requiredTopics: ['venue', 'equipment', 'program', 'invitations', 'food', 'cleanup'],
  },
  social: {
    label: 'Social gathering',
    defaultStart: '18:00',
    durationMinutes: 240,
    shares: {
      venue: 0.2,
      catering: 0.3,
      decor: 0.1,
      entertainment: 0.12,
      equipment: 0.06,
      marketing: 0.02,
      logistics: 0.08,
      contingency: 0.12,
    },
    minCateringPerGuest: 250,
    requiredTopics: ['venue', 'food', 'invitations', 'program', 'cleanup'],
  },
};

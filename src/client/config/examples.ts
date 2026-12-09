// One-tap examples, so anyone can see the team at work in five seconds. Dates are relative to today.
import type { EventType } from '../../shared/catalog/event-profiles';

export interface Example {
  readonly label: string;
  readonly eventType: EventType;
  readonly daysAhead: number;
  readonly budget: number;
  readonly guests: number;
  readonly startTime: string;
  readonly notes: string;
}

export const EXAMPLES: readonly Example[] = [
  {
    label: 'College fest, 300 guests',
    eventType: 'college_fest',
    daysAhead: 21,
    budget: 150000,
    guests: 300,
    startTime: '09:00',
    notes: 'Tech and cultural fest on the college grounds, with a main stage and food stalls.',
  },
  {
    label: 'Workshop, 40 guests',
    eventType: 'workshop',
    daysAhead: 10,
    budget: 30000,
    guests: 40,
    startTime: '10:00',
    notes: 'Hands-on web development workshop in a seminar hall with a projector.',
  },
  {
    label: 'Birthday party, 25 guests',
    eventType: 'birthday',
    daysAhead: 4,
    budget: 25000,
    guests: 25,
    startTime: '17:00',
    notes: 'A 16th birthday at home with a games theme and a vegetarian menu.',
  },
];

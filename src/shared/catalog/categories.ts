// Display names and default reasons for the budget categories, shared by the rules agents and the screen.
import type { BudgetCategory } from './event-profiles';

export const BUDGET_CATEGORY_LABELS: Readonly<Record<BudgetCategory, string>> = {
  venue: 'Venue',
  catering: 'Food and drink',
  decor: 'Decor',
  entertainment: 'Entertainment',
  equipment: 'Equipment and AV',
  marketing: 'Publicity',
  logistics: 'Logistics',
  contingency: 'Contingency',
};

export const BUDGET_DEFAULT_REASONS: Readonly<Record<BudgetCategory, string>> = {
  venue: 'Hall or ground hire, power and basic permissions.',
  catering: 'Meals, snacks and drinks for every guest.',
  decor: 'Stage, banners, seating dressing and signage.',
  entertainment: 'Performers, hosts, games and prizes.',
  equipment: 'Sound, lights, projector and any hired gear.',
  marketing: 'Posters, social posts and printed passes.',
  logistics: 'Transport, volunteers, water and supplies.',
  contingency: 'A buffer for the cost nobody planned for.',
};

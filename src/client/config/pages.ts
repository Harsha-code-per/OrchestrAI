// What each page is called in the sidebar, in the tab title and in its own heading.
import type { PagePath } from '../../shared/routes';

export interface PageInfo {
  readonly label: string;
  readonly title: string;
  readonly lead: string;
}

export const PAGES: Readonly<Record<PagePath, PageInfo>> = {
  '/': {
    label: 'Planner',
    title: 'Plan an event',
    lead: 'Tell the team about your event. A Mastermind plans it, a Workhorse builds it, and a Devil’s Advocate sends the work back until it holds up.',
  },
  '/plan': {
    label: 'My plan',
    title: 'My plan',
    lead: 'The last plan the team made for you, kept in this browser.',
  },
  '/how-it-works': {
    label: 'How it works',
    title: 'How the team works',
    lead: 'Three agents, one engine, and a rule that nothing ships until it has been argued with.',
  },
  '/guide': {
    label: 'Budget guide',
    title: 'Budget and checklist guide',
    lead: 'The guideline numbers the team checks every plan against, for each kind of event.',
  },
  '/faq': {
    label: 'Questions',
    title: 'Questions, answered',
    lead: 'What organisers ask before they trust a plan.',
  },
};

export const NOT_FOUND: PageInfo = {
  label: 'Not found',
  title: 'Page not found',
  lead: 'There is no page at this address.',
};

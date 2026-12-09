// @vitest-environment jsdom
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '../../src/client/App';
import { DEMO_RUN, FAQ, WORKFLOW } from '../../src/client/config/landing';
import { APP_NAV, PAGES } from '../../src/client/config/pages';
import { savePlan } from '../../src/client/lib/storage';
import { EVENT_PROFILES, EVENT_TYPES } from '../../src/shared/catalog/event-profiles';
import { MAX_REVISION_ROUNDS } from '../../src/shared/limits';
import { samplePlan } from '../support/fixtures';

const openApp = (path: string): ReturnType<typeof render> => {
  window.history.replaceState(null, '', path);
  return render(<App />);
};
const sidebar = (): HTMLElement => screen.getByRole('navigation', { name: 'Pages' });

beforeEach(() => {
  localStorage.clear();
});

describe('the public landing page', () => {
  it('opens at the root with its own header and no sidebar, and says what the product is', () => {
    openApp('/');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Three agents');
    expect(screen.queryByRole('navigation', { name: 'Pages' })).not.toBeInTheDocument();
    expect(document.title).toBe(PAGES['/'].title);
    const demo = screen.getByRole('list', { name: 'An illustration of a run' });
    expect(within(demo).getAllByRole('listitem')).toHaveLength(DEMO_RUN.length);
    expect(screen.getByRole('region', { name: /from your brief to a plan/ })).toBeInTheDocument();
  });

  it('leads into the planner from every call to action, without a reload', async () => {
    const user = userEvent.setup();
    openApp('/');
    const calls = screen.getAllByRole('link', { name: /Start planning|Open the planner/ });
    expect(calls.length).toBeGreaterThanOrEqual(3);
    for (const call of calls) expect(call).toHaveAttribute('href', '/planner');
    await user.click(calls[0]!);
    expect(window.location.pathname).toBe('/planner');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Plan an event');
    await user.click(screen.getByRole('link', { name: 'OrchestrAI' }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Three agents');
  });

  it('links its own sections from the header', () => {
    openApp('/');
    const nav = within(screen.getByRole('navigation', { name: 'This page' }));
    for (const link of nav.getAllByRole('link')) {
      const id = link.getAttribute('href')?.slice(1) ?? '';
      expect(document.getElementById(id)).not.toBeNull();
    }
  });
});

describe('the sidebar and routing', () => {
  it('lists every page, marks the current one, and keeps the address in step with the page', async () => {
    const user = userEvent.setup();
    openApp('/planner');
    const links = within(sidebar()).getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual([...APP_NAV]);
    expect(within(sidebar()).getByRole('link', { name: 'Planner' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await user.click(within(sidebar()).getByRole('link', { name: 'How it works' }));
    expect(window.location.pathname).toBe('/how-it-works');
    expect(document.title).toBe(`${PAGES['/how-it-works'].title} · OrchestrAI`);
    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toHaveTextContent(PAGES['/how-it-works'].title);
    await waitFor(() => {
      expect(heading).toHaveFocus();
    });
  });

  it('follows the browser back button', async () => {
    const user = userEvent.setup();
    openApp('/planner');
    await user.click(within(sidebar()).getByRole('link', { name: 'Questions' }));
    window.history.back();
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(PAGES['/planner'].title);
    });
  });

  it('opens a page from its own address without stealing focus, and leaves a new-tab click to the browser', async () => {
    const user = userEvent.setup();
    openApp('/faq');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(PAGES['/faq'].title);
    expect(document.body).toHaveFocus();
    await user.keyboard('{Control>}');
    await user.click(within(sidebar()).getByRole('link', { name: 'Planner' }));
    await user.keyboard('{/Control}');
    expect(window.location.pathname).toBe('/faq');
  });

  it('says plainly when the address is not a page', () => {
    openApp('/nowhere');
    expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'planner' })).toHaveAttribute('href', '/planner');
  });
});

describe('the information pages', () => {
  it('explains the workflow in order, with the revision limit taken from the shared limits', () => {
    openApp('/how-it-works');
    const steps = within(screen.getByRole('region', { name: /from your brief to a plan/ }));
    expect(steps.getAllByRole('listitem')).toHaveLength(WORKFLOW.length);
    expect(steps.getByText(new RegExp(`up to ${String(MAX_REVISION_ROUNDS)} times`))).toBeVisible();
    const sample = screen.getByRole('group', { name: /an illustration/ });
    expect(within(sample).getAllByText('Fixed by the Workhorse')).toHaveLength(2);
    expect(within(sample).getByText('Still open')).toBeInTheDocument();
  });

  it('shows the guideline numbers for every event type straight from the catalogue', () => {
    openApp('/guide');
    for (const type of EVENT_TYPES) {
      expect(
        screen.getByRole('heading', { level: 3, name: EVENT_PROFILES[type].label }),
      ).toBeInTheDocument();
    }
    expect(screen.getByRole('heading', { name: 'Ground rules' })).toBeInTheDocument();
    expect(screen.getByText(/never below 5%/)).toBeInTheDocument();
  });

  it('opens a question to show its answer', async () => {
    const user = userEvent.setup();
    openApp('/faq');
    await user.click(screen.getByText(FAQ[0].question));
    expect(screen.getByText(FAQ[0].answer)).toBeVisible();
  });
});

describe('my plan', () => {
  it('invites you to brief the team when there is no plan yet', () => {
    openApp('/plan');
    expect(screen.getByText(/No plan yet/)).toBeInTheDocument();
    expect(within(sidebar()).queryByText('saved')).not.toBeInTheDocument();
  });

  it('shows the saved plan, and the sidebar says one is saved', async () => {
    savePlan(await samplePlan());
    openApp('/plan');
    expect(screen.getByRole('heading', { level: 2, name: /Birthday party,/ })).toBeInTheDocument();
    expect(within(sidebar()).getByText('saved')).toBeInTheDocument();
  });
});

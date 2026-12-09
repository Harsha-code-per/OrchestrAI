// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from '../../src/client/App';
import { FAQ, WORKFLOW } from '../../src/client/config/landing';
import { MAX_REVISION_ROUNDS } from '../../src/shared/limits';

describe('the landing sections', () => {
  it('explains the whole workflow in order, with the revision limit taken from the shared limits', () => {
    render(<App />);
    const steps = within(screen.getByRole('region', { name: /from your brief to a plan/ }));
    expect(steps.getAllByRole('listitem')).toHaveLength(WORKFLOW.length);
    expect(steps.getByText(new RegExp(`up to ${String(MAX_REVISION_ROUNDS)} times`))).toBeVisible();
  });

  it('says what you get and shows a clearly labelled sample of the caught-and-fixed list', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'A budget split' })).toBeInTheDocument();
    const sample = screen.getByRole('group', { name: /an illustration/ });
    expect(within(sample).getAllByText('Fixed by the Workhorse')).toHaveLength(2);
    expect(within(sample).getByText('Still open')).toBeInTheDocument();
  });

  it('opens a question to show its answer, and every nav link points at a section that exists', async () => {
    render(<App />);
    const user = userEvent.setup();
    await user.click(screen.getByText(FAQ[0].question));
    expect(screen.getByText(FAQ[0].answer)).toBeVisible();
    for (const link of within(
      screen.getByRole('navigation', { name: 'Page sections' }),
    ).getAllByRole('link')) {
      const id = link.getAttribute('href')?.slice(1) ?? '';
      expect(document.getElementById(id)).not.toBeNull();
    }
  });
});

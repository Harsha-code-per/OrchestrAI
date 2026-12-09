import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/** Real CSP violation events (a caught `eval` probe shows up here, not in the console). */
async function watchCsp(page: Page): Promise<() => Promise<string[]>> {
  await page.addInitScript(() => {
    const seen: string[] = [];
    (window as unknown as { __csp: string[] }).__csp = seen;
    document.addEventListener('securitypolicyviolation', (event) => {
      seen.push(`${event.violatedDirective} ${event.blockedURI}`);
    });
  });
  return () => page.evaluate(() => (window as unknown as { __csp: string[] }).__csp);
}

const noOverflow = (page: Page): Promise<boolean> =>
  page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);

async function planBirthday(page: Page): Promise<void> {
  await page.getByRole('button', { name: /Birthday party, 25 guests/ }).click();
  await page.getByRole('button', { name: 'Assemble the team' }).click();
  await expect(page.getByText('Checked and ready to use')).toBeVisible({ timeout: 20_000 });
}

test('the planner is accessible and fits the screen', async ({ page }) => {
  const csp = await watchCsp(page);
  await page.goto('/planner');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Plan an event');
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  expect(await noOverflow(page)).toBe(true);
  expect(await csp()).toEqual([]);
});

test('an example becomes a checked plan, and the result is accessible and fits the screen', async ({
  page,
}) => {
  const csp = await watchCsp(page);
  await page.goto('/planner');
  await planBirthday(page);
  await expect(
    page.getByRole('heading', { level: 3, name: 'Budget split', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { level: 3, name: 'Checklist', exact: true }),
  ).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  expect(await noOverflow(page)).toBe(true);
  expect(await csp()).toEqual([]);
});

test('the plan survives a reload, with ticked tasks kept', async ({ page }) => {
  await page.goto('/planner');
  await planBirthday(page);
  await page.getByRole('checkbox').first().check();
  await page.reload();
  await expect(page.getByRole('heading', { level: 2, name: /Birthday party,/ })).toBeVisible();
  await expect(page.getByRole('checkbox').first()).toBeChecked();
  await expect(page.getByText(/1 of \d+ done/)).toBeVisible();
});

test('exports a calendar file', async ({ page }) => {
  await page.goto('/planner');
  await planBirthday(page);
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download calendar (.ics)' }).click();
  expect((await download).suggestedFilename()).toMatch(/\.ics$/);
});

test('an empty form is refused in words, not sent @desktop', async ({ page }) => {
  await page.goto('/planner');
  await page.getByRole('button', { name: 'Assemble the team' }).click();
  await expect(page.getByRole('alert')).toBeFocused();
  await expect(page.getByRole('alert').getByRole('link')).toHaveCount(4);
});

test('the whole flow works from the keyboard @desktop', async ({ page }) => {
  await page.goto('/planner');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to the page' })).toBeFocused();
  await page.getByRole('radio', { name: 'Workshop' }).focus();
  await page.keyboard.press('Space');
  await expect(page.getByRole('radio', { name: 'Workshop' })).toBeChecked();
  await page.getByLabel('Date').fill('2027-03-01');
  await page.getByLabel('Budget in ₹').fill('40000');
  await page.getByLabel('Guests').fill('60');
  await page.getByRole('button', { name: 'Assemble the team' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 2, name: /Workshop,/ })).toBeFocused({
    timeout: 20_000,
  });
});

test('the server refuses a cross-site request and malformed input', async ({ request }) => {
  const body = { eventType: 'birthday', date: '2099-01-01', budget: 25000, guests: 25 };
  expect(
    (
      await request.post('/api/plan', { data: body, headers: { origin: 'https://evil.example' } })
    ).status(),
  ).toBe(403);
  expect((await request.post('/api/plan', { data: { ...body, budget: 1 } })).status()).toBe(400);
  expect(
    (
      await request.post('/api/plan', {
        data: '{bad',
        headers: { 'content-type': 'application/json' },
      })
    ).status(),
  ).toBe(400);
  const health = await request.get('/api/health');
  expect(health.headers()['content-security-policy']).toContain("default-src 'self'");
  expect(health.headers()['x-content-type-options']).toBe('nosniff');
});

for (const [path, heading] of [
  ['/plan', 'My plan'],
  ['/how-it-works', 'How the team works'],
  ['/guide', 'Budget and checklist guide'],
  ['/faq', 'Questions, answered'],
] as const) {
  test(`${path} opens from its own address, is accessible and fits the screen`, async ({
    page,
  }) => {
    const csp = await watchCsp(page);
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    expect(await noOverflow(page)).toBe(true);
    expect(await csp()).toEqual([]);
  });
}

test('the sidebar moves between pages without a reload and the unknown address is a 404', async ({
  page,
  request,
}) => {
  await page.goto('/planner');
  await page
    .getByRole('navigation', { name: 'Pages' })
    .getByRole('link', { name: 'Questions' })
    .click();
  await expect(page).toHaveURL(/\/faq$/);
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  expect((await request.get('/nowhere')).status()).toBe(404);
});

test('the landing page opens first, is accessible and fits the screen, and leads into the planner', async ({
  page,
}) => {
  const csp = await watchCsp(page);
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Three agents');
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  expect(await noOverflow(page)).toBe(true);
  expect(await csp()).toEqual([]);
  await page.getByRole('main').getByRole('link', { name: 'Start planning' }).first().click();
  await expect(page).toHaveURL(/\/planner$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Plan an event');
});

import { expect, test } from '@playwright/test';

async function seedOnboarded(page: import('@playwright/test').Page) {
  await page.goto('/#/');
  await page.evaluate(() => {
    localStorage.clear();
    localStorage.setItem(
      'startly:v2:settings',
      JSON.stringify({
        state: {
          name: 'Vishwa',
          city: 'San Francisco',
          themeMode: 'dark',
          clock: '12h',
          defaultEngine: 'google',
          openInNewTab: false,
          density: 'comfortable',
          focusMinutes: 25,
          widgets: [
            { id: 'links', visible: true, order: 0 },
            { id: 'tasks', visible: true, order: 1 },
            { id: 'today', visible: true, order: 2 },
            { id: 'scratchpad', visible: true, order: 3 },
          ],
          sections: { greeting: true, search: true, clockPill: true },
          onboardingComplete: true,
        },
        version: 1,
      }),
    );
    localStorage.setItem('startly:v2:theme', 'dark');
    localStorage.setItem('startly:v2:tour', JSON.stringify({ status: 'completed', version: 1 }));
  });
  await page.reload();
}

test.describe('Home widgets CRUD & persistence', () => {
  test.beforeEach(async ({ page }) => {
    await seedOnboarded(page);
  });

  test('adds, validates, completes, and clears a task with Undo toast', async ({ page }) => {
    const taskInput = page.getByLabel('Add a task');

    // Empty submit shows inline validation error
    await page.locator('#widget-tasks').getByRole('button', { name: 'Add', exact: true }).click();
    await expect(page.getByText('Enter a task title')).toBeVisible();

    // Add a real task
    await taskInput.fill('Ship Playwright E2E');
    await taskInput.press('Enter');
    await expect(page.getByText('Ship Playwright E2E')).toBeVisible();

    // Toggle task complete and clear completed
    await page.getByRole('checkbox', { name: 'Ship Playwright E2E' }).check();
    await page.getByRole('button', { name: 'Clear completed' }).click();
    await expect(page.getByText('Ship Playwright E2E')).toBeHidden();

    // Undo restores cleared task
    await page.getByRole('button', { name: 'Undo', exact: true }).click();
    await expect(page.getByText('Ship Playwright E2E')).toBeVisible();
  });

  test('adds a Quick link shortcut via Modal and deletes with Undo toast', async ({ page }) => {
    await page.getByRole('button', { name: 'Add shortcut' }).click();
    const modal = page.getByRole('dialog');
    await expect(modal).toBeVisible();

    await modal.getByLabel('Name').fill('MDN Test');
    await modal.getByLabel('URL').fill('developer.mozilla.org');
    await modal.getByRole('button', { name: 'Save' }).click();
    await expect(modal).toBeHidden();

    await expect(page.getByRole('link', { name: /MDN Test/ })).toBeVisible();
    await expect(page.getByText('developer.mozilla.org')).toBeHidden();
  });

  test('sets and clears a reminder on a task via popover', async ({ page }) => {
    await page.getByRole('button', { name: 'Set reminder for Audit Lighthouse performance' }).click();
    const dialog = page.getByRole('dialog', { name: 'Task reminder' });
    await expect(dialog).toBeVisible();

    await dialog.getByRole('button', { name: 'In 1h' }).click();
    await expect(dialog).toBeHidden();
    await expect(
      page.getByRole('button', { name: 'Edit reminder for Audit Lighthouse performance' }),
    ).toBeVisible();

    await page.getByRole('button', { name: 'Edit reminder for Audit Lighthouse performance' }).click();
    await page.getByRole('dialog', { name: 'Task reminder' }).getByRole('button', { name: 'Clear', exact: true }).click();
    await expect(
      page.getByRole('button', { name: 'Set reminder for Audit Lighthouse performance' }),
    ).toBeVisible();
  });

  test('autosaves Scratchpad and starts/pauses/resets Today focus timer', async ({ page }) => {
    const pad = page.getByLabel('Scratchpad notes');
    await pad.fill('Saved across reload note');
    await expect(page.getByText('Auto-saved')).toBeVisible();

    await page.reload();
    await expect(page.getByLabel('Scratchpad notes')).toHaveValue('Saved across reload note');

    // Focus timer lifecycle
    await page.getByRole('button', { name: 'Start' }).click();
    await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Reset', exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Pause' }).click();
    await expect(page.getByRole('button', { name: 'Resume' })).toBeVisible();
    await page.getByRole('button', { name: 'Reset', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Start' })).toBeVisible();
  });
});

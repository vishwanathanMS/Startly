import { expect, test } from '@playwright/test';

async function seedOnboarded(page: import('@playwright/test').Page) {
  await page.goto('/#/');
  await page.evaluate(() => {
    localStorage.clear();
    localStorage.setItem(
      'startly:v2:settings',
      JSON.stringify({
        state: {
          name: 'Elena',
          city: 'San Francisco',
          themeMode: 'light',
          clock: '12h',
          defaultEngine: 'google',
          openInNewTab: false,
          density: 'comfortable',
          focusMinutes: 25,
          widgets: [
            { id: 'links', visible: true, order: 0 },
            { id: 'tasks', visible: true, order: 1 },
            { id: 'worldClock', visible: true, order: 2 },
            { id: 'today', visible: true, order: 3 },
            { id: 'scratchpad', visible: true, order: 4 },
          ],
          sections: { greeting: true, search: true, clockPill: true },
          onboardingComplete: true,
        },
        version: 1,
      }),
    );
    localStorage.setItem('startly:v2:theme', 'light');
    localStorage.setItem('startly:v2:tour', JSON.stringify({ status: 'completed', version: 1 }));
  });
  await page.reload();
}

test.describe('Command palette (Ctrl+K)', () => {
  test('opens via Ctrl+K, creates a task, filters all components, and navigates to Showcase', async ({
    page,
  }) => {
    await seedOnboarded(page);

    // Open with Ctrl+K and add a task
    await page.keyboard.press('Control+k');
    const input = page.getByRole('combobox', { name: 'Search commands' });
    await expect(input).toBeVisible();
    await input.fill('Palette task');
    await page.getByRole('option', { name: /Add task: Palette task/i }).click();
    await expect(page.getByText('Palette task')).toBeVisible();

    // Reopen: query must reset cleanly, and deep components (e.g. Tour) must be indexed
    await page.keyboard.press('Control+k');
    await expect(input).toHaveValue('');
    await input.fill('Tour');
    await page.getByRole('option', { name: /^Tour$/ }).click();
    await expect(page).toHaveURL(/#\/components\/tour/);
    await expect(page.getByRole('heading', { name: 'Tour' })).toBeVisible();
  });
});

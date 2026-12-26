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

test.describe('Components showcase', () => {
  test('round-trips Home <-> Showcase, toggles PreviewFrame theme/width, persists sidebar collapse, and highlights widget', async ({
    page,
  }) => {
    await seedOnboarded(page);

    await page.getByRole('link', { name: /Components/i }).click();
    await expect(page).toHaveURL(/#\/components$/);
    await expect(page.getByRole('heading', { name: 'Components' })).toBeVisible();

    // Collapse sidebar and confirm persistence across reload
    await page.getByRole('button', { name: 'Collapse sidebar' }).click();
    await page.reload();
    await expect(page.getByRole('button', { name: 'Expand sidebar' })).toBeVisible();
    await page.getByRole('button', { name: 'Expand sidebar' }).click();

    // Filter and visit TaskRow page
    await page.getByLabel('Find a component').fill('TaskRow');
    await page.getByRole('link', { name: 'TaskRow' }).first().click();
    await expect(page).toHaveURL(/#\/components\/task-row/);
    await expect(page.getByRole('heading', { name: 'Usage' })).toBeVisible();
    await expect(page.getByText('TaskRow.tsx')).toBeVisible();

    // Toggle PreviewFrame Dark + Mobile
    await page.getByRole('radio', { name: 'Dark' }).click();
    await expect(page.locator('#preview [data-theme="dark"]')).toBeVisible();
    await page.getByRole('radio', { name: 'Mobile' }).click();
    await expect(page.locator('#preview [data-constrained]')).toBeVisible();

    // Used in Startly highlight round-trip
    await page.getByRole('button', { name: /Highlight in Quick tasks/i }).click();
    await expect(page).toHaveURL(/#\/$/);
    await expect(page.locator('#widget-tasks')).toHaveAttribute('data-highlighted', '');
  });
});

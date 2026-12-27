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

test.describe('Settings drawer (all 6 tabs)', () => {
  test.beforeEach(async ({ page }) => {
    await seedOnboarded(page);
  });

  test('switches through all tabs, updates density, toggles all widgets off, and resets via modal', async ({
    page,
  }) => {
    await page.getByRole('button', { name: /settings/i }).click();
    const drawer = page.getByRole('dialog');
    await expect(drawer).toBeVisible();

    const viewport = page.viewportSize()!;
    const drawerBox = await drawer.boundingBox();
    expect(drawerBox).not.toBeNull();
    expect(drawerBox!.y).toBe(0);
    expect(drawerBox!.height).toBe(viewport.height);
    expect(drawerBox!.x + drawerBox!.width).toBe(viewport.width);
    expect(await drawer.evaluate((el) => getComputedStyle(el).borderRadius)).toBe('0px');

    // Appearance: toggle density to compact
    await drawer.getByRole('tab', { name: 'Appearance' }).click();
    await drawer.getByRole('radio', { name: 'Compact' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-density', 'compact');

    // Data, Shortcuts, About tabs render cleanly
    await drawer.getByRole('tab', { name: 'Data' }).click();
    await expect(drawer.getByRole('button', { name: 'Export JSON' })).toBeVisible();
    await drawer.getByRole('tab', { name: 'Shortcuts' }).click();
    await expect(drawer.getByText('Open command palette')).toBeVisible();
    await drawer.getByRole('tab', { name: 'About' }).click();
    await expect(drawer.getByRole('button', { name: 'Replay tour' })).toBeVisible();

    // Widgets: turn all 5 widgets off -> empty state -> reset via confirmation Modal
    await drawer.getByRole('tab', { name: 'Widgets' }).click();
    for (const label of ['Quick links', 'Quick tasks', 'World clock', 'Today summary', 'Scratchpad']) {
      await drawer.getByRole('switch', { name: new RegExp(label) }).click();
    }
    await drawer.getByRole('button', { name: 'Close settings' }).click();
    await expect(page.getByText('No widgets turned on')).toBeVisible();

    await page.getByRole('button', { name: 'Choose widgets' }).click();
    const reopened = page.getByRole('dialog');
    await reopened.getByRole('button', { name: 'Reset widgets to defaults' }).click();
    await page.getByRole('button', { name: 'Reset widgets', exact: true }).click();
    await reopened.getByRole('button', { name: 'Close settings' }).click();
    await expect(page.getByText('Quick links')).toBeVisible();
  });
});

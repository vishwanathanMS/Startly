import { expect, test } from '@playwright/test';

// Render classic scrollbars so scrollbar-clipping and scroll-lock regressions surface
test.use({
  launchOptions: {
    ignoreDefaultArgs: ['--hide-scrollbars'],
  },
});

async function seedOnboarded(page: import('@playwright/test').Page, theme: 'light' | 'dark' = 'dark') {
  await page.goto('/#/');
  await page.evaluate((t) => {
    localStorage.clear();
    localStorage.setItem(
      'startly:v2:settings',
      JSON.stringify({
        state: {
          name: 'Vishwa',
          city: 'San Francisco',
          themeMode: t,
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
    localStorage.setItem('startly:v2:theme', t);
    localStorage.setItem('startly:v2:tour', JSON.stringify({ status: 'completed', version: 1 }));
  }, theme);
  await page.reload();
}

test.describe('Desktop & Mobile UI regressions', () => {
  test('desktop: nested Escape, Select label/chevron, and SegmentedControl sizing', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.setViewportSize({ width: 1280, height: 800 });
    await seedOnboarded(page, 'dark');

    await page.getByRole('button', { name: /settings/i }).click();
    const drawer = page.getByRole('dialog', { name: 'Settings' });
    await expect(drawer).toBeVisible();

    // Select displays human label before opening, and closed chevron is not flipped by parent SlideOver data-state="open"
    const engineSelect = drawer.getByRole('button', { name: /default search engine/i });
    await expect(engineSelect).toHaveText('Google');
    const chevronTransform = await engineSelect
      .locator('svg')
      .evaluate((el) => getComputedStyle(el).transform);
    expect(chevronTransform).toBe('none');

    // SegmentedControl hugs its items rather than stretching full drawer width
    const clockControl = drawer.getByRole('radiogroup', { name: 'Clock format' });
    const controlBox = await clockControl.boundingBox();
    const drawerBox = await drawer.boundingBox();
    expect(controlBox!.width).toBeLessThan(drawerBox!.width * 0.5);

    // Nested modal: Escape closes only Reset modal, leaving Settings drawer open & body locked
    await drawer.getByRole('tab', { name: 'Data' }).click();
    await drawer.getByRole('button', { name: /reset all data/i }).click();
    const resetModal = page.getByRole('dialog', { name: /reset all data/i });
    await expect(resetModal).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(resetModal).toBeHidden();
    await expect(drawer).toBeVisible();
    expect(await page.evaluate(() => document.body.style.overflow)).toBe('hidden');

    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();
    expect(await page.evaluate(() => document.body.style.overflow)).toBe('');
    expect(consoleErrors).toEqual([]);
  });

  test('mobile: no horizontal overflow, single-column Quick links, and unclipped last tab focus clearance', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await seedOnboarded(page, 'dark');

    // Home page does not overflow horizontally
    const homeOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(homeOverflow).toBeLessThanOrEqual(0);

    // Quick links collapses to 1 readable column on narrow mobile
    const linkCard = page.locator('#widget-links');
    const firstLink = linkCard.getByRole('link', { name: /github/i }).first();
    const linkBox = await firstLink.boundingBox();
    const cardBox = await linkCard.boundingBox();
    expect(linkBox!.width).toBeGreaterThan(cardBox!.width * 0.6);

    // Open Settings drawer on mobile and check last tab ("About") has >= 4px right clearance for focus ring
    await page.getByRole('button', { name: /settings/i }).click();
    const drawer = page.getByRole('dialog', { name: 'Settings' });
    await expect(drawer).toBeVisible();

    const tablist = drawer.getByRole('tablist', { name: 'Settings tabs' });
    const aboutTab = drawer.getByRole('tab', { name: 'About' });
    await aboutTab.click();
    await aboutTab.focus();

    const metrics = await Promise.all([tablist.boundingBox(), aboutTab.boundingBox()]).then(
      ([listBox, tabBox]) => ({
        rightClearance: listBox!.x + listBox!.width - (tabBox!.x + tabBox!.width),
      }),
    );
    expect(metrics.rightClearance).toBeGreaterThanOrEqual(4);

    // Drawer vertical scrollbar must stay absent on horizontal tablist
    const tabOverflow = await tablist.evaluate((el) => el.scrollHeight - el.clientHeight);
    expect(tabOverflow).toBeLessThanOrEqual(0);
  });
});

import { expect, test } from '@playwright/test';

// Ensure Chromium renders classic scrollbars rather than hiding them in headless mode
test.use({
  launchOptions: {
    ignoreDefaultArgs: ['--hide-scrollbars'],
  },
});

test.describe('Tabs horizontal tablist overflow', () => {
  test('Settings drawer horizontal tabs do not render a vertical scrollbar', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/#/');
    await page.evaluate(() => {
      localStorage.setItem(
        'startly:v2:settings',
        JSON.stringify({ state: { onboardingComplete: true }, version: 1 }),
      );
      localStorage.setItem('startly:v2:tour', JSON.stringify({ status: 'completed', version: 1 }));
    });
    await page.reload();

    await page.getByRole('button', { name: 'Settings' }).click();
    await page.getByRole('tab', { name: 'Widgets' }).click();

    const tablist = page.getByRole('tablist', { name: 'Settings tabs' });
    await expect(tablist).toBeVisible();

    const overflow = await tablist.evaluate((el) => ({
      scrollHeight: el.scrollHeight,
      clientHeight: el.clientHeight,
      scrollWidth: el.scrollWidth,
      clientWidth: el.clientWidth,
    }));

    expect(overflow.scrollHeight).toBeLessThanOrEqual(overflow.clientHeight);
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth);

    // Ensure the first tab's 2px outline + 2px offset (4px) fits inside the scroll container without clipping
    const firstTab = page.getByRole('tab', { name: 'General' });
    await firstTab.focus();
    const clearance = await Promise.all([tablist.boundingBox(), firstTab.boundingBox()]).then(
      ([listBox, tabBox]) => ({
        top: tabBox!.y - listBox!.y,
        left: tabBox!.x - listBox!.x,
        bottom: listBox!.y + listBox!.height - (tabBox!.y + tabBox!.height),
        right: listBox!.x + listBox!.width - (tabBox!.x + tabBox!.width),
      }),
    );
    expect(clearance.top).toBeGreaterThanOrEqual(4);
    expect(clearance.left).toBeGreaterThanOrEqual(4);
    expect(clearance.bottom).toBeGreaterThanOrEqual(4);
    expect(clearance.right).toBeGreaterThanOrEqual(4);
  });
});

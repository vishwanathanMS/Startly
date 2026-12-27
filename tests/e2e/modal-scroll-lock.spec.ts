import { expect, test } from '@playwright/test';

// Ensure Chromium renders a classic vertical scrollbar rather than hiding it in headless mode
test.use({
  launchOptions: {
    ignoreDefaultArgs: ['--hide-scrollbars'],
  },
});

test.describe('Modal scroll lock', () => {
  test('opening Modal preserves page layout width without scrollbar-removal shift', async ({
    page,
  }) => {
    // Use a short viewport so the showcase page reliably overflows vertically
    await page.setViewportSize({ width: 1280, height: 500 });
    await page.goto('/#/components/modal');

    const trigger = page.getByRole('button', { name: 'Open modal' });
    await expect(trigger).toBeVisible();

    const header = page.locator('header').first();
    const scrollbarWidthBefore = await page.evaluate(
      () => window.innerWidth - document.documentElement.clientWidth,
    );
    expect(scrollbarWidthBefore).toBeGreaterThan(0);

    const headerBoxBefore = await header.boundingBox();
    const triggerBoxBefore = await trigger.boundingBox();

    expect(headerBoxBefore).not.toBeNull();
    expect(triggerBoxBefore).not.toBeNull();

    await trigger.click();
    await expect(page.getByRole('dialog')).toBeVisible();

    const stylesWhileOpen = await page.evaluate(() => ({
      overflow: document.body.style.overflow,
      paddingRight: Number.parseFloat(document.body.style.paddingRight) || 0,
    }));
    expect(stylesWhileOpen.overflow).toBe('hidden');
    expect(stylesWhileOpen.paddingRight).toBe(scrollbarWidthBefore);

    const headerBoxOpen = await header.boundingBox();
    const triggerBoxOpen = await trigger.boundingBox();
    expect(headerBoxOpen!.width).toBe(headerBoxBefore!.width);
    expect(headerBoxOpen!.x).toBe(headerBoxBefore!.x);
    expect(triggerBoxOpen!.x).toBe(triggerBoxBefore!.x);
    expect(triggerBoxOpen!.width).toBe(triggerBoxBefore!.width);

    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();

    const stylesAfterClose = await page.evaluate(() => ({
      overflow: document.body.style.overflow,
      paddingRight: document.body.style.paddingRight,
    }));
    expect(stylesAfterClose.overflow).toBe('');
    expect(stylesAfterClose.paddingRight).toBe('');

    const headerBoxAfter = await header.boundingBox();
    expect(headerBoxAfter!.width).toBe(headerBoxBefore!.width);
    expect(headerBoxAfter!.x).toBe(headerBoxBefore!.x);
  });
});

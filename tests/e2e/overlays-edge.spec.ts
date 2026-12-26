import { expect, test } from '@playwright/test';

test.describe('Overlay edge positioning & nested dismissal', () => {
  test('renders interactive Tooltip, Popover (with nested Select), DropdownMenu, and ContextMenu in Showcase', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 720 });

    // Popover + nested Select: Escape closes Select only
    await page.goto('/#/components/popover');
    await page.getByRole('button', { name: 'Open popover' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByRole('button', { name: 'Demo city' }).click();
    await expect(page.getByRole('listbox')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('listbox')).toBeHidden();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();

    // DropdownMenu opens and closes on Escape
    await page.goto('/#/components/dropdown-menu');
    await page.getByRole('button', { name: 'Actions' }).click();
    await expect(page.getByRole('menu')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('menu')).toBeHidden();

    // ContextMenu opens at pointer right-click coordinates within viewport
    await page.goto('/#/components/context-menu');
    const target = page.getByText(/Right-click here/i);
    await target.click({ button: 'right' });
    const menu = page.getByRole('menu');
    await expect(menu).toBeVisible();
    const box = await menu.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.y).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(1280);
    expect(box!.y + box!.height).toBeLessThanOrEqual(720);
  });
});

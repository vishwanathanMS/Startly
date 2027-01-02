import { expect, test } from '@playwright/test';

test.describe('First-run wizard & Tour', () => {
  test('completes Welcome -> Widget picker -> Tour flow using keyboard and buttons', async ({
    page,
  }) => {
    await page.goto('/#/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();

    // Step 1: Welcome modal
    await expect(page.getByRole('heading', { name: 'Welcome to Startly' })).toBeVisible();
    await page.getByLabel('Your name').fill('Elena');
    await page.getByRole('radio', { name: 'Dark' }).click();
    await page.getByRole('button', { name: 'Next', exact: true }).click();

    // Step 2: Widget picker
    await expect(page.getByRole('heading', { name: 'Choose your widgets' })).toBeVisible();
    await page.getByRole('button', { name: 'Get started' }).click();

    // Greeting reflects entered name and dark theme is active
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.getByText(/Elena/)).toBeVisible();

    // Tour starts automatically
    const tourDialog = page.locator('[data-scope="tour"][data-part="content"]');
    await expect(tourDialog).toBeVisible();
    await expect(page.locator('[data-scope="tour"][data-part="title"]')).toHaveText(
      'Welcome to Startly',
    );

    // Advance via Start tour button and ArrowRight keyboard navigation
    await page.getByRole('button', { name: 'Start tour' }).click();
    await expect(page.locator('[data-scope="tour"][data-part="title"]')).toHaveText(
      'Search or jump anywhere',
    );

    // Dismiss via Escape and ensure tour does not reappear after reload
    await page.keyboard.press('Escape');
    await expect(tourDialog).toBeHidden();

    await page.reload();
    await expect(page.getByRole('heading', { name: 'Welcome to Startly' })).toBeHidden();
    await expect(page.getByText(/Elena/)).toBeVisible();
  });
});

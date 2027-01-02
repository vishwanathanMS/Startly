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
            { id: 'habits', visible: true, order: 4 },
            { id: 'snippets', visible: true, order: 5 },
          ],
          sections: { greeting: true, search: true, clockPill: true },
          onboardingComplete: true,
        },
        version: 3,
      }),
    );
    localStorage.setItem('startly:v2:theme', 'dark');
    localStorage.setItem('startly:v2:tour', JSON.stringify({ status: 'completed', version: 1 }));
  });
  await page.reload();
}

test.describe('Daily Habits & Snippets Vault widgets', () => {
  test.beforeEach(async ({ page }) => {
    await seedOnboarded(page);
  });

  test('Daily Habits: validates, adds, checks off across reload, renames, and deletes with Undo', async ({
    page,
  }) => {
    const widget = page.locator('#widget-habits');
    await expect(widget).toBeVisible();
    await expect(widget.getByText('0 / 3 today')).toBeVisible();

    // Empty submit shows inline validation error
    await widget.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(widget.getByText('Enter a habit name')).toBeVisible();

    // Add a new habit and check it off
    await widget.getByLabel('Add a habit').fill('Meditate 10m');
    await widget.getByLabel('Add a habit').press('Enter');
    const checkbox = widget.getByRole('checkbox', { name: 'Meditate 10m' });
    await expect(checkbox).toBeVisible();
    await checkbox.check();
    await expect(widget.getByText('1 / 4 today')).toBeVisible();

    // Persists across reload
    await page.reload();
    await expect(page.locator('#widget-habits').getByRole('checkbox', { name: 'Meditate 10m' })).toBeChecked();

    // Rename via overflow menu modal
    await widget.getByRole('button', { name: 'Actions for Meditate 10m' }).click();
    await page.getByRole('menuitem', { name: 'Rename' }).click();
    const renameModal = page.getByRole('dialog');
    await renameModal.getByRole('textbox').fill('Meditate 15m');
    await renameModal.getByRole('button', { name: 'Save' }).click();
    await expect(renameModal).toBeHidden();
    await expect(widget.getByRole('checkbox', { name: 'Meditate 15m' })).toBeVisible();

    // Delete with Undo toast
    await widget.getByRole('button', { name: 'Actions for Meditate 15m' }).click();
    await page.getByRole('menuitem', { name: 'Delete' }).click();
    await expect(widget.getByRole('checkbox', { name: 'Meditate 15m' })).toBeHidden();
    await page.getByRole('button', { name: 'Undo', exact: true }).click();
    await expect(widget.getByRole('checkbox', { name: 'Meditate 15m' })).toBeVisible();
  });

  test('Daily Habits: automatically resets items completed on a previous day', async ({ page }) => {
    await page.evaluate(() => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yKey = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(
        2,
        '0',
      )}-${String(yesterday.getDate()).padStart(2, '0')}`;
      localStorage.setItem(
        'startly:v2:habits',
        JSON.stringify({
          state: {
            habits: [
              {
                id: 'h-yesterday',
                title: 'Morning walk',
                lastCompletedDate: yKey,
                createdAt: 1,
                order: 0,
              },
            ],
            lastRemoved: null,
          },
          version: 1,
        }),
      );
    });
    await page.reload();

    const widget = page.locator('#widget-habits');
    await expect(widget.getByRole('checkbox', { name: 'Morning walk' })).not.toBeChecked();
    await expect(widget.getByText('0 / 1 today')).toBeVisible();
    await expect(widget.getByText('Resets daily · Saved locally')).toBeVisible();
  });

  test('Snippets Vault: filters, expands, copies, adds/edits/deletes with Undo, and copies from Ctrl+K', async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    const widget = page.locator('#widget-snippets');
    await expect(widget).toBeVisible();
    await expect(widget.getByText('Git Undo Last Commit')).toBeVisible();
    await expect(widget.getByText('Meeting Follow-Up')).toBeVisible();

    // Tag filter + search filter + empty state reset
    await widget.getByRole('button', { name: 'git', exact: true }).click();
    await expect(widget.getByText('Git Undo Last Commit')).toBeVisible();
    await expect(widget.getByText('Meeting Follow-Up')).toBeHidden();

    // Expand monospace preview
    const preview = widget.getByRole('button', { name: 'git reset --soft HEAD~1' });
    await expect(preview).toHaveAttribute('aria-expanded', 'false');
    await preview.click();
    await expect(preview).toHaveAttribute('aria-expanded', 'true');

    // One-click copy writes to clipboard and shows toast
    await widget.getByRole('button', { name: 'Copy Git Undo Last Commit' }).click();
    await expect(page.getByRole('status')).toContainText('Copied Git Undo Last Commit');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      'git reset --soft HEAD~1',
    );

    // Search returns empty state -> clear filter
    await widget.getByRole('searchbox', { name: 'Filter snippets' }).fill('no-such-snippet');
    await expect(widget.getByText('No matching snippets')).toBeVisible();
    await widget.getByRole('button', { name: 'Clear filter' }).click();
    await expect(widget.getByText('Meeting Follow-Up')).toBeVisible();

    // Add snippet via modal
    await widget.getByRole('button', { name: 'Add', exact: true }).click();
    const modal = page.getByRole('dialog');
    await modal.getByPlaceholder('Standup template').fill('Ship Note');
    await modal.getByPlaceholder('git, email, work…').fill('docs');
    await modal.getByPlaceholder('Paste text to copy later…').fill('All checks green.');
    await modal.getByRole('button', { name: 'Save' }).click();
    await expect(modal).toBeHidden();
    await expect(widget.getByText('Ship Note')).toBeVisible();

    // Reload persistence
    await page.reload();
    await expect(page.locator('#widget-snippets').getByText('Ship Note')).toBeVisible();

    // Edit via overflow menu
    await widget.getByRole('button', { name: 'Actions for Ship Note' }).click();
    await page.getByRole('menuitem', { name: 'Edit' }).click();
    const editModal = page.getByRole('dialog');
    await editModal.getByPlaceholder('Standup template').fill('Release Note');
    await editModal.getByRole('button', { name: 'Save' }).click();
    await expect(widget.getByText('Release Note')).toBeVisible();

    // Delete with Undo toast
    await widget.getByRole('button', { name: 'Actions for Release Note' }).click();
    await page.getByRole('menuitem', { name: 'Delete' }).click();
    await expect(widget.getByText('Release Note')).toBeHidden();
    await page.getByRole('button', { name: 'Undo', exact: true }).click();
    await expect(widget.getByText('Release Note')).toBeVisible();

    // Command Palette (Ctrl+K) copies snippet
    await page.keyboard.press('Control+k');
    const palette = page.getByRole('dialog');
    await expect(palette).toBeVisible();
    await palette.getByRole('combobox').fill('Release Note');
    await palette.getByRole('option', { name: 'Release Note', exact: true }).click();
    await expect(page.getByRole('status')).toContainText('Copied Release Note');
  });
});

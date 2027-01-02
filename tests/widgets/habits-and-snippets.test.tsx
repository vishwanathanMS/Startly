import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { Toast } from '@/components';
import { toLocalDateKey } from '@/lib/time';
import { useHabitsStore } from '@/stores/habits.store';
import { useSnippetsStore } from '@/stores/snippets.store';
import { DailyHabitsWidget } from '@/widgets/DailyHabitsWidget';
import { SnippetsVaultWidget } from '@/widgets/SnippetsVaultWidget';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('DailyHabitsWidget', () => {
  beforeEach(() => {
    useHabitsStore.getState().seedDefaults();
  });

  it('adds, validates, checks today, and treats yesterday completions as unchecked', async () => {
    const user = userEvent.setup();
    const yesterdayKey = toLocalDateKey(Date.now() - 86_400_000);
    useHabitsStore.getState().replaceAll([
      {
        id: 'h-prev',
        title: 'Stretch',
        lastCompletedDate: yesterdayKey,
        createdAt: 1,
        order: 0,
      },
    ]);

    renderWithProviders(
      <Toast.Provider>
        <DailyHabitsWidget />
      </Toast.Provider>,
    );

    const stretchBox = screen.getByRole('checkbox', { name: 'Stretch' });
    expect(stretchBox).not.toBeChecked();
    expect(screen.getByText('0 / 1 today')).toBeInTheDocument();

    // Empty submit shows inline validation error
    await user.click(screen.getByRole('button', { name: 'Add' }));
    expect(screen.getByText('Enter a habit name')).toBeInTheDocument();

    // Check off today
    await user.click(stretchBox);
    expect(stretchBox).toBeChecked();
    expect(screen.getByText('1 / 1 today')).toBeInTheDocument();

    // Add a new habit
    await user.type(screen.getByRole('textbox', { name: 'Add a habit' }), 'Walk outside');
    await user.click(screen.getByRole('button', { name: 'Add' }));
    expect(screen.getByRole('checkbox', { name: 'Walk outside' })).not.toBeChecked();
    expect(screen.getByText('1 / 2 today')).toBeInTheDocument();
  });

  it('passes axe in light and dark themes', async () => {
    const light = renderWithProviders(
      <Toast.Provider>
        <DailyHabitsWidget />
      </Toast.Provider>,
      { theme: 'light' },
    );
    expect(await axe(light.container)).toHaveNoViolations();
    light.unmount();

    const dark = renderWithProviders(
      <Toast.Provider>
        <DailyHabitsWidget />
      </Toast.Provider>,
      { theme: 'dark' },
    );
    expect(await axe(dark.container)).toHaveNoViolations();
  });
});

describe('SnippetsVaultWidget', () => {
  beforeEach(() => {
    useSnippetsStore.getState().seedDefaults();
    vi.restoreAllMocks();
  });

  it('filters by tag and text, copies snippet content, and adds a snippet via modal', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    renderWithProviders(
      <Toast.Provider>
        <SnippetsVaultWidget />
      </Toast.Provider>,
    );

    expect(screen.getByText('Git Undo Last Commit')).toBeInTheDocument();
    expect(screen.getByText('Meeting Follow-Up')).toBeInTheDocument();

    // Tag filtering
    await user.click(screen.getByRole('button', { name: 'git' }));
    expect(screen.getByText('Git Undo Last Commit')).toBeInTheDocument();
    expect(screen.queryByText('Meeting Follow-Up')).not.toBeInTheDocument();

    // Copy snippet
    await user.click(screen.getByRole('button', { name: 'Copy Git Undo Last Commit' }));
    expect(writeText).toHaveBeenCalledWith('git reset --soft HEAD~1');
    expect(await screen.findByRole('status')).toHaveTextContent('Copied Git Undo Last Commit');

    // Empty filtered state + Clear filter
    await user.type(screen.getByRole('searchbox', { name: 'Filter snippets' }), 'zzzz');
    expect(screen.getByText('No matching snippets')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Clear filter' }));
    expect(screen.getByText('Meeting Follow-Up')).toBeInTheDocument();

    // Add snippet modal
    await user.click(screen.getByRole('button', { name: 'Add' }));
    await user.type(screen.getByPlaceholderText('Standup template'), 'Say hello');
    await user.type(screen.getByPlaceholderText('git, email, work…'), 'mail');
    await user.type(screen.getByPlaceholderText('Paste text to copy later…'), 'Hello team!');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(screen.getByText('Say hello')).toBeInTheDocument();
  });

  it('passes axe in light and dark themes', async () => {
    const light = renderWithProviders(
      <Toast.Provider>
        <SnippetsVaultWidget />
      </Toast.Provider>,
      { theme: 'light' },
    );
    expect(await axe(light.container)).toHaveNoViolations();
    light.unmount();

    const dark = renderWithProviders(
      <Toast.Provider>
        <SnippetsVaultWidget />
      </Toast.Provider>,
      { theme: 'dark' },
    );
    expect(await axe(dark.container)).toHaveNoViolations();
  });
});

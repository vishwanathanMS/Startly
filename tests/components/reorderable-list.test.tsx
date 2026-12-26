import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { ReorderableList } from '@/components/reorderable-list';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('ReorderableList', () => {
  it('moves items up/down, disables edge buttons, and announces changes', async () => {
    const user = userEvent.setup();
    const onReorder = vi.fn();

    renderWithProviders(
      <ReorderableList.Root order={['links', 'tasks']} onReorder={onReorder} aria-label="Widgets">
        <ReorderableList.Item value="links" label="Quick links">
          <span>Quick links</span>
          <ReorderableList.Actions />
        </ReorderableList.Item>
        <ReorderableList.Item value="tasks" label="Quick tasks">
          <span>Quick tasks</span>
          <ReorderableList.Actions />
        </ReorderableList.Item>
      </ReorderableList.Root>,
    );

    expect(screen.getByRole('button', { name: 'Move Quick links up' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Move Quick tasks down' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Move Quick links down' }));
    expect(onReorder).toHaveBeenCalledWith(['tasks', 'links']);
    expect(screen.getByText(/Quick links moved to position 2 of 2/i)).toBeInTheDocument();
  });

  it('passes axe in light and dark themes', async () => {
    const ui = (
      <ReorderableList.Root order={['a']} onReorder={() => undefined} aria-label="List">
        <ReorderableList.Item value="a" label="Alpha">
          <span>Alpha</span>
          <ReorderableList.Actions />
        </ReorderableList.Item>
      </ReorderableList.Root>
    );
    const light = renderWithProviders(ui, { theme: 'light' });
    expect(await axe(light.container)).toHaveNoViolations();
    light.unmount();

    const dark = renderWithProviders(ui, { theme: 'dark' });
    expect(await axe(dark.container)).toHaveNoViolations();
  });
});

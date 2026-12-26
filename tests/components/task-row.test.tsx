import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { TaskRow } from '@/components/task-row';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('TaskRow', () => {
  it('toggles completion with taskId and calls onDelete', async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();
    const onDelete = vi.fn();

    renderWithProviders(
      <TaskRow
        taskId="t-1"
        title="Review Q4 RFC"
        done={false}
        onToggle={onToggle}
        onDelete={onDelete}
        meta="Today"
      />,
    );

    await user.click(screen.getByRole('checkbox', { name: 'Review Q4 RFC' }));
    expect(onToggle).toHaveBeenCalledWith('t-1', true);

    await user.click(screen.getByRole('button', { name: 'Delete task Review Q4 RFC' }));
    expect(onDelete).toHaveBeenCalledWith('t-1');
    expect(screen.getByText('Today')).toBeInTheDocument();
  });

  it('passes axe in light and dark themes', async () => {
    const ui = <TaskRow taskId="t-2" title="Ship v2" done onToggle={() => undefined} />;
    const light = renderWithProviders(ui, { theme: 'light' });
    expect(await axe(light.container)).toHaveNoViolations();
    light.unmount();

    const dark = renderWithProviders(ui, { theme: 'dark' });
    expect(await axe(dark.container)).toHaveNoViolations();
  });
});

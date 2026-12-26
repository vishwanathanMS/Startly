import { describe, expect, it, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ContextMenu } from '@/components/context-menu';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('ContextMenu', () => {
  it('opens on right-click at pointer coordinates and runs selected action', async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();

    renderWithProviders(
      <ContextMenu.Root>
        <ContextMenu.Trigger>
          <div>Right-click target</div>
        </ContextMenu.Trigger>
        <ContextMenu.Portal>
          <ContextMenu.Positioner>
            <ContextMenu.Content>
              <ContextMenu.Item onSelect={onEdit}>Edit</ContextMenu.Item>
            </ContextMenu.Content>
          </ContextMenu.Positioner>
        </ContextMenu.Portal>
      </ContextMenu.Root>,
    );

    fireEvent.contextMenu(screen.getByText('Right-click target'), { clientX: 120, clientY: 160 });
    expect(screen.getByRole('menu')).toBeInTheDocument();

    await user.click(screen.getByRole('menuitem', { name: 'Edit' }));
    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });
});

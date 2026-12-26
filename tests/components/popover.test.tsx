import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Popover } from '@/components/popover';
import { Button } from '@/components/button';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('Popover', () => {
  it('opens anchored dialog, closes on Escape, and restores focus', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <Popover.Root>
        <Popover.Trigger asChild>
          <Button>Add city</Button>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Positioner offset={{ x: 0, y: 8 }}>
            <Popover.Content>
              <Popover.Title>World clock</Popover.Title>
              <Popover.Close>Done</Popover.Close>
            </Popover.Content>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>,
    );

    const trigger = screen.getByRole('button', { name: 'Add city' });
    await user.click(trigger);

    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('dialog', { name: 'World clock' })).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});

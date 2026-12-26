import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { Modal } from '@/components/modal';
import { Button } from '@/components/button';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('Modal', () => {
  it('opens dialog, traps focus, closes on Escape, and restores focus to trigger', async () => {
    const user = userEvent.setup();

    renderWithProviders(
      <Modal.Root>
        <Modal.Trigger asChild>
          <Button>Add shortcut</Button>
        </Modal.Trigger>
        <Modal.Portal>
          <Modal.Backdrop />
          <Modal.Content size="sm">
            <Modal.Header>
              <Modal.Title>New shortcut</Modal.Title>
              <Modal.Description>Pin a site to Quick links.</Modal.Description>
            </Modal.Header>
            <Modal.Body>
              <button type="button">First</button>
            </Modal.Body>
            <Modal.Footer>
              <Modal.Close>Cancel</Modal.Close>
            </Modal.Footer>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>,
    );

    const trigger = screen.getByRole('button', { name: 'Add shortcut' });
    await user.click(trigger);

    const dialog = screen.getByRole('dialog', { name: 'New shortcut' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByRole('button', { name: 'First' })).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('passes axe in light and dark themes', async () => {
    const ui = (
      <Modal.Root defaultOpen>
        <Modal.Portal>
          <Modal.Backdrop />
          <Modal.Content>
            <Modal.Header>
              <Modal.Title>Confirm</Modal.Title>
              <Modal.Description>Are you sure?</Modal.Description>
            </Modal.Header>
            <Modal.Footer>
              <Modal.Close>Close</Modal.Close>
            </Modal.Footer>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    );
    const light = renderWithProviders(ui, { theme: 'light' });
    expect(await axe(document.body)).toHaveNoViolations();
    light.unmount();

    renderWithProviders(ui, { theme: 'dark' });
    expect(await axe(document.body)).toHaveNoViolations();
  });
});

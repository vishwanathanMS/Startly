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

  it('compensates for scrollbar width while open to prevent layout shift and restores styles on close', async () => {
    const user = userEvent.setup();
    const initialInnerWidth = window.innerWidth;
    const initialClientWidth = document.documentElement.clientWidth;

    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      writable: true,
      value: 1280,
    });
    Object.defineProperty(document.documentElement, 'clientWidth', {
      configurable: true,
      writable: true,
      value: 1265,
    });

    try {
      renderWithProviders(
        <Modal.Root>
          <Modal.Trigger asChild>
            <Button>Open dialog</Button>
          </Modal.Trigger>
          <Modal.Portal>
            <Modal.Backdrop />
            <Modal.Content>
              <Modal.Header>
                <Modal.Title>No shift</Modal.Title>
                <Modal.Description>Scrollbar width is compensated.</Modal.Description>
              </Modal.Header>
              <Modal.Footer>
                <Modal.Close>Close</Modal.Close>
              </Modal.Footer>
            </Modal.Content>
          </Modal.Portal>
        </Modal.Root>,
      );

      expect(document.body.style.overflow).toBe('');
      expect(document.body.style.paddingRight).toBe('');

      await user.click(screen.getByRole('button', { name: 'Open dialog' }));
      expect(document.body.style.overflow).toBe('hidden');
      expect(document.body.style.paddingRight).toBe('15px');

      await user.keyboard('{Escape}');
      expect(document.body.style.overflow).toBe('');
      expect(document.body.style.paddingRight).toBe('');
    } finally {
      Object.defineProperty(window, 'innerWidth', {
        configurable: true,
        writable: true,
        value: initialInnerWidth,
      });
      Object.defineProperty(document.documentElement, 'clientWidth', {
        configurable: true,
        writable: true,
        value: initialClientWidth,
      });
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
    }
  });

  it('closes only the topmost modal on Escape when nested and keeps body locked until last closes', async () => {
    const user = userEvent.setup();

    renderWithProviders(
      <Modal.Root>
        <Modal.Trigger asChild>
          <Button>Open parent</Button>
        </Modal.Trigger>
        <Modal.Portal>
          <Modal.Backdrop />
          <Modal.Content>
            <Modal.Header>
              <Modal.Title>Parent dialog</Modal.Title>
              <Modal.Description>Holds a nested modal.</Modal.Description>
            </Modal.Header>
            <Modal.Body>
              <Modal.Root>
                <Modal.Trigger asChild>
                  <Button>Open child</Button>
                </Modal.Trigger>
                <Modal.Portal>
                  <Modal.Backdrop />
                  <Modal.Content>
                    <Modal.Header>
                      <Modal.Title>Child dialog</Modal.Title>
                      <Modal.Description>Topmost dialog.</Modal.Description>
                    </Modal.Header>
                    <Modal.Footer>
                      <Modal.Close>Done</Modal.Close>
                    </Modal.Footer>
                  </Modal.Content>
                </Modal.Portal>
              </Modal.Root>
            </Modal.Body>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>,
    );

    await user.click(screen.getByRole('button', { name: 'Open parent' }));
    expect(screen.getByRole('dialog', { name: 'Parent dialog' })).toBeInTheDocument();
    expect(document.body.style.overflow).toBe('hidden');

    await user.click(screen.getByRole('button', { name: 'Open child' }));
    expect(screen.getByRole('dialog', { name: 'Child dialog' })).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'Child dialog' })).not.toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Parent dialog' })).toBeInTheDocument();
    expect(document.body.style.overflow).toBe('hidden');

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'Parent dialog' })).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe('');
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

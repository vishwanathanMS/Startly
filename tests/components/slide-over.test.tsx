import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { SlideOver } from '@/components/slide-over';
import { Button } from '@/components/button';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('SlideOver', () => {
  it('opens left/right drawer, closes on Escape, and restores focus', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <SlideOver.Root>
        <SlideOver.Trigger asChild>
          <Button>Open settings</Button>
        </SlideOver.Trigger>
        <SlideOver.Portal>
          <SlideOver.Backdrop />
          <SlideOver.Content side="left" size="md">
            <SlideOver.Header>
              <SlideOver.Title>Settings</SlideOver.Title>
              <SlideOver.Description>Customize Startly.</SlideOver.Description>
            </SlideOver.Header>
            <SlideOver.Footer>
              <SlideOver.Close>Done</SlideOver.Close>
            </SlideOver.Footer>
          </SlideOver.Content>
        </SlideOver.Portal>
      </SlideOver.Root>,
    );

    const trigger = screen.getByRole('button', { name: 'Open settings' });
    await user.click(trigger);

    const dialog = screen.getByRole('dialog', { name: 'Settings' });
    expect(dialog).toHaveAttribute('data-side', 'left');
    expect(dialog).toHaveAttribute('data-size', 'md');

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('passes axe in light and dark themes', async () => {
    const ui = (
      <SlideOver.Root defaultOpen>
        <SlideOver.Portal>
          <SlideOver.Backdrop />
          <SlideOver.Content>
            <SlideOver.Header>
              <SlideOver.Title>Menu</SlideOver.Title>
              <SlideOver.Description>Browse components.</SlideOver.Description>
            </SlideOver.Header>
          </SlideOver.Content>
        </SlideOver.Portal>
      </SlideOver.Root>
    );
    const light = renderWithProviders(ui, { theme: 'light' });
    expect(await axe(document.body)).toHaveNoViolations();
    light.unmount();

    renderWithProviders(ui, { theme: 'dark' });
    expect(await axe(document.body)).toHaveNoViolations();
  });
});

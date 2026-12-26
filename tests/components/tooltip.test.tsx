import { describe, expect, it, vi } from 'vitest';
import { act, fireEvent, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { Tooltip } from '@/components/tooltip';
import { Button } from '@/components/button';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('Tooltip', () => {
  it('opens after delay on focus/hover, links aria-describedby, and closes on Escape', () => {
    vi.useFakeTimers();

    renderWithProviders(
      <Tooltip.Root delay={200}>
        <Tooltip.Trigger asChild>
          <Button>Settings</Button>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Positioner offset={{ x: 0, y: 8 }}>
            <Tooltip.Content shortcut="Ctrl+,">Open settings</Tooltip.Content>
          </Tooltip.Positioner>
        </Tooltip.Portal>
      </Tooltip.Root>,
    );

    const trigger = screen.getByRole('button', { name: 'Settings' });
    fireEvent.mouseEnter(trigger);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(200);
    });

    const tooltip = screen.getByRole('tooltip');
    expect(tooltip).toHaveTextContent('Open settings');
    expect(trigger).toHaveAttribute('aria-describedby', tooltip.id);

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    vi.useRealTimers();
  });

  it('passes axe in light and dark themes', async () => {
    const ui = (
      <Tooltip.Root defaultOpen>
        <Tooltip.Trigger asChild>
          <Button>Info</Button>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Positioner>
            <Tooltip.Content>Helpful hint</Tooltip.Content>
          </Tooltip.Positioner>
        </Tooltip.Portal>
      </Tooltip.Root>
    );
    const light = renderWithProviders(ui, { theme: 'light' });
    expect(await axe(light.container)).toHaveNoViolations();
    light.unmount();

    const dark = renderWithProviders(ui, { theme: 'dark' });
    expect(await axe(dark.container)).toHaveNoViolations();
  });
});

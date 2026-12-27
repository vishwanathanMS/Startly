import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CommandPalette } from '@/components/command-palette';
import { renderWithProviders } from '../utils/renderWithProviders';

function PaletteHarness({ onToggleTheme }: { onToggleTheme: () => void }) {
  const [open, setOpen] = useState(true);
  return (
    <CommandPalette.Root open={open} onOpenChange={setOpen}>
      <CommandPalette.Backdrop />
      <CommandPalette.Content>
        <CommandPalette.Input />
        <CommandPalette.List>
          <CommandPalette.Group heading="Actions">
            <CommandPalette.Item value="theme" keywords={['dark', 'light']} onSelect={onToggleTheme}>
              Toggle theme
            </CommandPalette.Item>
            <CommandPalette.Item value="settings">Open settings</CommandPalette.Item>
          </CommandPalette.Group>
          <CommandPalette.Empty>No results found.</CommandPalette.Empty>
        </CommandPalette.List>
      </CommandPalette.Content>
    </CommandPalette.Root>
  );
}

describe('CommandPalette', () => {
  it('filters commands fuzzily, navigates via arrows, executes on Enter, and shows empty state', async () => {
    const user = userEvent.setup();
    const onToggleTheme = vi.fn();

    renderWithProviders(<PaletteHarness onToggleTheme={onToggleTheme} />);
    const input = screen.getByRole('combobox', { name: 'Search commands' });
    expect(input).toHaveFocus();

    await user.type(input, 'zzznope');
    expect(screen.getByText('No results found.')).toBeInTheDocument();

    await user.clear(input);
    await user.type(input, 'dark');
    await user.keyboard('{ArrowDown}{Enter}');

    expect(onToggleTheme).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('compensates for scrollbar width while open and restores body styles on close', async () => {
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
      const { unmount } = renderWithProviders(<PaletteHarness onToggleTheme={vi.fn()} />);
      expect(document.body.style.overflow).toBe('hidden');
      expect(document.body.style.paddingRight).toBe('15px');

      await user.keyboard('{Escape}');
      expect(document.body.style.overflow).toBe('');
      expect(document.body.style.paddingRight).toBe('');
      unmount();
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
});

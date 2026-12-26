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
});

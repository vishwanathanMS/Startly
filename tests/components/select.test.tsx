import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { Select } from '@/components/select';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('Select', () => {
  it('opens listbox, filters via Select.Search, selects option, and closes on Escape', async () => {
    const user = userEvent.setup();
    const triggerRef = createRef<HTMLButtonElement>();
    const onChange = vi.fn();

    renderWithProviders(
      <Select.Root onChange={onChange} searchable>
        <Select.Trigger ref={triggerRef} aria-label="City">
          <Select.Value placeholder="Choose a city" />
        </Select.Trigger>
        <Select.Portal>
          <Select.Positioner>
            <Select.Content>
              <Select.Search placeholder="Search cities" />
              <Select.Item value="nyc">New York</Select.Item>
              <Select.Item value="lon">London</Select.Item>
              <Select.Item value="tyo">Tokyo</Select.Item>
              <Select.Empty>No cities found</Select.Empty>
            </Select.Content>
          </Select.Positioner>
        </Select.Portal>
      </Select.Root>,
    );

    const trigger = screen.getByRole('button', { name: 'City' });
    expect(triggerRef.current).toBe(trigger);

    await user.click(trigger);
    expect(screen.getByRole('listbox')).toBeInTheDocument();

    const search = screen.getByPlaceholderText('Search cities');
    await user.type(search, 'tok');
    expect(screen.queryByRole('option', { name: 'London' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('option', { name: 'Tokyo' }));
    expect(onChange).toHaveBeenCalledWith('tyo');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveTextContent('Tokyo');

    await user.click(trigger);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('renders custom label children inside Select.Value before the listbox is opened', () => {
    renderWithProviders(
      <Select.Root defaultValue="google">
        <Select.Trigger aria-label="Engine">
          <Select.Value>Google</Select.Value>
        </Select.Trigger>
        <Select.Portal>
          <Select.Positioner>
            <Select.Content>
              <Select.Item value="google">Google</Select.Item>
            </Select.Content>
          </Select.Positioner>
        </Select.Portal>
      </Select.Root>,
    );

    expect(screen.getByRole('button', { name: 'Engine' })).toHaveTextContent('Google');
  });

  it('passes axe in light and dark themes', async () => {
    const ui = (
      <Select.Root defaultValue="google">
        <Select.Trigger aria-label="Engine">
          <Select.Value />
        </Select.Trigger>
        <Select.Portal>
          <Select.Positioner>
            <Select.Content>
              <Select.Item value="google">Google</Select.Item>
            </Select.Content>
          </Select.Positioner>
        </Select.Portal>
      </Select.Root>
    );

    const light = renderWithProviders(ui, { theme: 'light' });
    expect(await axe(light.container)).toHaveNoViolations();
    light.unmount();

    const dark = renderWithProviders(ui, { theme: 'dark' });
    expect(await axe(dark.container)).toHaveNoViolations();
  });
});

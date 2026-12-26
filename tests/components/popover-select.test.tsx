import { describe, expect, it, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { Button, Popover, Select } from '@/components';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('Popover with nested portaled Select', () => {
  it('keeps Popover open while selecting an option from a nested Select portal', () => {
    const onSelectCity = vi.fn();

    renderWithProviders(
      <Popover.Root>
        <Popover.Trigger asChild>
          <Button>Add city</Button>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Positioner>
            <Popover.Content>
              <Popover.Title>Pick timezone</Popover.Title>
              <Select.Root searchable onChange={onSelectCity}>
                <Select.Trigger aria-label="Timezone">
                  <Select.Value placeholder="Choose a city…" />
                </Select.Trigger>
                <Select.Portal>
                  <Select.Positioner>
                    <Select.Content>
                      <Select.Search placeholder="Filter…" />
                      <Select.Item value="Asia/Tokyo">Tokyo</Select.Item>
                      <Select.Item value="Europe/Paris">Paris</Select.Item>
                    </Select.Content>
                  </Select.Positioner>
                </Select.Portal>
              </Select.Root>
            </Popover.Content>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Add city' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Timezone' }));
    const tokyo = screen.getByRole('option', { name: 'Tokyo' });

    // Simulate real pointer mousedown followed by click on the portaled listbox option
    fireEvent.mouseDown(tokyo);
    fireEvent.click(tokyo);

    expect(onSelectCity).toHaveBeenCalledWith('Asia/Tokyo');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('closes only the nested Select on Escape without closing the parent Popover', () => {
    renderWithProviders(
      <Popover.Root>
        <Popover.Trigger asChild>
          <Button>Open popover</Button>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Positioner>
            <Popover.Content>
              <Popover.Title>Settings</Popover.Title>
              <Select.Root>
                <Select.Trigger aria-label="Choice">
                  <Select.Value placeholder="Select…" />
                </Select.Trigger>
                <Select.Portal>
                  <Select.Positioner>
                    <Select.Content>
                      <Select.Item value="a">Alpha</Select.Item>
                    </Select.Content>
                  </Select.Positioner>
                </Select.Portal>
              </Select.Root>
            </Popover.Content>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Open popover' }));
    fireEvent.click(screen.getByRole('button', { name: 'Choice' }));
    expect(screen.getByRole('listbox')).toBeInTheDocument();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});

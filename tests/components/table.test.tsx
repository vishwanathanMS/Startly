import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { Table } from '@/components/table';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('Table', () => {
  it('renders semantic table structure with striping, alignment, and mono cells', () => {
    const ref = createRef<HTMLTableElement>();
    renderWithProviders(
      <Table.Root ref={ref} striped compact>
        <Table.Caption>Props reference</Table.Caption>
        <Table.Header>
          <Table.Row>
            <Table.Head>Prop</Table.Head>
            <Table.Head align="right">Default</Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          <Table.Row>
            <Table.Cell mono>size</Table.Cell>
            <Table.Cell align="right" mono>
              md
            </Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table.Root>,
    );

    expect(ref.current).toHaveAttribute('data-striped', '');
    expect(ref.current).toHaveAttribute('data-compact', '');
    expect(screen.getByRole('columnheader', { name: 'Prop' })).toHaveAttribute('scope', 'col');
    expect(screen.getByText('md')).toHaveAttribute('data-mono', '');
  });

  it('passes axe in light and dark themes', async () => {
    const ui = (
      <Table.Root>
        <Table.Header>
          <Table.Row>
            <Table.Head>Name</Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          <Table.Row>
            <Table.Cell>Button</Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table.Root>
    );
    const light = renderWithProviders(ui, { theme: 'light' });
    expect(await axe(light.container)).toHaveNoViolations();
    light.unmount();

    const dark = renderWithProviders(ui, { theme: 'dark' });
    expect(await axe(dark.container)).toHaveNoViolations();
  });
});

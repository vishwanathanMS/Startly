import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { Accordion } from '@/components/accordion';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('Accordion', () => {
  it('supports single collapsible and arrow-key focus movement', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <Accordion.Root type="single" collapsible defaultValue="a">
        <Accordion.Item value="a">
          <Accordion.Trigger>First</Accordion.Trigger>
          <Accordion.Content>First body</Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="b">
          <Accordion.Trigger>Second</Accordion.Trigger>
          <Accordion.Content>Second body</Accordion.Content>
        </Accordion.Item>
      </Accordion.Root>,
    );

    expect(screen.getByText('First body')).toBeVisible();
    const first = screen.getByRole('button', { name: 'First' });
    const second = screen.getByRole('button', { name: 'Second' });

    first.focus();
    await user.keyboard('{ArrowDown}');
    expect(second).toHaveFocus();

    await user.click(second);
    expect(screen.getByText('Second body')).toBeVisible();
    expect(screen.queryByText('First body')).not.toBeInTheDocument();

    await user.click(second);
    expect(screen.queryByText('Second body')).not.toBeInTheDocument();
  });

  it('passes axe in light and dark themes', async () => {
    const ui = (
      <Accordion.Root defaultValue="a">
        <Accordion.Item value="a">
          <Accordion.Trigger>Item A</Accordion.Trigger>
          <Accordion.Content>Body A</Accordion.Content>
        </Accordion.Item>
      </Accordion.Root>
    );
    const light = renderWithProviders(ui, { theme: 'light' });
    expect(await axe(light.container)).toHaveNoViolations();
    light.unmount();

    const dark = renderWithProviders(ui, { theme: 'dark' });
    expect(await axe(dark.container)).toHaveNoViolations();
  });
});

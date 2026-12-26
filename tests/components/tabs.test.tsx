import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { Tabs } from '@/components/tabs';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('Tabs', () => {
  it('wires WAI-ARIA tablist/tab/tabpanel, supports arrows, and keepMounted', async () => {
    const user = userEvent.setup();
    const listRef = createRef<HTMLDivElement>();

    renderWithProviders(
      <Tabs.Root defaultValue="general">
        <Tabs.List ref={listRef} aria-label="Settings">
          <Tabs.Trigger value="general">General</Tabs.Trigger>
          <Tabs.Trigger value="widgets">Widgets</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Panel value="general" keepMounted>
          General panel
        </Tabs.Panel>
        <Tabs.Panel value="widgets">Widgets panel</Tabs.Panel>
      </Tabs.Root>,
    );

    expect(listRef.current).toHaveAttribute('role', 'tablist');
    const general = screen.getByRole('tab', { name: 'General' });
    const widgets = screen.getByRole('tab', { name: 'Widgets' });

    general.focus();
    await user.keyboard('{ArrowRight}');
    expect(widgets).toHaveFocus();
    expect(widgets).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Widgets panel')).toBeVisible();
    // keepMounted retains hidden DOM node
    expect(screen.getByText('General panel')).not.toBeVisible();
  });

  it('passes axe in light and dark themes', async () => {
    const ui = (
      <Tabs.Root defaultValue="a" variant="pill">
        <Tabs.List aria-label="Demo tabs">
          <Tabs.Trigger value="a">One</Tabs.Trigger>
          <Tabs.Trigger value="b">Two</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Panel value="a">Panel A</Tabs.Panel>
        <Tabs.Panel value="b">Panel B</Tabs.Panel>
      </Tabs.Root>
    );
    const light = renderWithProviders(ui, { theme: 'light' });
    expect(await axe(light.container)).toHaveNoViolations();
    light.unmount();

    const dark = renderWithProviders(ui, { theme: 'dark' });
    expect(await axe(dark.container)).toHaveNoViolations();
  });
});

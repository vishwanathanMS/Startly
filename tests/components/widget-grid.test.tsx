import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { WidgetGrid } from '@/components/widget-grid';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('WidgetGrid', () => {
  it('renders emptyState when no widgets are enabled', () => {
    renderWithProviders(<WidgetGrid items={[]} emptyState={<div>No widgets turned on</div>} />);
    expect(screen.getByText('No widgets turned on')).toBeInTheDocument();
  });

  it('balances items into 3 columns on desktop via weighted shortest-column placement', () => {
    const orig = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query.includes('1024px') || query.includes('640px'),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    const { container } = renderWithProviders(
      <WidgetGrid
        items={[
          { id: 'links', weight: 3, node: <div>Links</div> },
          { id: 'tasks', weight: 3, node: <div>Tasks</div> },
          { id: 'clock', weight: 1, node: <div>Clock</div> },
          { id: 'today', weight: 1.5, node: <div>Today</div> },
          { id: 'pad', weight: 1.5, node: <div>Pad</div> },
        ]}
      />,
    );

    const grid = container.querySelector('[data-columns]');
    expect(grid).toHaveAttribute('data-columns', '3');
    // Column 3 should hold Clock, Today, and Pad stacked (1 + 1.5 + 1.5 = 4)
    expect(grid?.children[2]).toHaveTextContent('ClockTodayPad');

    window.matchMedia = orig;
  });

  it('passes axe in light and dark themes', async () => {
    const items = [{ id: 'a', weight: 1, node: <div>Widget A</div> }];
    const light = renderWithProviders(<WidgetGrid items={items} />, { theme: 'light' });
    expect(await axe(light.container)).toHaveNoViolations();
    light.unmount();

    const dark = renderWithProviders(<WidgetGrid items={items} />, { theme: 'dark' });
    expect(await axe(dark.container)).toHaveNoViolations();
  });
});

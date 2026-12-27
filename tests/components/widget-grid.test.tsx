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

  it('balances 4 widgets into 2 balanced columns on desktop and rearranges as weights grow', () => {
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

    const { container, rerender } = renderWithProviders(
      <WidgetGrid
        items={[
          { id: 'links', weight: 2.5, node: <div>Links</div> },
          { id: 'tasks', weight: 2.9, node: <div>Tasks</div> },
          { id: 'today', weight: 3.3, node: <div>Today</div> },
          { id: 'pad', weight: 2.15, node: <div>Pad</div> },
        ]}
      />,
    );

    const grid = container.querySelector('[data-columns]');
    expect(grid).toHaveAttribute('data-columns', '2');
    expect(grid?.children[0]).toHaveTextContent('LinksToday');
    expect(grid?.children[1]).toHaveTextContent('TasksPad');

    // When Links grows taller than Tasks + Today, Pad moves under Links and Today under Tasks
    rerender(
      <WidgetGrid
        items={[
          { id: 'links', weight: 6, node: <div>Links</div> },
          { id: 'tasks', weight: 2.5, node: <div>Tasks</div> },
          { id: 'today', weight: 3.3, node: <div>Today</div> },
          { id: 'pad', weight: 2.15, node: <div>Pad</div> },
        ]}
      />,
    );
    expect(grid?.children[0]).toHaveTextContent('Links');
    expect(grid?.children[1]).toHaveTextContent('TasksTodayPad');

    window.matchMedia = orig;
  });

  it('balances 5 items into 3 columns on desktop via weighted shortest-column placement', () => {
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
          { id: 'a', weight: 3, node: <div>A</div> },
          { id: 'b', weight: 3, node: <div>B</div> },
          { id: 'c', weight: 1, node: <div>C</div> },
          { id: 'd', weight: 1.5, node: <div>D</div> },
          { id: 'e', weight: 1.5, node: <div>E</div> },
        ]}
      />,
    );

    const grid = container.querySelector('[data-columns]');
    expect(grid).toHaveAttribute('data-columns', '3');
    expect(grid?.children[2]).toHaveTextContent('CDE');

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

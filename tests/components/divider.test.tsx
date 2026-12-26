import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { Divider } from '@/components/divider';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('Divider', () => {
  it('renders horizontal separator with label and forwards ref', () => {
    const ref = createRef<HTMLDivElement>();
    renderWithProviders(<Divider ref={ref} label="Page sections" />);
    const sep = screen.getByRole('separator');
    expect(ref.current).toBe(sep);
    expect(sep).toHaveAttribute('aria-orientation', 'horizontal');
    expect(screen.getByText('Page sections')).toBeInTheDocument();
  });

  it('supports vertical orientation without label', () => {
    renderWithProviders(<Divider orientation="vertical" label="ignored" />);
    const sep = screen.getByRole('separator');
    expect(sep).toHaveAttribute('aria-orientation', 'vertical');
    expect(screen.queryByText('ignored')).not.toBeInTheDocument();
  });

  it('passes axe in light and dark themes', async () => {
    const light = renderWithProviders(<Divider label="Section" />, { theme: 'light' });
    expect(await axe(light.container)).toHaveNoViolations();
    light.unmount();

    const dark = renderWithProviders(<Divider orientation="vertical" />, { theme: 'dark' });
    expect(await axe(dark.container)).toHaveNoViolations();
  });
});

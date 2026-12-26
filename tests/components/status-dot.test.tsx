import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { StatusDot } from '@/components/status-dot';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('StatusDot', () => {
  it('renders decorative dot as aria-hidden and labelled dot as role="img"', () => {
    const ref = createRef<HTMLSpanElement>();
    const { rerender } = renderWithProviders(<StatusDot ref={ref} tone="live" pulse />);
    expect(ref.current).toHaveAttribute('aria-hidden', 'true');
    expect(ref.current).toHaveAttribute('data-pulse', '');

    rerender(<StatusDot tone="success" size="md" label="Connected" />);
    expect(screen.getByRole('img', { name: 'Connected' })).toHaveAttribute('data-size', 'md');
  });

  it('passes axe in light and dark themes', async () => {
    const light = renderWithProviders(<StatusDot label="Live" />, { theme: 'light' });
    expect(await axe(light.container)).toHaveNoViolations();
    light.unmount();

    const dark = renderWithProviders(<StatusDot tone="warning" label="Degraded" />, { theme: 'dark' });
    expect(await axe(dark.container)).toHaveNoViolations();
  });
});

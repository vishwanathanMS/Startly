import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { Spinner } from '@/components/spinner';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('Spinner', () => {
  it('forwards ref and exposes status role when not decorative', () => {
    const ref = createRef<SVGSVGElement>();
    renderWithProviders(<Spinner ref={ref} size="lg" label="Loading widgets" />);
    const status = screen.getByRole('status', { name: 'Loading widgets' });
    expect(ref.current).toBe(status);
    expect(status).toHaveAttribute('data-size', 'lg');
  });

  it('passes axe in light and dark themes', async () => {
    const light = renderWithProviders(<Spinner label="Loading" />, { theme: 'light' });
    expect(await axe(light.container)).toHaveNoViolations();
    light.unmount();

    const dark = renderWithProviders(<Spinner label="Loading" />, { theme: 'dark' });
    expect(await axe(dark.container)).toHaveNoViolations();
  });
});

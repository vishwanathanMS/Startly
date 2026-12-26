import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { ProgressBar } from '@/components/progress-bar';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('ProgressBar', () => {
  it('exposes ARIA progressbar values and percentage readout', () => {
    const { rerender } = renderWithProviders(
      <ProgressBar value={2} max={5} label="Tasks done" showValue />,
    );
    const bar = screen.getByRole('progressbar', { name: 'Tasks done' });
    expect(bar).toHaveAttribute('aria-valuenow', '2');
    expect(bar).toHaveAttribute('aria-valuemax', '5');
    expect(screen.getByText('40%')).toBeInTheDocument();

    rerender(<ProgressBar value={0} label="Loading" indeterminate />);
    expect(screen.getByRole('progressbar', { name: 'Loading' })).not.toHaveAttribute('aria-valuenow');
  });

  it('passes axe in light and dark themes', async () => {
    const light = renderWithProviders(<ProgressBar value={50} label="Progress" />, { theme: 'light' });
    expect(await axe(light.container)).toHaveNoViolations();
    light.unmount();

    const dark = renderWithProviders(<ProgressBar value={75} label="Progress" tone="success" />, {
      theme: 'dark',
    });
    expect(await axe(dark.container)).toHaveNoViolations();
  });
});

import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { ProgressRing } from '@/components/progress-ring';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('ProgressRing', () => {
  it('forwards ref, exposes ARIA progressbar values, and renders center slot', () => {
    const ref = createRef<HTMLDivElement>();
    renderWithProviders(
      <ProgressRing ref={ref} value={15} max={25} size={100} label="Focus timer">
        <span>10:00</span>
      </ProgressRing>,
    );

    const ring = screen.getByRole('progressbar', { name: 'Focus timer' });
    expect(ref.current).toBe(ring);
    expect(ring).toHaveAttribute('aria-valuenow', '15');
    expect(ring).toHaveAttribute('aria-valuemax', '25');
    expect(screen.getByText('10:00')).toBeInTheDocument();
  });

  it('passes axe in light and dark themes', async () => {
    const ui = (
      <ProgressRing value={50} label="Timer">
        <span>12:30</span>
      </ProgressRing>
    );
    const light = renderWithProviders(ui, { theme: 'light' });
    expect(await axe(light.container)).toHaveNoViolations();
    light.unmount();

    const dark = renderWithProviders(ui, { theme: 'dark' });
    expect(await axe(dark.container)).toHaveNoViolations();
  });
});

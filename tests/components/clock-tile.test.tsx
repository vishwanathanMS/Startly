import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { ClockTile } from '@/components/clock-tile';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('ClockTile', () => {
  it('renders label, time, offset, and calls onRemove', async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLDivElement>();
    const onRemove = vi.fn();

    renderWithProviders(
      <ClockTile ref={ref} label="NYC" time="09:27 AM" offset="-3h" onRemove={onRemove} />,
    );
    expect(ref.current).toBeInTheDocument();
    expect(screen.getByText('09:27 AM')).toBeInTheDocument();
    expect(screen.getByText('-3h')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remove NYC clock' }));
    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it('passes axe in light and dark themes', async () => {
    const ui = <ClockTile label="TYO" time="11:27 PM" offset="+17h" />;
    const light = renderWithProviders(ui, { theme: 'light' });
    expect(await axe(light.container)).toHaveNoViolations();
    light.unmount();

    const dark = renderWithProviders(ui, { theme: 'dark' });
    expect(await axe(dark.container)).toHaveNoViolations();
  });
});

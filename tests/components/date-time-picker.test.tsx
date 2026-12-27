import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { DateTimePicker } from '@/components/date-time-picker';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('DateTimePicker', () => {
  it('selects calendar day, navigates months, clicks hour/minute/PM columns, and forwards ref', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const ref = createRef<HTMLDivElement>();
    const initial = new Date(2026, 11, 27, 9, 30);

    renderWithProviders(
      <DateTimePicker ref={ref} value={initial} onChange={onChange} clockFormat="12h" />,
    );

    expect(ref.current).toBeInTheDocument();
    expect(screen.getByText('December 2026')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Monday, December 28, 2026' }));
    const dayCall = onChange.mock.calls.at(-1)?.[0] as Date;
    expect(dayCall.getDate()).toBe(28);
    expect(dayCall.getHours()).toBe(9);
    expect(dayCall.getMinutes()).toBe(30);

    await user.click(screen.getByRole('button', { name: 'Next month' }));
    expect(screen.getByText('January 2027')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '07 hour' }));
    expect((onChange.mock.calls.at(-1)?.[0] as Date).getHours()).toBe(7);

    await user.click(screen.getByRole('button', { name: '45 minutes' }));
    expect((onChange.mock.calls.at(-1)?.[0] as Date).getMinutes()).toBe(45);

    await user.click(screen.getByRole('button', { name: 'PM' }));
    expect((onChange.mock.calls.at(-1)?.[0] as Date).getHours()).toBe(21);
  });

  it('passes axe in light and dark themes', async () => {
    const ui = (
      <DateTimePicker
        value={new Date(2026, 11, 27, 14, 15)}
        onChange={() => undefined}
        clockFormat="24h"
      />
    );
    const light = renderWithProviders(ui, { theme: 'light' });
    expect(await axe(light.container)).toHaveNoViolations();
    light.unmount();

    const dark = renderWithProviders(ui, { theme: 'dark' });
    expect(await axe(dark.container)).toHaveNoViolations();
  });
});

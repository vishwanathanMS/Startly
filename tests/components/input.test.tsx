import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { Input } from '@/components/input';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('Input', () => {
  it('forwards ref, renders leading/trailing slots, and handles typing', async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLInputElement>();

    renderWithProviders(
      <Input
        ref={ref}
        aria-label="Task"
        size="sm"
        invalid
        leading={<span>L</span>}
        trailing={<span>T</span>}
      />,
    );

    const input = screen.getByRole('textbox', { name: 'Task' });
    expect(ref.current).toBe(input);
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('L')).toBeInTheDocument();
    expect(screen.getByText('T')).toBeInTheDocument();

    await user.type(input, 'Review RFC');
    expect(input).toHaveValue('Review RFC');
  });

  it('passes axe in light and dark themes', async () => {
    const light = renderWithProviders(<Input aria-label="Search" placeholder="Type…" />, {
      theme: 'light',
    });
    expect(await axe(light.container)).toHaveNoViolations();
    light.unmount();

    const dark = renderWithProviders(<Input aria-label="Search" placeholder="Type…" />, {
      theme: 'dark',
    });
    expect(await axe(dark.container)).toHaveNoViolations();
  });
});

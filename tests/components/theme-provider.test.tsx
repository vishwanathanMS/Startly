import { createRef } from 'react';
import { describe, expect, it, beforeEach } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { ThemeProvider, ThemeToggle } from '@/components/theme-provider';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('ThemeProvider & ThemeToggle', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  it('forwards ref to ThemeToggle button and toggles light/dark state', async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLButtonElement>();

    renderWithProviders(<ThemeToggle ref={ref} />, { theme: 'light' });

    const btn = screen.getByRole('button', { name: /switch to dark mode/i });
    expect(ref.current).toBe(btn);
    expect(btn).toHaveAttribute('data-state', 'light');

    await user.click(btn);
    expect(btn).toHaveAttribute('data-state', 'dark');
    expect(btn).toHaveAccessibleName(/switch to light mode/i);
  });

  it('keeps scoped ThemeProvider isolated from documentElement', () => {
    document.documentElement.setAttribute('data-theme', 'light');
    renderWithProviders(
      <ThemeProvider scoped defaultMode="dark">
        <div data-testid="inside">preview</div>
      </ThemeProvider>,
    );

    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
    expect(screen.getByTestId('inside').parentElement).toHaveAttribute('data-theme', 'dark');
  });

  it('has zero axe violations in light and dark themes', async () => {
    const light = renderWithProviders(<ThemeToggle />, { theme: 'light' });
    expect(await axe(light.container)).toHaveNoViolations();
    light.unmount();

    const dark = renderWithProviders(<ThemeToggle />, { theme: 'dark' });
    expect(await axe(dark.container)).toHaveNoViolations();
  });
});

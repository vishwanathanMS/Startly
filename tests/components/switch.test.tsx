import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { Switch } from '@/components/switch';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('Switch', () => {
  it('forwards ref, exposes role="switch", and toggles via click and Space', async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLButtonElement>();
    const onChange = vi.fn();

    renderWithProviders(
      <Switch
        ref={ref}
        label="Open in new tab"
        description="Applies to Quick links"
        onCheckedChange={onChange}
      />,
    );

    const toggle = screen.getByRole('switch', { name: 'Open in new tab' });
    expect(ref.current).toBe(toggle);
    expect(toggle).toHaveAttribute('aria-checked', 'false');

    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-checked', 'true');
    expect(onChange).toHaveBeenCalledWith(true);

    await user.keyboard(' ');
    expect(toggle).toHaveAttribute('aria-checked', 'false');
    expect(onChange).toHaveBeenLastCalledWith(false);
  });

  it('passes axe in light and dark themes', async () => {
    const light = renderWithProviders(<Switch label="Greeting" defaultChecked />, { theme: 'light' });
    expect(await axe(light.container)).toHaveNoViolations();
    light.unmount();

    const dark = renderWithProviders(<Switch label="Clock pill" />, { theme: 'dark' });
    expect(await axe(dark.container)).toHaveNoViolations();
  });
});

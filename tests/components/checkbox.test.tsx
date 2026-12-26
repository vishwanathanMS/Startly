import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { Checkbox } from '@/components/checkbox';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('Checkbox', () => {
  it('forwards ref to native input, toggles, and supports indeterminate & strikethrough', async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLInputElement>();
    const onChange = vi.fn();

    const { rerender } = renderWithProviders(
      <Checkbox
        ref={ref}
        label="Prep slides"
        description="Due Friday"
        strikethroughOnCheck
        onCheckedChange={onChange}
      />,
    );

    const box = screen.getByRole('checkbox', { name: /prep slides/i });
    expect(ref.current).toBe(box);

    await user.click(box);
    expect(onChange).toHaveBeenCalledWith(true);
    expect(box).toBeChecked();
    expect(screen.getByText('Prep slides')).toHaveAttribute('data-strikethrough', '');

    rerender(<Checkbox ref={ref} checked="indeterminate" label="Select all" />);
    expect(ref.current?.indeterminate).toBe(true);
  });

  it('passes axe in light and dark themes', async () => {
    const light = renderWithProviders(<Checkbox label="Enable widget" />, { theme: 'light' });
    expect(await axe(light.container)).toHaveNoViolations();
    light.unmount();

    const dark = renderWithProviders(<Checkbox defaultChecked label="Done task" strikethroughOnCheck />, {
      theme: 'dark',
    });
    expect(await axe(dark.container)).toHaveNoViolations();
  });
});

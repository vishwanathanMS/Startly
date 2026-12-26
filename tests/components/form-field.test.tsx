import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { FormField } from '@/components/form-field';
import { Input } from '@/components/input';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('FormField', () => {
  it('links label, input, hint, and error via generated ARIA IDs and forwards refs', () => {
    const ref = createRef<HTMLDivElement>();
    renderWithProviders(
      <FormField.Root ref={ref} invalid required>
        <FormField.Label optional>Shortcut URL</FormField.Label>
        <Input placeholder="https://github.com" />
        <FormField.Hint>Adds https:// if omitted.</FormField.Hint>
        <FormField.Error>Enter a valid URL.</FormField.Error>
      </FormField.Root>,
    );

    const input = screen.getByLabelText(/shortcut url/i);
    expect(ref.current).toHaveAttribute('data-invalid', '');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toBeRequired();
    expect(screen.getByText('(optional)')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a valid URL.');
    expect(input.getAttribute('aria-describedby')).toContain(
      screen.getByText('Adds https:// if omitted.').id,
    );
  });

  it('passes axe in light and dark themes', async () => {
    const ui = (
      <FormField.Root>
        <FormField.Label>Name</FormField.Label>
        <Input placeholder="Elena" />
        <FormField.Hint>Shown in greeting.</FormField.Hint>
      </FormField.Root>
    );

    const light = renderWithProviders(ui, { theme: 'light' });
    expect(await axe(light.container)).toHaveNoViolations();
    light.unmount();

    const dark = renderWithProviders(ui, { theme: 'dark' });
    expect(await axe(dark.container)).toHaveNoViolations();
  });
});

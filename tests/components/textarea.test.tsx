import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { Textarea } from '@/components/textarea';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('Textarea', () => {
  it('forwards ref, applies mono/invalid attributes, and accepts typing', async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLTextAreaElement>();

    renderWithProviders(<Textarea ref={ref} aria-label="Scratchpad" mono invalid autoResize maxRows={8} />);

    const el = screen.getByRole('textbox', { name: 'Scratchpad' });
    expect(ref.current).toBe(el);
    expect(el).toHaveAttribute('data-mono', '');
    expect(el).toHaveAttribute('aria-invalid', 'true');

    await user.type(el, 'Quick note');
    expect(el).toHaveValue('Quick note');
  });

  it('passes axe in light and dark themes', async () => {
    const light = renderWithProviders(<Textarea aria-label="Notes" mono />, { theme: 'light' });
    expect(await axe(light.container)).toHaveNoViolations();
    light.unmount();

    const dark = renderWithProviders(<Textarea aria-label="Notes" />, { theme: 'dark' });
    expect(await axe(dark.container)).toHaveNoViolations();
  });
});

import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { Badge } from '@/components/badge';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('Badge', () => {
  it('forwards ref and sets tone, variant, and size attributes', () => {
    const ref = createRef<HTMLSpanElement>();
    renderWithProviders(
      <Badge ref={ref} tone="success" variant="outline" size="md">
        Stable
      </Badge>,
    );
    const el = screen.getByText('Stable');
    expect(ref.current).toBe(el);
    expect(el).toHaveAttribute('data-tone', 'success');
    expect(el).toHaveAttribute('data-variant', 'outline');
    expect(el).toHaveAttribute('data-size', 'md');
  });

  it('passes axe in light and dark themes', async () => {
    const ui = (
      <div>
        <Badge tone="neutral">Neutral</Badge>
        <Badge tone="accent" variant="solid">Accent</Badge>
        <Badge tone="warning" variant="outline">Warning</Badge>
        <Badge tone="danger">Danger</Badge>
      </div>
    );
    const light = renderWithProviders(ui, { theme: 'light' });
    expect(await axe(light.container)).toHaveNoViolations();
    light.unmount();

    const dark = renderWithProviders(ui, { theme: 'dark' });
    expect(await axe(dark.container)).toHaveNoViolations();
  });
});

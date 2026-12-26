import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { Link } from '@/components/link';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('Link', () => {
  it('forwards ref and adds safe external link attributes and SR hint', () => {
    const ref = createRef<HTMLAnchorElement>();
    renderWithProviders(
      <Link ref={ref} href="https://ark-ui.com" external variant="accent">
        Ark UI
      </Link>,
    );
    const anchor = screen.getByRole('link', { name: /ark ui/i });
    expect(ref.current).toBe(anchor);
    expect(anchor).toHaveAttribute('target', '_blank');
    expect(anchor).toHaveAttribute('rel', 'noopener noreferrer');
    expect(anchor).toHaveAttribute('data-variant', 'accent');
    expect(screen.getByText(/opens in new tab/i)).toBeInTheDocument();
  });

  it('supports asChild composition', () => {
    renderWithProviders(
      <Link asChild variant="muted">
        <button type="button">Clear completed</button>
      </Link>,
    );
    const el = screen.getByRole('button', { name: 'Clear completed' });
    expect(el).toHaveAttribute('data-variant', 'muted');
  });

  it('passes axe in light and dark themes', async () => {
    const ui = <Link href="https://example.com" external>Docs</Link>;
    const light = renderWithProviders(ui, { theme: 'light' });
    expect(await axe(light.container)).toHaveNoViolations();
    light.unmount();

    const dark = renderWithProviders(ui, { theme: 'dark' });
    expect(await axe(dark.container)).toHaveNoViolations();
  });
});

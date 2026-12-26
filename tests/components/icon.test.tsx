import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { Icon } from '@/components/icon';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('Icon', () => {
  it('renders decorative icon as aria-hidden and forwards ref', () => {
    const ref = createRef<SVGSVGElement>();
    const { container } = renderWithProviders(<Icon ref={ref} name="search" size={20} />);
    const svg = container.querySelector('svg');
    expect(ref.current).toBe(svg);
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveAttribute('width', '20');
    expect(svg).toHaveAttribute('height', '20');
  });

  it('exposes role="img" and aria-label when label is supplied', () => {
    renderWithProviders(<Icon name="settings" label="Open settings" />);
    expect(screen.getByRole('img', { name: 'Open settings' })).toBeInTheDocument();
  });

  it('passes axe in light and dark themes', async () => {
    const light = renderWithProviders(<Icon name="sun" label="Light theme" />, { theme: 'light' });
    expect(await axe(light.container)).toHaveNoViolations();
    light.unmount();

    const dark = renderWithProviders(<Icon name="moon" label="Dark theme" />, { theme: 'dark' });
    expect(await axe(dark.container)).toHaveNoViolations();
  });
});

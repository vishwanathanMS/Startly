import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';
import { Kbd } from '@/components/kbd';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('Kbd', () => {
  it('renders single key and grouped keys with ref forwarding', () => {
    const ref = createRef<HTMLElement>();
    const { container, rerender } = renderWithProviders(<Kbd ref={ref}>/</Kbd>);
    expect(ref.current?.tagName).toBe('KBD');
    expect(ref.current?.textContent).toBe('/');

    rerender(<Kbd keys={['Ctrl', 'K']} size="md" />);
    const kbds = container.querySelectorAll('kbd');
    expect(kbds).toHaveLength(2);
    expect(kbds[0]).toHaveAttribute('data-size', 'md');
    expect(kbds[1]?.textContent).toBe('K');
  });

  it('passes axe in light and dark themes', async () => {
    const light = renderWithProviders(<Kbd keys={['Ctrl', 'K']} />, { theme: 'light' });
    expect(await axe(light.container)).toHaveNoViolations();
    light.unmount();

    const dark = renderWithProviders(<Kbd>/</Kbd>, { theme: 'dark' });
    expect(await axe(dark.container)).toHaveNoViolations();
  });
});

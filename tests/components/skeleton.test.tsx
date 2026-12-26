import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';
import { Skeleton } from '@/components/skeleton';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('Skeleton', () => {
  it('forwards ref, renders multi-line text placeholders, and stays aria-hidden', () => {
    const ref = createRef<HTMLDivElement>();
    const { rerender } = renderWithProviders(<Skeleton ref={ref} lines={3} />);
    expect(ref.current).toHaveAttribute('aria-hidden', 'true');
    expect(ref.current?.querySelectorAll('span')).toHaveLength(3);

    rerender(<Skeleton ref={ref} shape="rect" width={200} height={80} />);
    expect(ref.current?.style.width).toBe('200px');
    expect(ref.current?.style.height).toBe('80px');
  });

  it('passes axe in light and dark themes', async () => {
    const light = renderWithProviders(<Skeleton lines={2} />, { theme: 'light' });
    expect(await axe(light.container)).toHaveNoViolations();
    light.unmount();

    const dark = renderWithProviders(<Skeleton shape="circle" width={40} height={40} />, { theme: 'dark' });
    expect(await axe(dark.container)).toHaveNoViolations();
  });
});

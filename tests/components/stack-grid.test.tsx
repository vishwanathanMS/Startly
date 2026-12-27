import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { SectionHeader } from '@/components/section-header';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('SectionHeader', () => {
  it('renders title, mono meta, and actions while forwarding ref', () => {
    const ref = createRef<HTMLDivElement>();
    renderWithProviders(
      <SectionHeader ref={ref} title="Quick links" meta="7 pinned" actions={<button type="button">Add</button>} />,
    );
    expect(ref.current).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Quick links' })).toBeInTheDocument();
    expect(screen.getByText('7 pinned')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add' })).toBeInTheDocument();
  });

  it('passes axe in light and dark themes', async () => {
    const ui = <SectionHeader title="Quick tasks" meta="2 of 3 done" />;
    const light = renderWithProviders(ui, { theme: 'light' });
    expect(await axe(light.container)).toHaveNoViolations();
    light.unmount();

    const dark = renderWithProviders(ui, { theme: 'dark' });
    expect(await axe(dark.container)).toHaveNoViolations();
  });
});

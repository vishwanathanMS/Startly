import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { EmptyState } from '@/components/empty-state';
import { Button } from '@/components/button';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('EmptyState', () => {
  it('forwards ref and renders title, description, action, and compact attr', () => {
    const ref = createRef<HTMLDivElement>();
    renderWithProviders(
      <EmptyState
        ref={ref}
        compact
        title="No widgets turned on"
        description="Choose widgets in Settings."
        action={<Button>Choose widgets</Button>}
      />,
    );
    expect(ref.current).toHaveAttribute('data-compact', '');
    expect(screen.getByText('No widgets turned on')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Choose widgets' })).toBeInTheDocument();
  });

  it('passes axe in light and dark themes', async () => {
    const ui = <EmptyState title="Empty" description="Nothing here yet." />;
    const light = renderWithProviders(ui, { theme: 'light' });
    expect(await axe(light.container)).toHaveNoViolations();
    light.unmount();

    const dark = renderWithProviders(ui, { theme: 'dark' });
    expect(await axe(dark.container)).toHaveNoViolations();
  });
});

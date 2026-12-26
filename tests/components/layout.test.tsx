import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { Grid, Stack } from '@/components/layout';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('Stack & Grid', () => {
  it('forwards refs and applies tokenized layout attributes', () => {
    const sRef = createRef<HTMLDivElement>();
    const gRef = createRef<HTMLDivElement>();

    renderWithProviders(
      <div>
        <Stack ref={sRef} direction="row" gap={4} justify="between" align="center" wrap>
          <span>A</span>
          <span>B</span>
        </Stack>
        <Grid ref={gRef} columns="auto-fit" minItemWidth="160px" gap={2}>
          <span>1</span>
          <span>2</span>
        </Grid>
      </div>,
    );

    expect(sRef.current).toHaveAttribute('data-direction', 'row');
    expect(sRef.current).toHaveAttribute('data-gap', '4');
    expect(sRef.current).toHaveAttribute('data-wrap', '');
    expect(gRef.current?.style.gridTemplateColumns).toBe('repeat(auto-fit, minmax(160px, 1fr))');
    expect(screen.getByText('A')).toBeInTheDocument();
  });

  it('passes axe in light and dark themes', async () => {
    const ui = (
      <Stack>
        <Grid columns={2}>
          <div>One</div>
          <div>Two</div>
        </Grid>
      </Stack>
    );
    const light = renderWithProviders(ui, { theme: 'light' });
    expect(await axe(light.container)).toHaveNoViolations();
    light.unmount();

    const dark = renderWithProviders(ui, { theme: 'dark' });
    expect(await axe(dark.container)).toHaveNoViolations();
  });
});

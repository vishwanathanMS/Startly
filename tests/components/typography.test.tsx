import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { Heading, Meta, Text } from '@/components/typography';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('Typography (Heading, Text, Meta)', () => {
  it('forwards refs and decouples Heading tag from visual size and font', () => {
    const hRef = createRef<HTMLHeadingElement>();
    const tRef = createRef<HTMLElement>();
    const mRef = createRef<HTMLElement>();

    renderWithProviders(
      <div>
        <Heading ref={hRef} as="h3" size="display" tone="muted">
          Good morning
        </Heading>
        <Text ref={tRef} size="sm" weight="medium" tone="accent" truncate>
          Saved locally
        </Text>
        <Meta ref={mRef} as="time" size="sm" uppercase>
          dec 26
        </Meta>
      </div>,
    );

    const heading = screen.getByRole('heading', { level: 3, name: 'Good morning' });
    expect(hRef.current).toBe(heading);
    expect(heading).toHaveAttribute('data-size', 'display');
    expect(heading).toHaveAttribute('data-font', 'display');
    expect(heading).toHaveAttribute('data-tone', 'muted');

    expect(tRef.current?.tagName).toBe('P');
    expect(tRef.current).toHaveAttribute('data-truncate', '');
    expect(tRef.current).toHaveAttribute('data-tone', 'accent');

    expect(mRef.current?.tagName).toBe('TIME');
    expect(mRef.current).toHaveAttribute('data-uppercase', '');
  });

  it('passes axe in light and dark themes', async () => {
    const ui = (
      <div>
        <Meta uppercase>Thursday, Dec 26</Meta>
        <Heading as="h1" size="display">
          Startly
        </Heading>
        <Text tone="muted">Editorial utility</Text>
      </div>
    );

    const light = renderWithProviders(ui, { theme: 'light' });
    expect(await axe(light.container)).toHaveNoViolations();
    light.unmount();

    const dark = renderWithProviders(ui, { theme: 'dark' });
    expect(await axe(dark.container)).toHaveNoViolations();
  });
});

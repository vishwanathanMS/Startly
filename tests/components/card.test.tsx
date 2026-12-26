import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { Card } from '@/components/card';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('Card', () => {
  it('renders composite slots, semantic element, variant, and highlighted state', () => {
    const ref = createRef<HTMLElement>();
    renderWithProviders(
      <Card.Root ref={ref} as="article" variant="dashed" highlighted>
        <Card.Header>Header</Card.Header>
        <Card.Body>Body</Card.Body>
        <Card.Footer>Footer</Card.Footer>
      </Card.Root>,
    );

    expect(ref.current?.tagName).toBe('ARTICLE');
    expect(ref.current).toHaveAttribute('data-variant', 'dashed');
    expect(ref.current).toHaveAttribute('data-highlighted', '');
    expect(screen.getByText('Header')).toBeInTheDocument();
    expect(screen.getByText('Body')).toBeInTheDocument();
    expect(screen.getByText('Footer')).toBeInTheDocument();
  });

  it('passes axe in light and dark themes', async () => {
    const ui = (
      <Card.Root>
        <Card.Header>Title</Card.Header>
        <Card.Body>Content</Card.Body>
      </Card.Root>
    );
    const light = renderWithProviders(ui, { theme: 'light' });
    expect(await axe(light.container)).toHaveNoViolations();
    light.unmount();

    const dark = renderWithProviders(ui, { theme: 'dark' });
    expect(await axe(dark.container)).toHaveNoViolations();
  });
});

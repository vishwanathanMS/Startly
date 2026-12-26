import { describe, expect, it } from 'vitest';
import { Route, Routes } from 'react-router-dom';
import { fireEvent, screen } from '@testing-library/react';
import ShowcaseLayout from '@/showcase/ShowcaseLayout';
import { componentDocs } from '@/showcase/registry';
import { COMPONENT_PREVIEWS } from '@/showcase/previews';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('ShowcaseLayout live previews', () => {
  it('registers a real preview entry for every documented component slug', () => {
    const missing = componentDocs
      .map((doc) => doc.slug)
      .filter((slug) => !COMPONENT_PREVIEWS[slug]);
    expect(missing).toEqual([]);
  });

  it('renders actual component preview (Accordion), usage CodeBlock, and scoped theme switch', () => {
    renderWithProviders(
      <Routes>
        <Route path="/components/*" element={<ShowcaseLayout />} />
      </Routes>,
      { route: '/components/accordion' },
    );

    // Real Accordion trigger renders instead of generic Button/Badge placeholder
    expect(screen.getByRole('button', { name: /why zero third-party ui libraries/i })).toBeInTheDocument();
    expect(screen.getByText('Accordion.tsx')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Accessibility' })).toBeInTheDocument();

    // Scoped Light/Dark preview toggle switches data-theme on preview wrapper
    const previewDark = screen.getByRole('radio', { name: 'Dark' });
    fireEvent.click(previewDark);
    expect(document.querySelector('[data-theme="dark"]')).not.toBeNull();
  });

  it('renders live interactive previews across non-trivial components', () => {
    const slugs = ['typography', 'icon', 'select', 'tabs', 'table', 'progress-ring', 'link-tile'];
    for (const slug of slugs) {
      const { unmount } = renderWithProviders(
        <Routes>
          <Route path="/components/*" element={<ShowcaseLayout />} />
        </Routes>,
        { route: `/components/${slug}` },
      );
      expect(screen.getByRole('heading', { name: 'Usage' })).toBeInTheDocument();
      unmount();
    }
  });
});

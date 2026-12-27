import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { LinkTile } from '@/components/link-tile';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('LinkTile', () => {
  it('renders link without URL subtitle, tries site favicon first, and falls back on error', () => {
    const ref = createRef<HTMLElement>();
    const { container, rerender } = renderWithProviders(
      <LinkTile
        ref={ref}
        name="GitHub"
        url="https://www.github.com/vishwanathanMS"
        icon={{ kind: 'favicon', value: 'fallback-missing' }}
        openInNewTab
      />,
    );

    const anchor = screen.getByRole('link', { name: /github/i });
    expect(anchor).toHaveAttribute('target', '_blank');
    expect(anchor).toHaveAttribute('rel', 'noopener noreferrer');
    expect(screen.queryByText('github.com')).not.toBeInTheDocument();

    const img = container.querySelector('img');
    expect(img).toHaveAttribute('src', 'https://www.github.com/favicon.ico');

    fireEvent.error(img!);
    expect(screen.getByText('G')).toBeInTheDocument();

    rerender(
      <LinkTile
        name="Notion"
        url="notion.so"
        icon={{ kind: 'lucide', value: 'nonexistent-icon' }}
      />,
    );
    expect(screen.getByText('N')).toBeInTheDocument();
  });

  it('renders dashed add button variant', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    renderWithProviders(
      <LinkTile
        variant="add"
        name="Add shortcut"
        url=""
        icon={{ kind: 'lucide', value: 'plus' }}
        onClick={onClick}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Add shortcut' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('passes axe in light and dark themes', async () => {
    const ui = (
      <LinkTile name="Linear" url="https://linear.app" icon={{ kind: 'emoji', value: '⚡' }} />
    );
    const light = renderWithProviders(ui, { theme: 'light' });
    expect(await axe(light.container)).toHaveNoViolations();
    light.unmount();

    const dark = renderWithProviders(ui, { theme: 'dark' });
    expect(await axe(dark.container)).toHaveNoViolations();
  });
});

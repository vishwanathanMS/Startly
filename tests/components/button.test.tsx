import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('Button', () => {
  it('forwards ref, defaults type="button", and handles clicks', async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLButtonElement>();
    const onClick = vi.fn();

    renderWithProviders(
      <Button ref={ref} variant="primary" size="sm" onClick={onClick}>
        Add task
      </Button>,
    );

    const btn = screen.getByRole('button', { name: 'Add task' });
    expect(ref.current).toBe(btn);
    expect(btn).toHaveAttribute('type', 'button');
    expect(btn).toHaveAttribute('data-variant', 'primary');
    expect(btn).toHaveAttribute('data-size', 'sm');

    await user.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('shows Spinner, sets aria-busy, and blocks clicks while loading', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    renderWithProviders(
      <Button variant="danger" loading onClick={onClick}>
        Reset
      </Button>,
    );

    const btn = screen.getByRole('button', { name: 'Reset' });
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute('aria-busy', 'true');
    expect(btn.querySelector('svg')).toBeInTheDocument();

    await user.click(btn);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('supports iconOnly square/round geometry and active aria-pressed', () => {
    renderWithProviders(
      <Button iconOnly shape="round" variant="ghost" active aria-label="Settings">
        <Icon name="settings" />
      </Button>,
    );

    const btn = screen.getByRole('button', { name: 'Settings' });
    expect(btn).toHaveAttribute('data-icon-only', '');
    expect(btn).toHaveAttribute('data-shape', 'round');
    expect(btn).toHaveAttribute('aria-pressed', 'true');
  });

  it('supports asChild composition and forwards ref to child', () => {
    const ref = createRef<HTMLAnchorElement>();
    renderWithProviders(
      <Button asChild variant="secondary">
        <a ref={ref} href="#/components">
          Components
        </a>
      </Button>,
    );

    const link = screen.getByRole('link', { name: 'Components' });
    expect(ref.current).toBe(link);
    expect(link).toHaveAttribute('data-variant', 'secondary');
  });

  it('passes axe in light and dark themes across variants', async () => {
    const ui = (
      <div>
        <Button variant="primary">Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="danger">Danger</Button>
        <Button iconOnly aria-label="Search">
          <Icon name="search" />
        </Button>
      </div>
    );

    const light = renderWithProviders(ui, { theme: 'light' });
    expect(await axe(light.container)).toHaveNoViolations();
    light.unmount();

    const dark = renderWithProviders(ui, { theme: 'dark' });
    expect(await axe(dark.container)).toHaveNoViolations();
  });
});

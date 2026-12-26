import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { Banner } from '@/components/banner';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('Banner', () => {
  it('maps info/success to status and warning/danger to alert, and handles close', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    renderWithProviders(
      <div>
        <Banner.Root tone="info">
          <Banner.Content>
            <Banner.Title>Synced</Banner.Title>
          </Banner.Content>
        </Banner.Root>
        <Banner.Root tone="warning">
          <Banner.Icon />
          <Banner.Content>
            <Banner.Title>Storage unavailable</Banner.Title>
            <Banner.Description>Using memory fallback.</Banner.Description>
          </Banner.Content>
          <Banner.Close onClick={onClose} />
        </Banner.Root>
      </div>,
    );

    expect(screen.getByRole('status')).toHaveTextContent('Synced');
    expect(screen.getByRole('alert')).toHaveTextContent('Storage unavailable');

    await user.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('passes axe in light and dark themes', async () => {
    const ui = (
      <Banner.Root tone="warning">
        <Banner.Icon />
        <Banner.Content>
          <Banner.Title>Heads up</Banner.Title>
        </Banner.Content>
      </Banner.Root>
    );
    const light = renderWithProviders(ui, { theme: 'light' });
    expect(await axe(light.container)).toHaveNoViolations();
    light.unmount();

    const dark = renderWithProviders(ui, { theme: 'dark' });
    expect(await axe(dark.container)).toHaveNoViolations();
  });
});

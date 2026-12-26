import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { SegmentedControl } from '@/components/segmented-control';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('SegmentedControl', () => {
  it('forwards refs and supports arrow-key navigation skipping disabled segments', async () => {
    const user = userEvent.setup();
    const rootRef = createRef<HTMLDivElement>();
    const onChange = vi.fn();

    renderWithProviders(
      <SegmentedControl.Root
        ref={rootRef}
        defaultValue="google"
        onChange={onChange}
        aria-label="Search engine"
      >
        <SegmentedControl.Item value="google">Google</SegmentedControl.Item>
        <SegmentedControl.Item value="bing" disabled>
          Bing
        </SegmentedControl.Item>
        <SegmentedControl.Item value="github">GitHub</SegmentedControl.Item>
      </SegmentedControl.Root>,
    );

    expect(rootRef.current).toHaveAttribute('role', 'radiogroup');
    const google = screen.getByRole('radio', { name: 'Google' });
    const github = screen.getByRole('radio', { name: 'GitHub' });

    google.focus();
    await user.keyboard('{ArrowRight}');
    expect(github).toHaveFocus();
    expect(github).toHaveAttribute('aria-checked', 'true');
    expect(onChange).toHaveBeenCalledWith('github');

    await user.keyboard('{ArrowLeft}');
    expect(google).toHaveFocus();
    expect(onChange).toHaveBeenLastCalledWith('google');
  });

  it('passes axe in light and dark themes', async () => {
    const ui = (
      <SegmentedControl.Root defaultValue="light" aria-label="Theme mode">
        <SegmentedControl.Item value="light">Light</SegmentedControl.Item>
        <SegmentedControl.Item value="dark">Dark</SegmentedControl.Item>
      </SegmentedControl.Root>
    );

    const light = renderWithProviders(ui, { theme: 'light' });
    expect(await axe(light.container)).toHaveNoViolations();
    light.unmount();

    const dark = renderWithProviders(ui, { theme: 'dark' });
    expect(await axe(dark.container)).toHaveNoViolations();
  });
});

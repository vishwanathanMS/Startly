import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { CodeBlock } from '@/components/code-block';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('CodeBlock', () => {
  it('renders snippet metadata and copies to clipboard', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    renderWithProviders(<CodeBlock title="Button.tsx" language="tsx" code="<Button />" />);
    expect(screen.getByText('Button.tsx')).toBeInTheDocument();
    expect(screen.getByText('<Button />')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Copy code' }));
    expect(writeText).toHaveBeenCalledWith('<Button />');
    expect(screen.getByRole('button', { name: 'Copied' })).toBeInTheDocument();
  });

  it('passes axe in light and dark themes', async () => {
    const ui = <CodeBlock code="const x = 1;" language="ts" />;
    const light = renderWithProviders(ui, { theme: 'light' });
    expect(await axe(light.container)).toHaveNoViolations();
    light.unmount();

    const dark = renderWithProviders(ui, { theme: 'dark' });
    expect(await axe(dark.container)).toHaveNoViolations();
  });
});

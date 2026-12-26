import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { SearchInput } from '@/components/search-input';
import { renderWithProviders } from '../utils/renderWithProviders';

describe('SearchInput', () => {
  it('hides kbdHint while focused/filled, clears value, and calls onSubmitClick', async () => {
    const user = userEvent.setup();
    const onClear = vi.fn();
    const onSubmit = vi.fn();

    renderWithProviders(
      <SearchInput
        aria-label="Search"
        kbdHint="/"
        clearable
        onClear={onClear}
        submitLabel="Search"
        onSubmitClick={onSubmit}
      />,
    );

    expect(screen.getByText('/')).toBeInTheDocument();
    const input = screen.getByRole('searchbox', { name: 'Search' });

    await user.type(input, 'startly');
    expect(screen.queryByText('/')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Search' }));
    expect(onSubmit).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(input).toHaveValue('');
    expect(input).toHaveFocus();
  });

  it('passes axe in light and dark themes', async () => {
    const ui = <SearchInput aria-label="Web search" kbdHint="/" submitLabel="Search" />;
    const light = renderWithProviders(ui, { theme: 'light' });
    expect(await axe(light.container)).toHaveNoViolations();
    light.unmount();

    const dark = renderWithProviders(ui, { theme: 'dark' });
    expect(await axe(dark.container)).toHaveNoViolations();
  });
});

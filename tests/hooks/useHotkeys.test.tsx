import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useHotkeys } from '@/hooks/useHotkeys';

function HotkeyHarness({ onSearch, onPalette }: { onSearch: () => void; onPalette: () => void }) {
  useHotkeys([
    { combo: '/', handler: onSearch },
    { combo: 'mod+k', handler: onPalette },
  ]);
  return <input aria-label="Editor" />;
}

describe('useHotkeys', () => {
  it('triggers single-key shortcuts outside inputs and ignores them inside inputs', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    const onPalette = vi.fn();

    render(<HotkeyHarness onSearch={onSearch} onPalette={onPalette} />);

    await user.keyboard('/');
    expect(onSearch).toHaveBeenCalledTimes(1);

    const input = screen.getByRole('textbox', { name: 'Editor' });
    await user.click(input);
    await user.keyboard('/');
    expect(onSearch).toHaveBeenCalledTimes(1);

    await user.keyboard('{Control>}k{/Control}');
    expect(onPalette).toHaveBeenCalledTimes(1);
  });
});

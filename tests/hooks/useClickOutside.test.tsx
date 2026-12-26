import { useRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useClickOutside } from '@/hooks/useClickOutside';

function OutsideHarness({ onOutside }: { onOutside: () => void }) {
  const boxRef = useRef<HTMLDivElement>(null);
  useClickOutside([boxRef], onOutside);
  return (
    <div>
      <div ref={boxRef}>
        <button type="button">Inside</button>
      </div>
      <button type="button">Outside</button>
    </div>
  );
}

describe('useClickOutside', () => {
  it('fires only when clicking outside referenced elements', async () => {
    const user = userEvent.setup();
    const onOutside = vi.fn();
    render(<OutsideHarness onOutside={onOutside} />);

    await user.click(screen.getByRole('button', { name: 'Inside' }));
    expect(onOutside).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Outside' }));
    expect(onOutside).toHaveBeenCalledTimes(1);
  });
});

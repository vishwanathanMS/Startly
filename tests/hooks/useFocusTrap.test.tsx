import { useRef } from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useFocusTrap } from '@/hooks/useFocusTrap';

function TrapHarness({ active }: { active: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, active);
  return (
    <div ref={ref}>
      <button type="button">First</button>
      <button type="button">Last</button>
    </div>
  );
}

describe('useFocusTrap', () => {
  it('moves focus inside container when active and cycles Tab at edges', async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <>
        <button type="button">Outside</button>
        <TrapHarness active={false} />
      </>,
    );

    const outside = screen.getByRole('button', { name: 'Outside' });
    outside.focus();

    rerender(
      <>
        <button type="button">Outside</button>
        <TrapHarness active />
      </>,
    );

    const first = screen.getByRole('button', { name: 'First' });
    expect(first).toHaveFocus();

    await user.tab({ shift: true });
    expect(screen.getByRole('button', { name: 'Last' })).toHaveFocus();

    await user.tab();
    expect(first).toHaveFocus();
  });
});

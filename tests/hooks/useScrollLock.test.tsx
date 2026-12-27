import { afterEach, describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { useScrollLock } from '@/hooks/useScrollLock';

function LockHarness({ active }: { active: boolean }) {
  useScrollLock(active);
  return null;
}

function mockViewportWidth(innerWidth: number, clientWidth: number) {
  Object.defineProperty(window, 'innerWidth', {
    configurable: true,
    writable: true,
    value: innerWidth,
  });
  Object.defineProperty(document.documentElement, 'clientWidth', {
    configurable: true,
    writable: true,
    value: clientWidth,
  });
}

describe('useScrollLock', () => {
  const initialInnerWidth = window.innerWidth;
  const initialClientWidth = document.documentElement.clientWidth;

  afterEach(() => {
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
    mockViewportWidth(initialInnerWidth, initialClientWidth);
  });

  it('locks body overflow, compensates for scrollbar width, and restores prior styles', () => {
    mockViewportWidth(1280, 1265);
    document.body.style.overflow = 'auto';
    document.body.style.paddingRight = '8px';

    const { rerender } = render(<LockHarness active={false} />);
    expect(document.body.style.overflow).toBe('auto');
    expect(document.body.style.paddingRight).toBe('8px');

    rerender(<LockHarness active />);
    expect(document.body.style.overflow).toBe('hidden');
    expect(document.body.style.paddingRight).toBe('23px');

    rerender(<LockHarness active={false} />);
    expect(document.body.style.overflow).toBe('auto');
    expect(document.body.style.paddingRight).toBe('8px');
  });

  it('does not add padding-right when no scrollbar is present', () => {
    mockViewportWidth(1280, 1280);

    const { unmount } = render(<LockHarness active />);
    expect(document.body.style.overflow).toBe('hidden');
    expect(document.body.style.paddingRight).toBe('');

    unmount();
    expect(document.body.style.overflow).toBe('');
    expect(document.body.style.paddingRight).toBe('');
  });

  it('reference-counts nested locks and unlocks only when the last overlay closes', () => {
    mockViewportWidth(1280, 1265);

    const { rerender } = render(
      <>
        <LockHarness active />
        <LockHarness active={false} />
      </>,
    );
    expect(document.body.style.overflow).toBe('hidden');
    expect(document.body.style.paddingRight).toBe('15px');

    rerender(
      <>
        <LockHarness active />
        <LockHarness active />
      </>,
    );
    expect(document.body.style.overflow).toBe('hidden');
    expect(document.body.style.paddingRight).toBe('15px');

    // Closing the first overlay while the second remains open keeps body locked
    rerender(
      <>
        <LockHarness active={false} />
        <LockHarness active />
      </>,
    );
    expect(document.body.style.overflow).toBe('hidden');
    expect(document.body.style.paddingRight).toBe('15px');

    // Closing the last overlay restores body styles
    rerender(
      <>
        <LockHarness active={false} />
        <LockHarness active={false} />
      </>,
    );
    expect(document.body.style.overflow).toBe('');
    expect(document.body.style.paddingRight).toBe('');
  });
});

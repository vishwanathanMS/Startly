import { describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useTour, type TourStep } from '@/hooks/useTour';

describe('useTour', () => {
  it('filters disabled steps, skips wait steps on prev, and tracks progress accurately', () => {
    const steps: TourStep[] = [
      { id: 'welcome', type: 'dialog', title: 'Welcome' },
      { id: 'hidden', type: 'dialog', title: 'Hidden', enabled: () => false },
      { id: 'wait-step', type: 'wait' },
      { id: 'done', type: 'floating', title: 'Done' },
    ];

    const { result } = renderHook(() => useTour({ steps }));
    act(() => result.current.start());

    expect(result.current.totalSteps).toBe(2);
    expect(result.current.getProgressText()).toBe('1 of 2');
    expect(result.current.getProgressPercent()).toBe(50);

    act(() => result.current.next());
    expect(result.current.step?.id).toBe('wait-step');

    act(() => result.current.next());
    expect(result.current.step?.id).toBe('done');
    expect(result.current.getProgressText()).toBe('2 of 2');

    act(() => result.current.prev());
    expect(result.current.step?.id).toBe('welcome');

    act(() => result.current.skip());
    expect(result.current.status).toBe('skipped');
    expect(result.current.open).toBe(false);
  });

  it('runs step effects and executes cleanup on step exit', () => {
    const cleanup = vi.fn();
    const steps: TourStep[] = [
      {
        id: 's1',
        type: 'dialog',
        title: 'One',
        effect: () => cleanup,
      },
      { id: 's2', type: 'dialog', title: 'Two' },
    ];

    const { result } = renderHook(() => useTour({ steps }));
    act(() => result.current.start());
    expect(cleanup).not.toHaveBeenCalled();

    act(() => result.current.next());
    expect(cleanup).toHaveBeenCalledTimes(1);
  });

  it('throws when calling show() inside a wait step', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const steps: TourStep[] = [
      {
        id: 'w',
        type: 'wait',
        effect: ({ show }) => {
          expect(() => show()).toThrow(/cannot be called inside a "wait" step/i);
        },
      },
    ];

    const { result } = renderHook(() => useTour({ steps }));
    act(() => result.current.start());
    spy.mockRestore();
  });

  it('sets status to not-found after targetTimeout expires', () => {
    vi.useFakeTimers();
    const onStatusChange = vi.fn();
    const steps: TourStep[] = [
      {
        id: 'missing',
        type: 'tooltip',
        title: 'Missing',
        target: () => null,
      },
    ];

    const { result } = renderHook(() =>
      useTour({ steps, targetTimeout: 500, onStatusChange }),
    );
    act(() => result.current.start());
    expect(result.current.status).toBe('running');

    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(result.current.status).toBe('not-found');
    expect(onStatusChange).toHaveBeenCalledWith({ status: 'not-found', stepId: 'missing' });
    vi.useRealTimers();
  });
});

import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useFocusTimer } from '@/hooks/useFocusTimer';
import { useFocusStore } from '@/stores/focus.store';

describe('useFocusTimer', () => {
  beforeEach(() => {
    useFocusStore.getState().resetAll();
  });

  it('tracks countdown via absolute endsAt timestamp, pauses, resumes, and completes', () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useFocusTimer(15));

    expect(result.current.status).toBe('idle');
    act(() => result.current.start(15));
    expect(result.current.status).toBe('running');
    expect(result.current.plannedSec).toBe(900);

    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(result.current.elapsedSec).toBe(60);
    expect(result.current.remainingSec).toBe(840);

    act(() => result.current.pause());
    expect(result.current.status).toBe('paused');

    act(() => result.current.resume());
    expect(result.current.status).toBe('running');

    act(() => {
      vi.advanceTimersByTime(840_000);
    });
    expect(result.current.status).toBe('idle');
    expect(useFocusStore.getState().sessions).toHaveLength(1);
    expect(useFocusStore.getState().sessions[0]?.status).toBe('completed');

    vi.useRealTimers();
  });
});

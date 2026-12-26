import { describe, expect, it, vi } from 'vitest';
import { emitEvent, onEvent } from '@/lib/events';

describe('events', () => {
  it('subscribes, emits typed payloads, and unsubscribes cleanly', () => {
    const listener = vi.fn();
    const unsubscribe = onEvent('tasks:added', listener);

    emitEvent('tasks:added', { id: 't1', title: 'Write tests' });
    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener).toHaveBeenCalledWith({ id: 't1', title: 'Write tests' });

    unsubscribe();
    emitEvent('tasks:added', { id: 't2', title: 'Ship v2' });
    expect(listener).toHaveBeenCalledTimes(1);
  });
});

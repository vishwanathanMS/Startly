import { describe, expect, it, vi } from 'vitest';
import { createLocalStorageAdapter } from '@/lib/storage';

describe('LocalStorageAdapter', () => {
  it('stores, reads, and removes values', () => {
    const adapter = createLocalStorageAdapter();
    adapter.set('startly:v2:test', 'hello');
    expect(adapter.get('startly:v2:test')).toBe('hello');
    adapter.remove('startly:v2:test');
    expect(adapter.get('startly:v2:test')).toBeNull();
  });

  it('degrades gracefully to in-memory storage when localStorage throws', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    });

    const adapter = createLocalStorageAdapter();
    adapter.set('startly:v2:fallback', 'saved-in-mem');
    expect(adapter.isDegraded()).toBe(true);
    expect(adapter.get('startly:v2:fallback')).toBe('saved-in-mem');

    spy.mockRestore();
  });
});

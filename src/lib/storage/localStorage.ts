import type { StorageAdapter } from './adapter';

/**
 * Creates a StorageAdapter backed by window.localStorage with graceful
 * in-memory fallback if storage is unavailable or exceeds quota.
 */
export function createLocalStorageAdapter(): StorageAdapter {
  const memoryFallback = new Map<string, string>();
  let degraded = false;

  const isAvailable = (): boolean => {
    try {
      return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
    } catch {
      return false;
    }
  };

  return {
    get(key) {
      if (isAvailable() && !degraded) {
        try {
          return window.localStorage.getItem(key);
        } catch {
          degraded = true;
        }
      }
      return memoryFallback.get(key) ?? null;
    },
    set(key, value) {
      memoryFallback.set(key, value);
      if (isAvailable() && !degraded) {
        try {
          window.localStorage.setItem(key, value);
        } catch {
          degraded = true;
        }
      }
    },
    remove(key) {
      memoryFallback.delete(key);
      if (isAvailable() && !degraded) {
        try {
          window.localStorage.removeItem(key);
        } catch {
          degraded = true;
        }
      }
    },
    subscribe(key, listener) {
      if (typeof window === 'undefined') return () => undefined;
      const onStorage = (event: StorageEvent) => {
        if (event.key === key) {
          listener(event.newValue);
        }
      };
      window.addEventListener('storage', onStorage);
      return () => window.removeEventListener('storage', onStorage);
    },
    isDegraded() {
      return degraded || !isAvailable();
    },
  };
}

export const localStorageAdapter = createLocalStorageAdapter();

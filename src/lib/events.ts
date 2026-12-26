/** Indicates the typed event payload map used for cross-feature Startly signals. */
export interface StartlyEventMap {
  /** Indicates a new task was added to QuickTasks. */
  'tasks:added': { id: string; title: string };
  /** Indicates the active theme changed. */
  'theme:changed': { theme: 'light' | 'dark' };
  /** Indicates a focus session completed. */
  'focus:completed': { sessionId: string; elapsedSec: number };
  /** Indicates the Tour ended. */
  'tour:finished': { status: 'completed' | 'skipped' | 'dismissed' | 'not-found' };
}

type Listener<T> = (payload: T) => void;

const listeners = new Map<keyof StartlyEventMap, Set<Listener<unknown>>>();

/**
 * Subscribes a listener to a typed Startly application event.
 */
export function onEvent<K extends keyof StartlyEventMap>(
  event: K,
  listener: Listener<StartlyEventMap[K]>,
): () => void {
  const existing = listeners.get(event) ?? new Set<Listener<unknown>>();
  existing.add(listener as Listener<unknown>);
  listeners.set(event, existing);

  return () => {
    existing.delete(listener as Listener<unknown>);
  };
}

/**
 * Emits a typed Startly application event to all registered listeners.
 */
export function emitEvent<K extends keyof StartlyEventMap>(
  event: K,
  payload: StartlyEventMap[K],
): void {
  const registered = listeners.get(event);
  if (!registered) return;
  for (const listener of registered) {
    listener(payload);
  }
}

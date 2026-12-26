import { useEffect } from 'react';

/**
 * Invokes a handler whenever a pointer-down occurs outside all provided refs.
 */
export function useClickOutside(
  refs: React.RefObject<HTMLElement | null>[],
  handler: (event: MouseEvent | TouchEvent) => void,
  enabled = true,
  options?: { ignoreSelector?: string },
): void {
  const ignoreSelector = options?.ignoreSelector;

  useEffect(() => {
    if (!enabled) return;

    const listener = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (
        ignoreSelector &&
        target instanceof Element &&
        target.closest(ignoreSelector)
      ) {
        return;
      }
      const inside = refs.some((ref) => ref.current?.contains(target));
      if (!inside) {
        handler(event);
      }
    };

    document.addEventListener('mousedown', listener);
    document.addEventListener('touchstart', listener);

    return () => {
      document.removeEventListener('mousedown', listener);
      document.removeEventListener('touchstart', listener);
    };
  }, [enabled, handler, ignoreSelector, refs]);
}

import { useEffect } from 'react';

/** Indicates a single keyboard shortcut binding handled by useHotkeys. */
export interface HotkeyBinding {
  /** Indicates the key combo (e.g., 'mod+k', '/', 'd', 'Escape', 'mod+,'). */
  combo: string;
  /** Indicates the callback invoked when the shortcut matches. */
  handler: (event: KeyboardEvent) => void;
  /** Indicates whether default browser action is prevented. @default true */
  preventDefault?: boolean;
  /** Indicates whether the shortcut still triggers inside editable fields. @default false */
  allowInInput?: boolean;
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  return target.isContentEditable;
}

function matchesCombo(event: KeyboardEvent, combo: string): boolean {
  const parts = combo
    .toLowerCase()
    .split('+')
    .map((p) => p.trim());
  const key = parts[parts.length - 1];
  const needsMod = parts.includes('mod') || parts.includes('ctrl') || parts.includes('meta');
  const needsShift = parts.includes('shift');
  const needsAlt = parts.includes('alt');

  const hasMod = event.ctrlKey || event.metaKey;
  if (needsMod !== hasMod) return false;
  if (needsShift !== event.shiftKey) return false;
  if (needsAlt !== event.altKey) return false;

  return event.key.toLowerCase() === key;
}

/**
 * Registers global keyboard shortcuts while ignoring single-key combos inside inputs.
 */
export function useHotkeys(bindings: HotkeyBinding[], enabled = true): void {
  useEffect(() => {
    if (!enabled || bindings.length === 0) return;

    const onKeyDown = (event: KeyboardEvent) => {
      for (const binding of bindings) {
        if (!binding.allowInInput && isEditableTarget(event.target)) {
          const hasModifier = event.ctrlKey || event.metaKey || event.altKey;
          if (!hasModifier && event.key !== 'Escape') continue;
        }
        if (matchesCombo(event, binding.combo)) {
          if (binding.preventDefault !== false) {
            event.preventDefault();
          }
          binding.handler(event);
          return;
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [bindings, enabled]);
}

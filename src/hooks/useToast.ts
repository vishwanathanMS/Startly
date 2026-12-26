import { createContext, useContext } from 'react';

/** Indicates the semantic severity tone of a Toast notification. */
export type ToastTone = 'neutral' | 'success' | 'warning' | 'danger';

/** Indicates options accepted by useToast().show(). */
export interface ToastOptions {
  /** Indicates an optional custom ID used to deduplicate notifications. */
  id?: string;
  /** Indicates the primary toast message. */
  title: React.ReactNode;
  /** Indicates optional secondary detail text. */
  description?: React.ReactNode;
  /** Indicates the semantic severity tone. @default 'neutral' */
  tone?: ToastTone;
  /** Indicates auto-dismiss delay in milliseconds (0 disables auto-dismiss). @default 4000 */
  duration?: number;
  /** Indicates an optional keyboard-reachable action button (e.g., Undo). */
  action?: {
    /** Indicates the action button label. */
    label: string;
    /** Indicates the callback invoked before dismissing the toast. */
    onClick: () => void;
  };
}

/** Indicates the imperative API returned by useToast(). */
export interface ToastContextValue {
  /** Indicates a function that displays a toast and returns its ID. */
  show: (options: ToastOptions) => string;
  /** Indicates a function that dismisses a toast by ID. */
  dismiss: (id: string) => void;
  /** Indicates a function that dismisses all visible toasts. */
  dismissAll: () => void;
}

export const ToastContext = createContext<ToastContextValue | null>(null);

/**
 * Returns the nearest ToastProvider imperative API.
 */
export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a Toast.Provider.');
  }
  return ctx;
}

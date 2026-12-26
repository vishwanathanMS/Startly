import { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/cn';
import {
  ToastContext,
  type ToastContextValue,
  type ToastOptions,
  type ToastTone,
} from '@/hooks/useToast';
import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import styles from './Toast.module.scss';

interface ActiveToast extends ToastOptions {
  id: string;
  tone: ToastTone;
  duration: number;
}

/** Indicates configuration props for Toast.Provider. */
export interface ToastProviderProps {
  /** Indicates the subtree allowed to enqueue toasts. */
  children: React.ReactNode;
  /** Indicates the maximum number of simultaneously visible toasts. @default 3 */
  maxVisible?: number;
}

let toastCounter = 0;

function ToastProvider({ children, maxVisible = 3 }: ToastProviderProps) {
  const [items, setItems] = useState<ActiveToast[]>([]);

  const dismiss = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const dismissAll = useCallback(() => {
    setItems([]);
  }, []);

  const show = useCallback(
    (options: ToastOptions) => {
      const id = options.id ?? `toast-${++toastCounter}`;
      const entry: ActiveToast = {
        ...options,
        id,
        tone: options.tone ?? 'neutral',
        duration: options.duration ?? 4000,
      };
      setItems((prev) => {
        const deduped = prev.filter((item) => item.id !== id);
        return [...deduped, entry].slice(-maxVisible);
      });
      return id;
    },
    [maxVisible],
  );

  const ctx = useMemo<ToastContextValue>(() => ({ show, dismiss, dismissAll }), [dismiss, dismissAll, show]);

  return (
    <ToastContext.Provider value={ctx}>
      {children}
      {typeof document !== 'undefined'
        ? createPortal(
            <ToastViewport>
              {items.map((item) => (
                <ToastItem key={item.id} item={item} onDismiss={dismiss} />
              ))}
            </ToastViewport>,
            document.body,
          )
        : null}
    </ToastContext.Provider>
  );
}
ToastProvider.displayName = 'Toast.Provider';

const ToastViewport = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...rest }, ref) => (
    <div
      ref={ref}
      className={cn(styles.viewport, className)}
      aria-live="polite"
      aria-label="Notifications"
      {...rest}
    />
  ),
);
ToastViewport.displayName = 'Toast.Viewport';

function ToastItem({
  item,
  onDismiss,
}: {
  item: ActiveToast;
  onDismiss: (id: string) => void;
}) {
  const [paused, setPaused] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (item.duration <= 0 || paused) return;
    timerRef.current = window.setTimeout(() => onDismiss(item.id), item.duration);
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, [item.duration, item.id, onDismiss, paused]);

  return (
    <ToastRoot
      tone={item.tone}
      role={item.tone === 'danger' ? 'alert' : 'status'}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className={styles.body}>
        <ToastTitle>{item.title}</ToastTitle>
        {item.description ? <ToastDescription>{item.description}</ToastDescription> : null}
      </div>
      <div className={styles.controls}>
        {item.action ? (
          <ToastAction
            onClick={() => {
              item.action?.onClick();
              onDismiss(item.id);
            }}
          >
            {item.action.label}
          </ToastAction>
        ) : null}
        <ToastClose onClick={() => onDismiss(item.id)} />
      </div>
    </ToastRoot>
  );
}

const ToastRoot = forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & { tone?: ToastTone }
>(({ tone = 'neutral', className, ...rest }, ref) => (
  <div ref={ref} data-tone={tone} className={cn(styles.root, className)} {...rest} />
));
ToastRoot.displayName = 'Toast.Root';

const ToastTitle = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...rest }, ref) => (
    <div ref={ref} className={cn(styles.title, className)} {...rest} />
  ),
);
ToastTitle.displayName = 'Toast.Title';

const ToastDescription = forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  ({ className, ...rest }, ref) => (
    <p ref={ref} className={cn(styles.description, className)} {...rest} />
  ),
);
ToastDescription.displayName = 'Toast.Description';

const ToastAction = forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
  ({ ...rest }, ref) => <Button ref={ref} size="sm" variant="secondary" {...rest} />,
);
ToastAction.displayName = 'Toast.Action';

const ToastClose = forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
  ({ 'aria-label': ariaLabel = 'Dismiss notification', ...rest }, ref) => (
    <Button ref={ref} iconOnly size="sm" variant="ghost" aria-label={ariaLabel} {...rest}>
      <Icon name="x" size={14} />
    </Button>
  ),
);
ToastClose.displayName = 'Toast.Close';

/** Composite Toast namespace providing stacked live-region notifications with pause-on-hover. */
export const Toast = {
  Provider: ToastProvider,
  Viewport: ToastViewport,
  Root: ToastRoot,
  Title: ToastTitle,
  Description: ToastDescription,
  Action: ToastAction,
  Close: ToastClose,
};

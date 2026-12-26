import { forwardRef } from 'react';
import { cn } from '@/lib/cn';
import type { Size } from '@/types/common';
import styles from './Kbd.module.scss';

/** Indicates configuration props for rendering keyboard shortcut keycaps. */
export interface KbdProps extends React.HTMLAttributes<HTMLElement> {
  /** Indicates the visual size scale. @default 'sm' */
  size?: Size;
  /** Indicates a sequence of key labels rendered as grouped keycaps. */
  keys?: string[];
}

/**
 * Monospace keyboard shortcut hint rendered as a crisp bordered keycap.
 */
export const Kbd = forwardRef<HTMLElement, KbdProps>(
  ({ size = 'sm', keys, className, children, ...rest }, ref) => {
    if (keys && keys.length > 0) {
      return (
        <span ref={ref} className={cn(styles.group, className)} {...rest}>
          {keys.map((keyLabel) => (
            <kbd key={keyLabel} className={styles.kbd} data-size={size}>
              {keyLabel}
            </kbd>
          ))}
        </span>
      );
    }

    return (
      <kbd ref={ref} className={cn(styles.kbd, className)} data-size={size} {...rest}>
        {children}
      </kbd>
    );
  },
);

Kbd.displayName = 'Kbd';

import { forwardRef } from 'react';
import { cn } from '@/lib/cn';
import styles from './Divider.module.scss';

/** Indicates configuration props for structural separators. */
export interface DividerProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates whether the separator runs horizontally or vertically. @default 'horizontal' */
  orientation?: 'horizontal' | 'vertical';
  /** Indicates an optional monospace label centered on a horizontal divider. */
  label?: string;
}

/**
 * Horizontal or vertical structural separator with optional monospace label.
 */
export const Divider = forwardRef<HTMLDivElement, DividerProps>(
  ({ orientation = 'horizontal', label, className, ...rest }, ref) => {
    const hasLabel = orientation === 'horizontal' && Boolean(label);

    return (
      <div
        ref={ref}
        role="separator"
        aria-orientation={orientation}
        className={cn(styles.divider, className)}
        data-orientation={orientation}
        data-has-label={hasLabel ? '' : undefined}
        {...rest}
      >
        {hasLabel ? <span className={styles.label}>{label}</span> : null}
      </div>
    );
  },
);

Divider.displayName = 'Divider';

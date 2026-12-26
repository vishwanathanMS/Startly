import { forwardRef } from 'react';
import { cn } from '@/lib/cn';
import type { Size } from '@/types/common';
import styles from './Badge.module.scss';

/** Indicates the semantic color tone for a Badge. */
export type BadgeTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger';

/** Indicates configuration props for inline status pills, counts, and task tags. */
export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Indicates the semantic color tone. @default 'neutral' */
  tone?: BadgeTone;
  /** Indicates the surface fill style. @default 'subtle' */
  variant?: 'subtle' | 'outline' | 'solid';
  /** Indicates the visual size scale. @default 'sm' */
  size?: Size;
}

/**
 * Inline status pill used for counts, documentation status, and task tags.
 */
export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ tone = 'neutral', variant = 'subtle', size = 'sm', className, ...rest }, ref) => (
    <span
      ref={ref}
      className={cn(styles.badge, className)}
      data-tone={tone}
      data-variant={variant}
      data-size={size}
      {...rest}
    />
  ),
);

Badge.displayName = 'Badge';

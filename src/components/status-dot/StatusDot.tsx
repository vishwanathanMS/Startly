import { forwardRef } from 'react';
import { cn } from '@/lib/cn';
import type { Size } from '@/types/common';
import styles from './StatusDot.module.scss';

/** Indicates the semantic color tone for a StatusDot. */
export type StatusDotTone = 'live' | 'success' | 'warning' | 'danger' | 'neutral' | 'accent';

/** Indicates configuration props for a compact circular status dot. */
export interface StatusDotProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Indicates the indicator color tone. @default 'live' */
  tone?: StatusDotTone;
  /** Indicates dot diameter ('sm' 6px, 'md' 8px). @default 'sm' */
  size?: Size;
  /** Indicates whether a subtle pulse animation is active (off under reduced motion). @default false */
  pulse?: boolean;
  /** Indicates an accessible label. When omitted, dot is aria-hidden. */
  label?: string;
}

/**
 * Compact circular indicator used for live clock status and semantic markers.
 */
export const StatusDot = forwardRef<HTMLSpanElement, StatusDotProps>(
  ({ tone = 'live', size = 'sm', pulse = false, label, className, ...rest }, ref) => (
    <span
      ref={ref}
      className={cn(styles.dot, className)}
      data-tone={tone}
      data-size={size}
      data-pulse={pulse ? '' : undefined}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      {...rest}
    />
  ),
);

StatusDot.displayName = 'StatusDot';

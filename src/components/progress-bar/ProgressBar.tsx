import { forwardRef } from 'react';
import { cn } from '@/lib/cn';
import styles from './ProgressBar.module.scss';

/** Indicates configuration props for a linear progress indicator. */
export interface ProgressBarProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates current progress value between 0 and max. */
  value: number;
  /** Indicates the upper bound representing 100%. @default 100 */
  max?: number;
  /** Indicates the accessible name describing the progressing task. */
  label?: string;
  /** Indicates whether a monospace percentage readout is displayed. @default false */
  showValue?: boolean;
  /** Indicates the fill color tone. @default 'accent' */
  tone?: 'accent' | 'success' | 'warning' | 'danger';
  /** Indicates indeterminate animated state. @default false */
  indeterminate?: boolean;
}

/**
 * Accessible linear progress bar supporting determinate and indeterminate modes.
 */
export const ProgressBar = forwardRef<HTMLDivElement, ProgressBarProps>(
  (
    {
      value,
      max = 100,
      label,
      showValue = false,
      tone = 'accent',
      indeterminate = false,
      className,
      ...rest
    },
    ref,
  ) => {
    const safeMax = Math.max(1, max);
    const clamped = Math.min(Math.max(value, 0), safeMax);
    const percent = Math.round((clamped / safeMax) * 100);

    return (
      <div ref={ref} className={cn(styles.root, className)} {...rest}>
        <div
          className={styles.track}
          role="progressbar"
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={safeMax}
          aria-valuenow={indeterminate ? undefined : clamped}
        >
          <div
            className={styles.fill}
            data-tone={tone}
            data-indeterminate={indeterminate ? '' : undefined}
            style={indeterminate ? undefined : { width: `${percent}%` }}
          />
        </div>
        {showValue && !indeterminate ? <span className={styles.value}>{percent}%</span> : null}
      </div>
    );
  },
);

ProgressBar.displayName = 'ProgressBar';

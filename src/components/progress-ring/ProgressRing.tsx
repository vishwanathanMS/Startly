import { forwardRef } from 'react';
import { cn } from '@/lib/cn';
import styles from './ProgressRing.module.scss';

/** Indicates configuration props for a circular SVG progress ring. */
export interface ProgressRingProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates current progress value between 0 and max. */
  value: number;
  /** Indicates the upper bound representing a full ring. @default 100 */
  max?: number;
  /** Indicates outer diameter in pixels. @default 96 */
  size?: number;
  /** Indicates SVG stroke thickness in pixels. @default 6 */
  strokeWidth?: number;
  /** Indicates the active arc color tone. @default 'accent' */
  tone?: 'accent' | 'success' | 'warning';
  /** Indicates a coarse-grained accessible label (never update every second). */
  label?: string;
}

/**
 * Circular SVG progress indicator powering the TodaySummary inline focus timer.
 */
export const ProgressRing = forwardRef<HTMLDivElement, ProgressRingProps>(
  (
    {
      value,
      max = 100,
      size = 96,
      strokeWidth = 6,
      tone = 'accent',
      label,
      className,
      children,
      ...rest
    },
    ref,
  ) => {
    const safeMax = Math.max(1, max);
    const clamped = Math.min(Math.max(value, 0), safeMax);
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference * (1 - clamped / safeMax);

    return (
      <div
        ref={ref}
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={clamped}
        className={cn(styles.ring, className)}
        style={{ width: size, height: size }}
        {...rest}
      >
        <svg width={size} height={size} className={styles.svg} aria-hidden="true">
          <circle
            className={styles.track}
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            strokeWidth={strokeWidth}
          />
          <circle
            className={styles.arc}
            data-tone={tone}
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>
        {children ? <div className={styles.center}>{children}</div> : null}
      </div>
    );
  },
);

ProgressRing.displayName = 'ProgressRing';

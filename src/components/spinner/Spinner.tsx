import { forwardRef } from 'react';
import { cn } from '@/lib/cn';
import type { ExtendedSize } from '@/types/common';
import styles from './Spinner.module.scss';

/** Indicates configuration props for an indeterminate loading spinner. */
export interface SpinnerProps extends React.SVGAttributes<SVGSVGElement> {
  /** Indicates spinner diameter ('sm' 14px, 'md' 18px, 'lg' 24px). @default 'md' */
  size?: ExtendedSize;
  /** Indicates the accessible label when rendered standalone. @default 'Loading' */
  label?: string;
}

/**
 * Indeterminate circular loading indicator respecting reduced motion.
 */
export const Spinner = forwardRef<SVGSVGElement, SpinnerProps>(
  ({ size = 'md', label = 'Loading', className, 'aria-hidden': ariaHidden, ...rest }, ref) => {
    const isDecorative = ariaHidden === true || ariaHidden === 'true';

    return (
      <svg
        ref={ref}
        viewBox="0 0 24 24"
        fill="none"
        className={cn(styles.spinner, className)}
        data-size={size}
        role={isDecorative ? undefined : 'status'}
        aria-label={isDecorative ? undefined : label}
        aria-hidden={ariaHidden}
        {...rest}
      >
        <circle
          className={styles.track}
          cx="12"
          cy="12"
          r="9"
          stroke="currentColor"
          strokeWidth="3"
        />
        <path
          d="M21 12a9 9 0 0 0-9-9"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    );
  },
);

Spinner.displayName = 'Spinner';

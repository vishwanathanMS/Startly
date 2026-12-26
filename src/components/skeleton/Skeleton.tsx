import { forwardRef } from 'react';
import { cn } from '@/lib/cn';
import styles from './Skeleton.module.scss';

/** Indicates configuration props for loading placeholder shapes. */
export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates the placeholder geometry. @default 'text' */
  shape?: 'text' | 'rect' | 'circle';
  /** Indicates explicit CSS width. */
  width?: number | string;
  /** Indicates explicit CSS height. */
  height?: number | string;
  /** Indicates the number of lines rendered when shape is 'text'. @default 1 */
  lines?: number;
}

function toSizeValue(val?: number | string): string | undefined {
  if (val === undefined) return undefined;
  return typeof val === 'number' ? `${val}px` : val;
}

/**
 * Accessible decorative loading placeholder obeying reduced motion.
 */
export const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(
  ({ shape = 'text', width, height, lines = 1, className, style, ...rest }, ref) => {
    const resolvedWidth = toSizeValue(width);
    const resolvedHeight = toSizeValue(height);

    if (shape === 'text' && lines > 1) {
      return (
        <div
          ref={ref}
          className={cn(styles.stack, className)}
          aria-hidden="true"
          {...rest}
        >
          {Array.from({ length: lines }).map((_, idx) => {
            const isLast = idx === lines - 1;
            return (
              <span
                key={idx}
                className={styles.skeleton}
                data-shape="text"
                style={{
                  width: isLast ? '65%' : resolvedWidth,
                  height: resolvedHeight,
                }}
              />
            );
          })}
        </div>
      );
    }

    return (
      <div
        ref={ref}
        aria-hidden="true"
        className={cn(styles.skeleton, className)}
        data-shape={shape}
        style={{
          ...style,
          ...(resolvedWidth ? { width: resolvedWidth } : {}),
          ...(resolvedHeight ? { height: resolvedHeight } : {}),
        }}
        {...rest}
      />
    );
  },
);

Skeleton.displayName = 'Skeleton';

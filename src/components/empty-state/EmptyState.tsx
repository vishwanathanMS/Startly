import { forwardRef } from 'react';
import { cn } from '@/lib/cn';
import styles from './EmptyState.module.scss';

/** Indicates configuration props for zero-data or fallback blocks. */
export interface EmptyStateProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Indicates an optional leading icon element. */
  icon?: React.ReactNode;
  /** Indicates the primary empty-state heading. */
  title: React.ReactNode;
  /** Indicates optional explanatory copy. */
  description?: React.ReactNode;
  /** Indicates an optional primary action button. */
  action?: React.ReactNode;
  /** Indicates reduced padding for use inside widget cards. @default false */
  compact?: boolean;
}

/**
 * Reusable empty or zero-data state placeholder with optional action CTA.
 */
export const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(
  ({ icon, title, description, action, compact = false, className, ...rest }, ref) => (
    <div
      ref={ref}
      className={cn(styles.root, className)}
      data-compact={compact ? '' : undefined}
      {...rest}
    >
      {icon ? (
        <div className={styles.icon} aria-hidden="true">
          {icon}
        </div>
      ) : null}
      <div className={styles.title}>{title}</div>
      {description ? <p className={styles.description}>{description}</p> : null}
      {action ? <div className={styles.action}>{action}</div> : null}
    </div>
  ),
);

EmptyState.displayName = 'EmptyState';

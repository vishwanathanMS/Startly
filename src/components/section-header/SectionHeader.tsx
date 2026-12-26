import { forwardRef } from 'react';
import { cn } from '@/lib/cn';
import styles from './SectionHeader.module.scss';

/** Indicates configuration props for a header row with title left and mono meta right. */
export interface SectionHeaderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Indicates the primary heading label on the left. */
  title: React.ReactNode;
  /** Indicates monospace metadata rendered on the right. */
  meta?: React.ReactNode;
  /** Indicates optional trailing action controls. */
  actions?: React.ReactNode;
}

/**
 * Widget and section header row aligning a title left with tabular mono meta and actions right.
 */
export const SectionHeader = forwardRef<HTMLDivElement, SectionHeaderProps>(
  ({ title, meta, actions, className, ...rest }, ref) => (
    <div ref={ref} className={cn(styles.header, className)} {...rest}>
      <h2 className={styles.title}>{title}</h2>
      {meta || actions ? (
        <div className={styles.right}>
          {meta ? <span className={styles.meta}>{meta}</span> : null}
          {actions}
        </div>
      ) : null}
    </div>
  ),
);

SectionHeader.displayName = 'SectionHeader';

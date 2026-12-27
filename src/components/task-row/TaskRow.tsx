import { forwardRef } from 'react';
import { cn } from '@/lib/cn';
import { Checkbox } from '@/components/checkbox';
import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import styles from './TaskRow.module.scss';

/** Indicates configuration props for a single task list row. */
export interface TaskRowProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onToggle'> {
  /** Indicates the unique task identifier passed to toggle/delete callbacks. */
  taskId: string;
  /** Indicates the task title text. */
  title: string;
  /** Indicates whether the task is completed. */
  done: boolean;
  /** Indicates a callback fired when completion toggles. */
  onToggle: (taskId: string, nextDone: boolean) => void;
  /** Indicates an optional callback showing the delete icon-only Button. */
  onDelete?: (taskId: string) => void;
  /** Indicates an optional slot for future Badge tags. */
  badges?: React.ReactNode;
  /** Indicates an optional trailing action slot rendered before delete. */
  actions?: React.ReactNode;
  /** Indicates an optional trailing monospace metadata slot. */
  meta?: React.ReactNode;
}

/**
 * Interactive task list item combining Checkbox, strikethrough completion, and keyboard-reachable delete.
 */
export const TaskRow = forwardRef<HTMLDivElement, TaskRowProps>(
  ({ taskId, title, done, onToggle, onDelete, badges, actions, meta, className, ...rest }, ref) => (
    <div
      ref={ref}
      className={cn(styles.row, className)}
      data-state={done ? 'checked' : 'unchecked'}
      {...rest}
    >
      <div className={styles.main}>
        <Checkbox
          checked={done}
          onCheckedChange={(next) => onToggle(taskId, next)}
          label={title}
          strikethroughOnCheck
        />
      </div>
      {badges || actions || meta || onDelete ? (
        <div className={styles.right}>
          {badges}
          {meta ? <span className={styles.meta}>{meta}</span> : null}
          {actions}
          {onDelete ? (
            <Button
              iconOnly
              size="sm"
              variant="ghost"
              aria-label={`Delete task ${title}`}
              className={styles.deleteBtn}
              onClick={() => onDelete(taskId)}
            >
              <Icon name="trash" size={14} />
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  ),
);

TaskRow.displayName = 'TaskRow';

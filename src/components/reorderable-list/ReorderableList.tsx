import { createContext, forwardRef, useContext, useState } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Button } from '@/components/button';
import styles from './ReorderableList.module.scss';

interface ReorderContextValue {
  order: string[];
  moveItem: (value: string, delta: -1 | 1, label: string) => void;
}

interface ReorderItemContextValue {
  value: string;
  label: string;
  index: number;
  isFirst: boolean;
  isLast: boolean;
  disabled: boolean;
}

const ReorderContext = createContext<ReorderContextValue | null>(null);
const ReorderItemContext = createContext<ReorderItemContextValue | null>(null);

/** Indicates configuration props for ReorderableList.Root. */
export interface ReorderableListRootProps extends React.HTMLAttributes<HTMLUListElement> {
  /** Indicates the current ordered array of item IDs. */
  order: string[];
  /** Indicates a callback fired with the updated order array. */
  onReorder: (nextOrder: string[]) => void;
}

const ReorderableListRoot = forwardRef<HTMLUListElement, ReorderableListRootProps>(
  ({ order, onReorder, className, children, ...rest }, ref) => {
    const [announcement, setAnnouncement] = useState('');

    const moveItem = (value: string, delta: -1 | 1, label: string) => {
      const idx = order.indexOf(value);
      const nextIdx = idx + delta;
      if (idx === -1 || nextIdx < 0 || nextIdx >= order.length) return;

      const next = [...order];
      const [moved] = next.splice(idx, 1);
      if (moved === undefined) return;
      next.splice(nextIdx, 0, moved);
      onReorder(next);
      setAnnouncement(`${label} moved to position ${nextIdx + 1} of ${order.length}.`);
    };

    return (
      <ReorderContext.Provider value={{ order, moveItem }}>
        <ul ref={ref} className={cn(styles.list, className)} {...rest}>
          {children}
        </ul>
        <span className="sr-only" aria-live="polite">
          {announcement}
        </span>
      </ReorderContext.Provider>
    );
  },
);
ReorderableListRoot.displayName = 'ReorderableList.Root';

/** Indicates props for ReorderableList.Item row. */
export interface ReorderableListItemProps extends React.LiHTMLAttributes<HTMLLIElement> {
  /** Indicates the unique value matching an entry in order. */
  value: string;
  /** Indicates the item name announced politely when moved. */
  label: string;
  /** Indicates whether moving this item is disabled. @default false */
  disabled?: boolean;
}

const ReorderableListItem = forwardRef<HTMLLIElement, ReorderableListItemProps>(
  ({ value, label, disabled = false, className, children, ...rest }, ref) => {
    const ctx = useContext(ReorderContext);
    if (!ctx) throw new Error('ReorderableList.Item must be used inside ReorderableList.Root.');

    const index = ctx.order.indexOf(value);
    const isFirst = index <= 0;
    const isLast = index === ctx.order.length - 1;

    return (
      <ReorderItemContext.Provider value={{ value, label, index, isFirst, isLast, disabled }}>
        <li
          ref={ref}
          className={cn(styles.item, className)}
          data-disabled={disabled ? '' : undefined}
          {...rest}
        >
          {children}
        </li>
      </ReorderItemContext.Provider>
    );
  },
);
ReorderableListItem.displayName = 'ReorderableList.Item';

/** Indicates props for ReorderableList.Actions rendering up/down icon-only Buttons. */
export type ReorderableListActionsProps = React.HTMLAttributes<HTMLDivElement>;

const ReorderableListActions = forwardRef<HTMLDivElement, ReorderableListActionsProps>(
  ({ className, ...rest }, ref) => {
    const rootCtx = useContext(ReorderContext);
    const itemCtx = useContext(ReorderItemContext);
    if (!rootCtx || !itemCtx) {
      throw new Error('ReorderableList.Actions must be used inside ReorderableList.Item.');
    }

    return (
      <div ref={ref} className={cn(styles.actions, className)} {...rest}>
        <Button
          iconOnly
          size="sm"
          variant="ghost"
          aria-label={`Move ${itemCtx.label} up`}
          disabled={itemCtx.disabled || itemCtx.isFirst}
          onClick={() => rootCtx.moveItem(itemCtx.value, -1, itemCtx.label)}
        >
          <ArrowUp size={14} />
        </Button>
        <Button
          iconOnly
          size="sm"
          variant="ghost"
          aria-label={`Move ${itemCtx.label} down`}
          disabled={itemCtx.disabled || itemCtx.isLast}
          onClick={() => rootCtx.moveItem(itemCtx.value, 1, itemCtx.label)}
        >
          <ArrowDown size={14} />
        </Button>
      </div>
    );
  },
);
ReorderableListActions.displayName = 'ReorderableList.Actions';

/** Composite ReorderableList namespace for keyboard-accessible widget reordering. */
export const ReorderableList = {
  Root: ReorderableListRoot,
  Item: ReorderableListItem,
  Actions: ReorderableListActions,
};

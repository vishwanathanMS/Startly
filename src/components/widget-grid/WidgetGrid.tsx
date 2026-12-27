import { forwardRef, useMemo } from 'react';
import { cn } from '@/lib/cn';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import styles from './WidgetGrid.module.scss';

/** Indicates a single widget item placed by weighted shortest-column layout. */
export interface WidgetGridItem {
  /** Indicates the unique widget ID matching widgets/registry.ts. */
  id: string;
  /** Indicates relative vertical weight used to balance columns. */
  weight: number;
  /** Indicates the rendered widget React node. */
  node: React.ReactNode;
}

/** Indicates configuration props for the responsive weighted Home grid. */
export interface WidgetGridProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates ordered visible widgets to distribute across columns. */
  items: WidgetGridItem[];
  /** Indicates fallback content rendered when items is empty. */
  emptyState?: React.ReactNode;
}

/**
 * Distributes any subset of optional widgets into balanced responsive columns
 * using weighted shortest-column placement (auto 1/2/3 columns so 4 widgets fill a balanced 2×2 grid).
 */
export const WidgetGrid = forwardRef<HTMLDivElement, WidgetGridProps>(
  ({ items, emptyState, className, style, ...rest }, ref) => {
    const isDesktop = useMediaQuery('(min-width: 1024px)');
    const isTablet = useMediaQuery('(min-width: 640px)');
    const baseColumns = isDesktop ? 3 : isTablet ? 2 : 1;
    const columnCount =
      items.length <= 1
        ? 1
        : items.length === 2 || (items.length === 4 && isTablet)
          ? 2
          : Math.min(baseColumns, items.length);

    const columns = useMemo(() => {
      const buckets: WidgetGridItem[][] = Array.from({ length: columnCount }, () => []);
      const heights = new Array<number>(columnCount).fill(0);

      for (const item of items) {
        let shortestIdx = 0;
        for (let i = 1; i < columnCount; i++) {
          if ((heights[i] ?? 0) < (heights[shortestIdx] ?? 0)) {
            shortestIdx = i;
          }
        }
        buckets[shortestIdx]?.push(item);
        heights[shortestIdx] = (heights[shortestIdx] ?? 0) + item.weight;
      }

      return buckets;
    }, [columnCount, items]);

    if (items.length === 0) {
      return (
        <div ref={ref} className={className} {...rest}>
          {emptyState ?? null}
        </div>
      );
    }

    return (
      <div
        ref={ref}
        className={cn(styles.grid, className)}
        data-columns={columnCount}
        style={{ ...style, gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))` }}
        {...rest}
      >
        {columns.map((colItems, colIdx) => (
          <div key={colIdx} className={styles.column}>
            {colItems.map((item) => (
              <div key={item.id}>{item.node}</div>
            ))}
          </div>
        ))}
      </div>
    );
  },
);

WidgetGrid.displayName = 'WidgetGrid';

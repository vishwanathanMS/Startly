import { forwardRef } from 'react';
import { cn } from '@/lib/cn';
import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import styles from './ClockTile.module.scss';

/** Indicates configuration props for a world clock timezone tile. */
export interface ClockTileProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates the short city code or label (e.g., 'NYC'). */
  label: string;
  /** Indicates the formatted tabular time string. */
  time: string;
  /** Indicates an optional relative offset label (e.g., '+3h'). */
  offset?: string;
  /** Indicates an optional callback rendering a remove icon-only Button. */
  onRemove?: () => void;
}

/**
 * Compact monospace timezone readout tile for the WorldClock widget.
 */
export const ClockTile = forwardRef<HTMLDivElement, ClockTileProps>(
  ({ label, time, offset, onRemove, className, ...rest }, ref) => (
    <div ref={ref} className={cn(styles.tile, className)} {...rest}>
      <div className={styles.left}>
        <span className={styles.label}>{label}</span>
        {offset ? <span className={styles.offset}>{offset}</span> : null}
      </div>
      <div className={styles.right}>
        <span className={styles.time}>{time}</span>
        {onRemove ? (
          <Button
            iconOnly
            size="sm"
            variant="ghost"
            aria-label={`Remove ${label} clock`}
            onClick={onRemove}
          >
            <Icon name="x" size={14} />
          </Button>
        ) : null}
      </div>
    </div>
  ),
);

ClockTile.displayName = 'ClockTile';

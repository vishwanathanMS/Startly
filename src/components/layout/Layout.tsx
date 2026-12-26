import { forwardRef } from 'react';
import { cn } from '@/lib/cn';
import styles from './Layout.module.scss';

/** Indicates spacing steps mapping to --space-* tokens. */
export type SpaceStep = 0 | 1 | 2 | 3 | 4 | 6 | 8 | 12;

/** Indicates configuration props for flex Stack layout helper. */
export interface StackProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates the flex axis direction. @default 'column' */
  direction?: 'column' | 'row';
  /** Indicates tokenized spacing between children. @default 2 */
  gap?: SpaceStep;
  /** Indicates cross-axis alignment. */
  align?: 'start' | 'center' | 'end' | 'stretch' | 'baseline';
  /** Indicates main-axis justification. */
  justify?: 'start' | 'center' | 'end' | 'between';
  /** Indicates whether items wrap onto multiple lines. @default false */
  wrap?: boolean;
}

/**
 * Flex layout primitive mapping gaps directly to Startly spacing tokens.
 */
export const Stack = forwardRef<HTMLDivElement, StackProps>(
  (
    { direction = 'column', gap = 2, align, justify, wrap = false, className, ...rest },
    ref,
  ) => (
    <div
      ref={ref}
      className={cn(styles.stack, className)}
      data-direction={direction}
      data-gap={gap}
      data-align={align}
      data-justify={justify}
      data-wrap={wrap ? '' : undefined}
      {...rest}
    />
  ),
);
Stack.displayName = 'Stack';

/** Indicates configuration props for CSS Grid layout helper. */
export interface GridProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates a fixed column count or responsive 'auto-fit' tracks. @default 2 */
  columns?: number | 'auto-fit';
  /** Indicates minimum track width when columns is 'auto-fit'. */
  minItemWidth?: string;
  /** Indicates tokenized gap between tracks. @default 3 */
  gap?: SpaceStep;
}

/**
 * Grid layout primitive supporting fixed columns and responsive auto-fit tracks.
 */
export const Grid = forwardRef<HTMLDivElement, GridProps>(
  ({ columns = 2, minItemWidth = '200px', gap = 3, className, style, ...rest }, ref) => {
    const templateColumns =
      columns === 'auto-fit'
        ? `repeat(auto-fit, minmax(${minItemWidth}, 1fr))`
        : `repeat(${columns}, minmax(0, 1fr))`;

    return (
      <div
        ref={ref}
        className={cn(styles.grid, className)}
        data-gap={gap}
        style={{ ...style, gridTemplateColumns: templateColumns }}
        {...rest}
      />
    );
  },
);
Grid.displayName = 'Grid';

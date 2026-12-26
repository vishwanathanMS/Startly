import { forwardRef } from 'react';
import { cn } from '@/lib/cn';
import styles from './Table.module.scss';

/** Indicates configuration props for Table.Root scrollable semantic table. */
export interface TableRootProps extends React.TableHTMLAttributes<HTMLTableElement> {
  /** Indicates alternating subtle row striping. @default false */
  striped?: boolean;
  /** Indicates tighter vertical cell padding. @default false */
  compact?: boolean;
}

const TableRoot = forwardRef<HTMLTableElement, TableRootProps>(
  ({ striped = false, compact = false, className, ...rest }, ref) => (
    <div className={styles.scrollWrap}>
      <table
        ref={ref}
        className={cn(styles.table, className)}
        data-striped={striped ? '' : undefined}
        data-compact={compact ? '' : undefined}
        {...rest}
      />
    </div>
  ),
);
TableRoot.displayName = 'Table.Root';

const TableCaption = forwardRef<
  HTMLTableCaptionElement,
  React.HTMLAttributes<HTMLTableCaptionElement>
>(({ className, ...rest }, ref) => (
  <caption ref={ref} className={cn(styles.caption, className)} {...rest} />
));
TableCaption.displayName = 'Table.Caption';

const TableHeader = forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...rest }, ref) => <thead ref={ref} className={className} {...rest} />);
TableHeader.displayName = 'Table.Header';

const TableBody = forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...rest }, ref) => <tbody ref={ref} className={className} {...rest} />);
TableBody.displayName = 'Table.Body';

const TableRow = forwardRef<HTMLTableRowElement, React.HTMLAttributes<HTMLTableRowElement>>(
  ({ className, ...rest }, ref) => (
    <tr ref={ref} className={cn(styles.row, className)} {...rest} />
  ),
);
TableRow.displayName = 'Table.Row';

/** Indicates props for Table.Head header cell (<th>). */
export interface TableHeadProps extends React.ThHTMLAttributes<HTMLTableCellElement> {
  /** Indicates horizontal text alignment. @default 'left' */
  align?: 'left' | 'center' | 'right';
}

const TableHead = forwardRef<HTMLTableCellElement, TableHeadProps>(
  ({ align = 'left', scope = 'col', className, ...rest }, ref) => (
    <th
      ref={ref}
      scope={scope}
      className={cn(styles.head, className)}
      data-align={align}
      {...rest}
    />
  ),
);
TableHead.displayName = 'Table.Head';

/** Indicates props for Table.Cell data cell (<td>). */
export interface TableCellProps extends React.TdHTMLAttributes<HTMLTableCellElement> {
  /** Indicates horizontal text alignment. @default 'left' */
  align?: 'left' | 'center' | 'right';
  /** Indicates monospace font styling for types/defaults. @default false */
  mono?: boolean;
}

const TableCell = forwardRef<HTMLTableCellElement, TableCellProps>(
  ({ align = 'left', mono = false, className, ...rest }, ref) => (
    <td
      ref={ref}
      className={cn(styles.cell, className)}
      data-align={align}
      data-mono={mono ? '' : undefined}
      {...rest}
    />
  ),
);
TableCell.displayName = 'Table.Cell';

/** Composite Table namespace rendering horizontally scrollable semantic tables. */
export const Table = {
  Root: TableRoot,
  Caption: TableCaption,
  Header: TableHeader,
  Body: TableBody,
  Row: TableRow,
  Head: TableHead,
  Cell: TableCell,
};

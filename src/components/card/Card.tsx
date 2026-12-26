import { forwardRef } from 'react';
import { cn } from '@/lib/cn';
import styles from './Card.module.scss';

/** Indicates configuration props for Card.Root surface container. */
export interface CardRootProps extends React.HTMLAttributes<HTMLElement> {
  /** Indicates the semantic element tag. @default 'section' */
  as?: 'div' | 'section' | 'article';
  /** Indicates the surface border/fill style. @default 'default' */
  variant?: 'default' | 'subtle' | 'dashed';
  /** Indicates inner padding preset scaling with density tokens. @default 'md' */
  padding?: 'none' | 'sm' | 'md' | 'lg';
  /** Indicates a brief accent outline used by Showcase deep-links. @default false */
  highlighted?: boolean;
}

const CardRoot = forwardRef<HTMLElement, CardRootProps>(
  (
    {
      as = 'section',
      variant = 'default',
      padding = 'md',
      highlighted = false,
      className,
      ...rest
    },
    ref,
  ) => {
    const Component = as as React.ElementType;
    return (
      <Component
        ref={ref}
        className={cn(styles.root, className)}
        data-variant={variant}
        data-padding={padding}
        data-highlighted={highlighted ? '' : undefined}
        {...rest}
      />
    );
  },
);
CardRoot.displayName = 'Card.Root';

/** Indicates props for Card.Header slot. */
export type CardHeaderProps = React.HTMLAttributes<HTMLDivElement>;

const CardHeader = forwardRef<HTMLDivElement, CardHeaderProps>(
  ({ className, ...rest }, ref) => (
    <div ref={ref} className={cn(styles.header, className)} {...rest} />
  ),
);
CardHeader.displayName = 'Card.Header';

/** Indicates props for Card.Body slot. */
export type CardBodyProps = React.HTMLAttributes<HTMLDivElement>;

const CardBody = forwardRef<HTMLDivElement, CardBodyProps>(
  ({ className, ...rest }, ref) => (
    <div ref={ref} className={cn(styles.body, className)} {...rest} />
  ),
);
CardBody.displayName = 'Card.Body';

/** Indicates props for Card.Footer slot. */
export type CardFooterProps = React.HTMLAttributes<HTMLDivElement>;

const CardFooter = forwardRef<HTMLDivElement, CardFooterProps>(
  ({ className, ...rest }, ref) => (
    <div ref={ref} className={cn(styles.footer, className)} {...rest} />
  ),
);
CardFooter.displayName = 'Card.Footer';

/** Composite Card namespace representing flat 1px-bordered surfaces. */
export const Card = {
  Root: CardRoot,
  Header: CardHeader,
  Body: CardBody,
  Footer: CardFooter,
};

import { forwardRef } from 'react';
import { cn } from '@/lib/cn';
import styles from './Typography.module.scss';

/** Indicates configuration props for semantic headings (Newsreader / Inter). */
export interface HeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
  /** Indicates the semantic HTML heading tag. @default 'h2' */
  as?: 'h1' | 'h2' | 'h3' | 'h4';
  /** Indicates the visual type scale independent of the heading tag. */
  size?: 'display' | 'xl' | 'lg' | 'md' | 'sm';
  /** Indicates the font family role. Defaults to 'display' for display/xl and 'sans' otherwise. */
  font?: 'display' | 'sans';
  /** Indicates the semantic text color tone. @default 'default' */
  tone?: 'default' | 'muted';
}

const DEFAULT_HEADING_SIZE: Record<NonNullable<HeadingProps['as']>, NonNullable<HeadingProps['size']>> = {
  h1: 'xl',
  h2: 'lg',
  h3: 'md',
  h4: 'sm',
};

/**
 * Semantic heading decoupling document outline tag from visual scale.
 */
export const Heading = forwardRef<HTMLHeadingElement, HeadingProps>(
  ({ as = 'h2', size, font, tone = 'default', className, ...rest }, ref) => {
    const resolvedSize = size ?? DEFAULT_HEADING_SIZE[as];
    const resolvedFont =
      font ?? (resolvedSize === 'display' || resolvedSize === 'xl' ? 'display' : 'sans');
    const Component = as;

    return (
      <Component
        ref={ref}
        className={cn(styles.heading, className)}
        data-size={resolvedSize}
        data-font={resolvedFont}
        data-tone={tone}
        {...rest}
      />
    );
  },
);
Heading.displayName = 'Heading';

/** Indicates configuration props for body copy and UI labels. */
export interface TextProps extends React.HTMLAttributes<HTMLElement> {
  /** Indicates the rendered HTML element. @default 'p' */
  as?: 'p' | 'span' | 'div' | 'label';
  /** Indicates the font size scale. @default 'base' */
  size?: 'xs' | 'sm' | 'base' | 'lg';
  /** Indicates the font weight. @default 'normal' */
  weight?: 'normal' | 'medium' | 'semibold';
  /** Indicates the semantic text color tone. @default 'default' */
  tone?: 'default' | 'muted' | 'subtle' | 'accent' | 'danger' | 'success';
  /** Indicates whether overflowing text truncates with an ellipsis. @default false */
  truncate?: boolean;
}

/**
 * UI sans-serif text component mapped to semantic tokens.
 */
export const Text = forwardRef<HTMLElement, TextProps>(
  (
    {
      as = 'p',
      size = 'base',
      weight = 'normal',
      tone = 'default',
      truncate = false,
      className,
      ...rest
    },
    ref,
  ) => {
    const Component = as as React.ElementType;
    return (
      <Component
        ref={ref}
        className={cn(styles.text, className)}
        data-size={size}
        data-weight={weight}
        data-tone={tone}
        data-truncate={truncate ? '' : undefined}
        {...rest}
      />
    );
  },
);
Text.displayName = 'Text';

/** Indicates configuration props for monospace tabular metadata text. */
export interface MetaProps extends React.TimeHTMLAttributes<HTMLElement> {
  /** Indicates the rendered HTML element. @default 'span' */
  as?: 'span' | 'div' | 'time';
  /** Indicates the mono font size scale. @default 'xs' */
  size?: 'xs' | 'sm';
  /** Indicates whether text is uppercased with wide letter-spacing. @default false */
  uppercase?: boolean;
  /** Indicates the semantic text color tone. @default 'muted' */
  tone?: 'muted' | 'default' | 'subtle';
}

/**
 * Monospace tabular metadata component for dates, clocks, counts, and hints.
 */
export const Meta = forwardRef<HTMLElement, MetaProps>(
  (
    { as = 'span', size = 'xs', uppercase = false, tone = 'muted', className, ...rest },
    ref,
  ) => {
    const Component = as as React.ElementType;
    return (
      <Component
        ref={ref}
        className={cn(styles.meta, className)}
        data-size={size}
        data-uppercase={uppercase ? '' : undefined}
        data-tone={tone}
        {...rest}
      />
    );
  },
);
Meta.displayName = 'Meta';

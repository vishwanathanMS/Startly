import { cloneElement, forwardRef, isValidElement } from 'react';
import { cn } from '@/lib/cn';
import { mergeRefs } from '@/lib/mergeRefs';
import { Spinner } from '@/components/spinner';
import type { Size } from '@/types/common';
import styles from './Button.module.scss';

/** Indicates the visual emphasis variant of a Button. */
export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

/** Indicates base props shared by text and icon-only Buttons. */
export interface ButtonBaseProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Indicates the visual emphasis variant. @default 'secondary' */
  variant?: ButtonVariant;
  /** Indicates the height and padding scale. @default 'md' */
  size?: Size;
  /** Indicates whether a loading Spinner is shown and interaction is blocked. @default false */
  loading?: boolean;
  /** Indicates pressed state for toggle-style buttons (sets aria-pressed). */
  active?: boolean;
  /** Indicates whether Button merges its props onto its single child element. @default false */
  asChild?: boolean;
}

/** Indicates props for a standard text Button with optional leading/trailing icons. */
export interface TextButtonProps extends ButtonBaseProps {
  /** Indicates standard text-button mode. @default false */
  iconOnly?: false;
  /** Indicates whether the button spans the full container width. @default false */
  fullWidth?: boolean;
  /** Indicates an optional icon rendered before the label. */
  leftIcon?: React.ReactNode;
  /** Indicates an optional icon rendered after the label. */
  rightIcon?: React.ReactNode;
  /** Indicates shape is only configurable on icon-only buttons. */
  shape?: never;
}

/** Indicates props for a square or round icon-only Button (inherits aria-label & children from ButtonHTMLAttributes). */
export interface IconOnlyButtonProps extends ButtonBaseProps {
  /** Indicates icon-only square or round geometry. */
  iconOnly: true;
  /** Indicates corner geometry for icon-only buttons. @default 'square' */
  shape?: 'square' | 'round';
  /** Indicates leftIcon is disallowed in icon-only mode. */
  leftIcon?: never;
  /** Indicates rightIcon is disallowed in icon-only mode. */
  rightIcon?: never;
  /** Indicates fullWidth is disallowed in icon-only mode. */
  fullWidth?: never;
}

/** Indicates the discriminated props union for text and icon-only Buttons. */
export type ButtonProps = TextButtonProps | IconOnlyButtonProps;

/**
 * Primary interactive button supporting text, icon-only, loading, danger, and asChild modes.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>((props, ref) => {
  const {
    variant = 'secondary',
    size = 'md',
    loading = false,
    active,
    asChild = false,
    iconOnly = false,
    disabled = false,
    type = 'button',
    className,
    children,
    onClick,
    ...rest
  } = props;

  const isDisabled = disabled || loading;
  const shape = iconOnly ? (props.shape ?? 'square') : undefined;
  const fullWidth = !iconOnly && Boolean(props.fullWidth);
  const leftIcon = !iconOnly ? props.leftIcon : undefined;
  const rightIcon = !iconOnly ? props.rightIcon : undefined;

  // Remove custom-only props before spreading onto DOM
  const domProps = { ...rest } as Record<string, unknown>;
  delete domProps.shape;
  delete domProps.fullWidth;
  delete domProps.leftIcon;
  delete domProps.rightIcon;

  const sharedClasses = cn(styles.button, className);
  const dataAttrs = {
    'data-variant': variant,
    'data-size': size,
    'data-icon-only': iconOnly ? '' : undefined,
    'data-shape': shape,
    'data-full-width': fullWidth ? '' : undefined,
    'data-active': active ? '' : undefined,
    'data-loading': loading ? '' : undefined,
    'data-disabled': isDisabled ? '' : undefined,
  };

  if (asChild && isValidElement(children)) {
    const child = children as React.ReactElement<Record<string, unknown> & { ref?: React.Ref<unknown> }>;
    return cloneElement(child, {
      ...domProps,
      ...child.props,
      ...dataAttrs,
      className: cn(sharedClasses, child.props.className as string | undefined),
      'aria-pressed': active,
      'aria-busy': loading || undefined,
      'aria-disabled': isDisabled || undefined,
      // eslint-disable-next-line react-hooks/refs -- composing forwarded ref with child ref in asChild slot
      ref: mergeRefs(ref as React.Ref<unknown>, child.props.ref),
      onClick: (event: React.MouseEvent<HTMLButtonElement>) => {
        if (isDisabled) {
          event.preventDefault();
          return;
        }
        onClick?.(event);
        const childClick = child.props.onClick as ((e: React.MouseEvent<HTMLButtonElement>) => void) | undefined;
        childClick?.(event);
      },
    });
  }

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      className={sharedClasses}
      aria-pressed={active}
      aria-busy={loading || undefined}
      {...dataAttrs}
      onClick={onClick}
      {...(domProps as React.ButtonHTMLAttributes<HTMLButtonElement>)}
    >
      {loading ? (
        <Spinner size="sm" aria-hidden="true" />
      ) : leftIcon ? (
        <span className={styles.slot} aria-hidden="true">
          {leftIcon}
        </span>
      ) : null}
      {iconOnly && loading ? null : children}
      {!loading && rightIcon ? (
        <span className={styles.slot} aria-hidden="true">
          {rightIcon}
        </span>
      ) : null}
    </button>
  );
});

Button.displayName = 'Button';

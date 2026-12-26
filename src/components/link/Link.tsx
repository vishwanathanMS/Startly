import { cloneElement, forwardRef, isValidElement } from 'react';
import { cn } from '@/lib/cn';
import { mergeRefs } from '@/lib/mergeRefs';
import { Icon } from '@/components/icon';
import styles from './Link.module.scss';

/** Indicates configuration props for styled anchor links. */
export interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Indicates the visual color variant. @default 'default' */
  variant?: 'default' | 'muted' | 'accent' | 'subtle';
  /** Indicates whether the link opens safely in a new tab with an external indicator. @default false */
  external?: boolean;
  /** Indicates whether props merge onto the single child element (e.g., RouterLink). @default false */
  asChild?: boolean;
}

/**
 * Styled anchor link supporting semantic tones, safe external links, and RouterLink composition.
 */
export const Link = forwardRef<HTMLAnchorElement, LinkProps>(
  (
    {
      variant = 'default',
      external = false,
      asChild = false,
      className,
      children,
      target,
      rel,
      ...rest
    },
    ref,
  ) => {
    const resolvedTarget = external ? '_blank' : target;
    const resolvedRel = external ? 'noopener noreferrer' : rel;
    const sharedClass = cn(styles.link, className);

    const content = (
      <>
        {children}
        {external ? (
          <>
            <Icon name="external-link" size={14} />
            <span className="sr-only"> (opens in new tab)</span>
          </>
        ) : null}
      </>
    );

    if (asChild && isValidElement(children)) {
      const child = children as React.ReactElement<
        Record<string, unknown> & { ref?: React.Ref<unknown> }
      >;
      return cloneElement(child, {
        ...rest,
        ...child.props,
        className: cn(sharedClass, child.props.className as string | undefined),
        'data-variant': variant,
        target: resolvedTarget,
        rel: resolvedRel,
        // eslint-disable-next-line react-hooks/refs -- composing forwarded ref with child ref in asChild slot
        ref: mergeRefs(ref as React.Ref<unknown>, child.props.ref),
      });
    }

    return (
      <a
        ref={ref}
        className={sharedClass}
        data-variant={variant}
        target={resolvedTarget}
        rel={resolvedRel}
        {...rest}
      >
        {content}
      </a>
    );
  },
);

Link.displayName = 'Link';

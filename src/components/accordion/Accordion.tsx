import { createContext, forwardRef, useContext, useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/cn';
import styles from './Accordion.module.scss';

/** Indicates expanded accordion value(s) for single or multiple mode. */
export type AccordionValue = string | string[];

interface AccordionContextValue {
  expanded: string[];
  toggle: (value: string) => void;
}

interface AccordionItemContextValue {
  value: string;
  open: boolean;
  disabled: boolean;
  triggerId: string;
  contentId: string;
}

const AccordionContext = createContext<AccordionContextValue | null>(null);
const AccordionItemContext = createContext<AccordionItemContextValue | null>(null);

/** Indicates configuration props for Accordion.Root. */
export interface AccordionRootProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** Indicates whether one or multiple items may expand simultaneously. @default 'single' */
  type?: 'single' | 'multiple';
  /** Indicates whether the expanded item can collapse in 'single' mode. @default true */
  collapsible?: boolean;
  /** Indicates controlled expanded value(s). */
  value?: AccordionValue;
  /** Indicates uncontrolled initial expanded value(s). */
  defaultValue?: AccordionValue;
  /** Indicates a callback fired when expanded state changes. */
  onChange?: (value: AccordionValue) => void;
}

function toArray(val?: AccordionValue): string[] {
  if (!val) return [];
  return Array.isArray(val) ? val : [val];
}

const AccordionRoot = forwardRef<HTMLDivElement, AccordionRootProps>(
  (
    {
      type = 'single',
      collapsible = true,
      value,
      defaultValue,
      onChange,
      className,
      onKeyDown,
      children,
      ...rest
    },
    ref,
  ) => {
    const [uncontrolled, setUncontrolled] = useState<string[]>(() => toArray(defaultValue));
    const expanded = value !== undefined ? toArray(value) : uncontrolled;

    const toggle = (itemVal: string) => {
      const isOpen = expanded.includes(itemVal);
      let nextArr: string[];

      if (type === 'multiple') {
        nextArr = isOpen ? expanded.filter((v) => v !== itemVal) : [...expanded, itemVal];
      } else if (isOpen) {
        nextArr = collapsible ? [] : expanded;
      } else {
        nextArr = [itemVal];
      }

      if (value === undefined) {
        setUncontrolled(nextArr);
      }
      onChange?.(type === 'multiple' ? nextArr : (nextArr[0] ?? ''));
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented) return;
      if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;

      const triggers = Array.from(
        event.currentTarget.querySelectorAll<HTMLButtonElement>(
          '[data-accordion-trigger]:not(:disabled)',
        ),
      );
      const currentIdx = triggers.findIndex((el) => el === document.activeElement);
      if (currentIdx === -1 || triggers.length === 0) return;

      event.preventDefault();
      if (event.key === 'ArrowDown') triggers[(currentIdx + 1) % triggers.length]?.focus();
      else if (event.key === 'ArrowUp')
        triggers[(currentIdx - 1 + triggers.length) % triggers.length]?.focus();
      else if (event.key === 'Home') triggers[0]?.focus();
      else if (event.key === 'End') triggers[triggers.length - 1]?.focus();
    };

    return (
      <AccordionContext.Provider value={{ expanded, toggle }}>
        <div
          ref={ref}
          className={cn(styles.root, className)}
          onKeyDown={handleKeyDown}
          {...rest}
        >
          {children}
        </div>
      </AccordionContext.Provider>
    );
  },
);
AccordionRoot.displayName = 'Accordion.Root';

/** Indicates props for Accordion.Item wrapping a trigger and content panel. */
export interface AccordionItemProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates the unique item value. */
  value: string;
  /** Indicates whether toggling this item is disabled. @default false */
  disabled?: boolean;
}

const AccordionItem = forwardRef<HTMLDivElement, AccordionItemProps>(
  ({ value, disabled = false, className, children, ...rest }, ref) => {
    const ctx = useContext(AccordionContext);
    if (!ctx) throw new Error('Accordion.Item must be used inside Accordion.Root.');
    const uid = useId();
    const open = ctx.expanded.includes(value);

    return (
      <AccordionItemContext.Provider
        value={{
          value,
          open,
          disabled,
          triggerId: `acc-trigger-${uid}`,
          contentId: `acc-content-${uid}`,
        }}
      >
        <div
          ref={ref}
          className={cn(styles.item, className)}
          data-state={open ? 'open' : 'closed'}
          data-disabled={disabled ? '' : undefined}
          {...rest}
        >
          {children}
        </div>
      </AccordionItemContext.Provider>
    );
  },
);
AccordionItem.displayName = 'Accordion.Item';

/** Indicates props for Accordion.Trigger button. */
export type AccordionTriggerProps = React.ButtonHTMLAttributes<HTMLButtonElement>;

const AccordionTrigger = forwardRef<HTMLButtonElement, AccordionTriggerProps>(
  ({ className, onClick, children, ...rest }, ref) => {
    const rootCtx = useContext(AccordionContext);
    const itemCtx = useContext(AccordionItemContext);
    if (!rootCtx || !itemCtx) {
      throw new Error('Accordion.Trigger must be used inside Accordion.Item.');
    }

    return (
      <h3 className={styles.heading}>
        <button
          ref={ref}
          id={itemCtx.triggerId}
          type="button"
          disabled={itemCtx.disabled}
          aria-expanded={itemCtx.open}
          aria-controls={itemCtx.contentId}
          data-accordion-trigger=""
          className={cn(styles.trigger, className)}
          onClick={(event) => {
            onClick?.(event);
            if (!event.defaultPrevented && !itemCtx.disabled) {
              rootCtx.toggle(itemCtx.value);
            }
          }}
          {...rest}
        >
          <span>{children}</span>
          <ChevronDown size={16} className={styles.chevron} aria-hidden="true" />
        </button>
      </h3>
    );
  },
);
AccordionTrigger.displayName = 'Accordion.Trigger';

/** Indicates props for Accordion.Content collapsible region. */
export type AccordionContentProps = React.HTMLAttributes<HTMLDivElement>;

const AccordionContent = forwardRef<HTMLDivElement, AccordionContentProps>(
  ({ className, ...rest }, ref) => {
    const itemCtx = useContext(AccordionItemContext);
    if (!itemCtx) throw new Error('Accordion.Content must be used inside Accordion.Item.');
    if (!itemCtx.open) return null;

    return (
      <div
        ref={ref}
        id={itemCtx.contentId}
        role="region"
        aria-labelledby={itemCtx.triggerId}
        className={cn(styles.content, className)}
        {...rest}
      />
    );
  },
);
AccordionContent.displayName = 'Accordion.Content';

/** Composite Accordion namespace with single/multiple modes and keyboard navigation. */
export const Accordion = {
  Root: AccordionRoot,
  Item: AccordionItem,
  Trigger: AccordionTrigger,
  Content: AccordionContent,
};

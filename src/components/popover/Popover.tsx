import {
  cloneElement,
  createContext,
  forwardRef,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/cn';
import { mergeRefs } from '@/lib/mergeRefs';
import { usePosition } from '@/hooks/usePosition';
import { useClickOutside } from '@/hooks/useClickOutside';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import { Button, type ButtonBaseProps } from '@/components/button';
import type { Placement, PositionOffset } from '@/types/common';
import styles from './Popover.module.scss';

interface PopoverContextValue {
  open: boolean;
  setOpen: (next: boolean) => void;
  titleId: string;
  modal: boolean;
  triggerRef: React.RefObject<HTMLElement | null>;
  floatingRef: React.RefObject<HTMLDivElement | null>;
  arrowStyles: React.CSSProperties;
  setArrowStyles: React.Dispatch<React.SetStateAction<React.CSSProperties>>;
}

const PopoverContext = createContext<PopoverContextValue | null>(null);

function usePopoverContext(): PopoverContextValue {
  const ctx = useContext(PopoverContext);
  if (!ctx) throw new Error('Popover sub-components must be used inside Popover.Root.');
  return ctx;
}

/** Indicates configuration props for Popover.Root. */
export interface PopoverRootProps {
  /** Indicates Popover sub-components. */
  children: React.ReactNode;
  /** Indicates controlled open state. */
  open?: boolean;
  /** Indicates uncontrolled initial open state. @default false */
  defaultOpen?: boolean;
  /** Indicates a callback fired when open state changes. */
  onOpenChange?: (open: boolean) => void;
  /** Indicates whether focus is trapped inside the popover. @default false */
  modal?: boolean;
}

function PopoverRoot({
  children,
  open,
  defaultOpen = false,
  onOpenChange,
  modal = false,
}: PopoverRootProps) {
  const titleId = `popover-title-${useId()}`;
  const triggerRef = useRef<HTMLElement>(null);
  const floatingRef = useRef<HTMLDivElement>(null);
  const [uncontrolled, setUncontrolled] = useState(defaultOpen);
  const [arrowStyles, setArrowStyles] = useState<React.CSSProperties>({});

  const isOpen = open ?? uncontrolled;

  const setOpen = useCallback(
    (next: boolean) => {
      if (open === undefined) setUncontrolled(next);
      onOpenChange?.(next);
    },
    [onOpenChange, open],
  );

  useClickOutside([triggerRef, floatingRef], () => setOpen(false), isOpen, {
    ignoreSelector: '[data-portal-layer]',
  });
  useFocusTrap(floatingRef, isOpen && modal, { restoreFocus: true });

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, setOpen]);

  const ctx = useMemo<PopoverContextValue>(
    () => ({
      open: isOpen,
      setOpen,
      titleId,
      modal,
      triggerRef,
      floatingRef,
      arrowStyles,
      setArrowStyles,
    }),
    [arrowStyles, isOpen, modal, setOpen, titleId],
  );

  return <PopoverContext.Provider value={ctx}>{children}</PopoverContext.Provider>;
}
PopoverRoot.displayName = 'Popover.Root';

const PopoverTrigger = forwardRef<
  HTMLElement,
  React.HTMLAttributes<HTMLElement> & { asChild?: boolean }
>(({ asChild = true, onClick, children, ...rest }, ref) => {
  const ctx = usePopoverContext();
  const triggerProps = {
    'aria-expanded': ctx.open,
    'aria-haspopup': 'dialog' as const,
    onClick: (event: React.MouseEvent<HTMLElement>) => {
      onClick?.(event);
      if (!event.defaultPrevented) ctx.setOpen(!ctx.open);
    },
  };

  if (asChild && isValidElement(children)) {
    const child = children as React.ReactElement<
      Record<string, unknown> & { ref?: React.Ref<unknown> }
    >;
    return cloneElement(child, {
      ...rest,
      ...child.props,
      ...triggerProps,
      // eslint-disable-next-line react-hooks/refs -- composing internal anchor ref with child/forwarded ref
      ref: mergeRefs(ctx.triggerRef as React.Ref<unknown>, ref as React.Ref<unknown>, child.props.ref),
    });
  }

  return (
    <button
      ref={mergeRefs(ctx.triggerRef, ref)}
      type="button"
      {...triggerProps}
      {...(rest as React.ButtonHTMLAttributes<HTMLButtonElement>)}
    >
      {children}
    </button>
  );
});
PopoverTrigger.displayName = 'Popover.Trigger';

function PopoverPortal({ children }: { children: React.ReactNode }) {
  const ctx = usePopoverContext();
  if (!ctx.open || typeof document === 'undefined') return null;
  return createPortal(children, document.body);
}
PopoverPortal.displayName = 'Popover.Portal';

/** Indicates props for Popover.Positioner configuring placement and X/Y offset. */
export interface PopoverPositionerProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates preferred side relative to trigger. @default 'bottom-start' */
  placement?: Placement;
  /** Indicates horizontal and vertical pixel offset. @default { x: 0, y: 8 } */
  offset?: PositionOffset;
}

const PopoverPositioner = forwardRef<HTMLDivElement, PopoverPositionerProps>(
  ({ placement = 'bottom-start', offset = { x: 0, y: 8 }, className, style, ...rest }, ref) => {
    const ctx = usePopoverContext();
    const pos = usePosition({
      anchor: ctx.triggerRef,
      floatingRef: ctx.floatingRef,
      open: ctx.open,
      options: { placement, offset, arrowSize: 10 },
    });

    const { setArrowStyles } = ctx;
    useEffect(() => {
      setArrowStyles((prev) =>
        prev.left === pos.arrowStyles.left && prev.top === pos.arrowStyles.top
          ? prev
          : pos.arrowStyles,
      );
    }, [pos.arrowStyles, setArrowStyles]);

    return (
      <div
        ref={mergeRefs(ctx.floatingRef, ref)}
        data-placement={pos.placement}
        className={cn(styles.positioner, className)}
        style={{ ...pos.styles, ...style }}
        {...rest}
      />
    );
  },
);
PopoverPositioner.displayName = 'Popover.Positioner';

const PopoverContent = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...rest }, ref) => {
    const ctx = usePopoverContext();
    return (
      <div
        ref={ref}
        role="dialog"
        aria-labelledby={ctx.titleId}
        tabIndex={-1}
        className={cn(styles.content, className)}
        {...rest}
      />
    );
  },
);
PopoverContent.displayName = 'Popover.Content';

const PopoverTitle = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...rest }, ref) => {
    const ctx = usePopoverContext();
    return <div ref={ref} id={ctx.titleId} className={cn(styles.title, className)} {...rest} />;
  },
);
PopoverTitle.displayName = 'Popover.Title';

const PopoverArrow = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, style, ...rest }, ref) => {
    const ctx = usePopoverContext();
    return (
      <div
        ref={ref}
        aria-hidden="true"
        className={cn(styles.arrow, className)}
        style={{ ...ctx.arrowStyles, ...style }}
        {...rest}
      />
    );
  },
);
PopoverArrow.displayName = 'Popover.Arrow';

const PopoverClose = forwardRef<HTMLButtonElement, ButtonBaseProps>(({ onClick, ...rest }, ref) => {
  const ctx = usePopoverContext();
  return (
    <Button
      ref={ref}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) {
          ctx.setOpen(false);
          ctx.triggerRef.current?.focus();
        }
      }}
      {...rest}
    />
  );
});
PopoverClose.displayName = 'Popover.Close';

/** Composite Popover namespace for anchored interactive dialogs. */
export const Popover = {
  Root: PopoverRoot,
  Trigger: PopoverTrigger,
  Portal: PopoverPortal,
  Positioner: PopoverPositioner,
  Content: PopoverContent,
  Title: PopoverTitle,
  Arrow: PopoverArrow,
  Close: PopoverClose,
};

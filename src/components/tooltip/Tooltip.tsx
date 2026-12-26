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
import type { Placement, PositionOffset } from '@/types/common';
import styles from './Tooltip.module.scss';

interface TooltipContextValue {
  open: boolean;
  show: (immediate?: boolean) => void;
  hide: () => void;
  tooltipId: string;
  triggerRef: React.RefObject<HTMLElement | null>;
  floatingRef: React.RefObject<HTMLDivElement | null>;
  arrowStyles: React.CSSProperties;
  setArrowStyles: React.Dispatch<React.SetStateAction<React.CSSProperties>>;
}

const TooltipContext = createContext<TooltipContextValue | null>(null);

function useTooltipContext(): TooltipContextValue {
  const ctx = useContext(TooltipContext);
  if (!ctx) throw new Error('Tooltip sub-components must be used inside Tooltip.Root.');
  return ctx;
}

/** Indicates configuration props for Tooltip.Root managing delayed visibility. */
export interface TooltipRootProps {
  /** Indicates Tooltip sub-components. */
  children: React.ReactNode;
  /** Indicates controlled open state. */
  open?: boolean;
  /** Indicates uncontrolled initial open state. @default false */
  defaultOpen?: boolean;
  /** Indicates a callback fired when visibility changes. */
  onOpenChange?: (open: boolean) => void;
  /** Indicates hover/focus open delay in milliseconds. @default 500 */
  delay?: number;
  /** Indicates whether the tooltip is suppressed. @default false */
  disabled?: boolean;
}

function TooltipRoot({
  children,
  open,
  defaultOpen = false,
  onOpenChange,
  delay = 500,
  disabled = false,
}: TooltipRootProps) {
  const tooltipId = `tooltip-${useId()}`;
  const triggerRef = useRef<HTMLElement>(null);
  const floatingRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const [arrowStyles, setArrowStyles] = useState<React.CSSProperties>({});

  const isOpen = !disabled && (open ?? uncontrolledOpen);

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const setOpen = useCallback(
    (next: boolean) => {
      if (open === undefined) setUncontrolledOpen(next);
      onOpenChange?.(next);
    },
    [onOpenChange, open],
  );

  const show = useCallback(
    (immediate = false) => {
      if (disabled) return;
      clearTimer();
      if (immediate || delay <= 0) {
        setOpen(true);
      } else {
        timerRef.current = window.setTimeout(() => setOpen(true), delay);
      }
    },
    [delay, disabled, setOpen],
  );

  const hide = useCallback(() => {
    clearTimer();
    setOpen(false);
  }, [setOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        hide();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [hide, isOpen]);

  useEffect(() => () => clearTimer(), []);

  const ctx = useMemo<TooltipContextValue>(
    () => ({
      open: isOpen,
      show,
      hide,
      tooltipId,
      triggerRef,
      floatingRef,
      arrowStyles,
      setArrowStyles,
    }),
    [arrowStyles, hide, isOpen, show, tooltipId],
  );

  return <TooltipContext.Provider value={ctx}>{children}</TooltipContext.Provider>;
}
TooltipRoot.displayName = 'Tooltip.Root';

/** Indicates props for Tooltip.Trigger attaching aria-describedby and pointer/focus handlers. */
export interface TooltipTriggerProps extends React.HTMLAttributes<HTMLElement> {
  /** Indicates whether handlers merge onto the single child element. @default true */
  asChild?: boolean;
}

const TooltipTrigger = forwardRef<HTMLElement, TooltipTriggerProps>(
  ({ asChild = true, children, onMouseEnter, onMouseLeave, onFocus, onBlur, ...rest }, ref) => {
    const ctx = useTooltipContext();
    const handlers = {
      'aria-describedby': ctx.open ? ctx.tooltipId : undefined,
      onMouseEnter: (e: React.MouseEvent<HTMLElement>) => {
        onMouseEnter?.(e);
        ctx.show();
      },
      onMouseLeave: (e: React.MouseEvent<HTMLElement>) => {
        onMouseLeave?.(e);
        ctx.hide();
      },
      onFocus: (e: React.FocusEvent<HTMLElement>) => {
        onFocus?.(e);
        ctx.show();
      },
      onBlur: (e: React.FocusEvent<HTMLElement>) => {
        onBlur?.(e);
        ctx.hide();
      },
    };

    if (asChild && isValidElement(children)) {
      const child = children as React.ReactElement<
        Record<string, unknown> & { ref?: React.Ref<unknown> }
      >;
      return cloneElement(child, {
        ...rest,
        ...child.props,
        ...handlers,
        // eslint-disable-next-line react-hooks/refs -- composing internal anchor ref with child/forwarded ref
        ref: mergeRefs(ctx.triggerRef as React.Ref<unknown>, ref as React.Ref<unknown>, child.props.ref),
      });
    }

    return (
      <span
        ref={mergeRefs(ctx.triggerRef, ref)}
        tabIndex={0}
        {...handlers}
        {...rest}
      >
        {children}
      </span>
    );
  },
);
TooltipTrigger.displayName = 'Tooltip.Trigger';

function TooltipPortal({ children }: { children: React.ReactNode }) {
  const ctx = useTooltipContext();
  if (!ctx.open || typeof document === 'undefined') return null;
  return createPortal(children, document.body);
}
TooltipPortal.displayName = 'Tooltip.Portal';

/** Indicates props for Tooltip.Positioner configuring placement and X/Y offset. */
export interface TooltipPositionerProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates preferred side relative to trigger. @default 'bottom' */
  placement?: Placement;
  /** Indicates horizontal and vertical offset in pixels. @default { x: 0, y: 6 } */
  offset?: PositionOffset;
}

const TooltipPositioner = forwardRef<HTMLDivElement, TooltipPositionerProps>(
  ({ placement = 'bottom', offset = { x: 0, y: 6 }, className, style, ...rest }, ref) => {
    const ctx = useTooltipContext();
    const pos = usePosition({
      anchor: ctx.triggerRef,
      floatingRef: ctx.floatingRef,
      open: ctx.open,
      options: { placement, offset, arrowSize: 8 },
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
TooltipPositioner.displayName = 'Tooltip.Positioner';

/** Indicates props for Tooltip.Content bubble (role="tooltip"). */
export interface TooltipContentProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates an optional shortcut hint displayed inline. */
  shortcut?: string;
}

const TooltipContent = forwardRef<HTMLDivElement, TooltipContentProps>(
  ({ shortcut, className, children, ...rest }, ref) => {
    const ctx = useTooltipContext();
    return (
      <div
        ref={ref}
        id={ctx.tooltipId}
        role="tooltip"
        className={cn(styles.content, className)}
        {...rest}
      >
        <span>{children}</span>
        {shortcut ? <span className={styles.shortcut}>{shortcut}</span> : null}
      </div>
    );
  },
);
TooltipContent.displayName = 'Tooltip.Content';

/** Indicates props for Tooltip.Arrow pointing to the trigger element. */
export type TooltipArrowProps = React.HTMLAttributes<HTMLDivElement>;

const TooltipArrow = forwardRef<HTMLDivElement, TooltipArrowProps>(
  ({ className, style, ...rest }, ref) => {
    const ctx = useTooltipContext();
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
TooltipArrow.displayName = 'Tooltip.Arrow';

/** Composite Tooltip namespace powered by usePosition and portal rendering. */
export const Tooltip = {
  Root: TooltipRoot,
  Trigger: TooltipTrigger,
  Portal: TooltipPortal,
  Positioner: TooltipPositioner,
  Content: TooltipContent,
  Arrow: TooltipArrow,
};

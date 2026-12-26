import {
  cloneElement,
  createContext,
  forwardRef,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/cn';
import { mergeRefs } from '@/lib/mergeRefs';
import { usePosition } from '@/hooks/usePosition';
import { useClickOutside } from '@/hooks/useClickOutside';
import type { AnchorRef, Placement, PositionOffset } from '@/types/common';
import styles from './DropdownMenu.module.scss';

export interface MenuContextValue {
  open: boolean;
  setOpen: (next: boolean) => void;
  anchor: AnchorRef | null;
  triggerRef: React.RefObject<HTMLElement | null>;
  floatingRef: React.RefObject<HTMLDivElement | null>;
}

export const MenuContext = createContext<MenuContextValue | null>(null);

function useMenuContext(): MenuContextValue {
  const ctx = useContext(MenuContext);
  if (!ctx) throw new Error('Menu sub-components must be used inside DropdownMenu.Root or ContextMenu.Root.');
  return ctx;
}

/** Indicates configuration props for DropdownMenu.Root. */
export interface DropdownMenuRootProps {
  /** Indicates DropdownMenu sub-components. */
  children: React.ReactNode;
  /** Indicates controlled open state. */
  open?: boolean;
  /** Indicates uncontrolled initial open state. @default false */
  defaultOpen?: boolean;
  /** Indicates a callback fired when open state changes. */
  onOpenChange?: (open: boolean) => void;
}

function DropdownMenuRoot({
  children,
  open,
  defaultOpen = false,
  onOpenChange,
}: DropdownMenuRootProps) {
  const triggerRef = useRef<HTMLElement>(null);
  const floatingRef = useRef<HTMLDivElement>(null);
  const [uncontrolled, setUncontrolled] = useState(defaultOpen);
  const isOpen = open ?? uncontrolled;

  const setOpen = useCallback(
    (next: boolean) => {
      if (open === undefined) setUncontrolled(next);
      onOpenChange?.(next);
    },
    [onOpenChange, open],
  );

  useClickOutside([triggerRef, floatingRef], () => setOpen(false), isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown, true);
    return () => document.removeEventListener('keydown', onKeyDown, true);
  }, [isOpen, setOpen]);

  const ctx = useMemo<MenuContextValue>(
    () => ({ open: isOpen, setOpen, anchor: triggerRef, triggerRef, floatingRef }),
    [isOpen, setOpen],
  );

  return <MenuContext.Provider value={ctx}>{children}</MenuContext.Provider>;
}
DropdownMenuRoot.displayName = 'DropdownMenu.Root';

const DropdownMenuTrigger = forwardRef<
  HTMLElement,
  React.HTMLAttributes<HTMLElement> & { asChild?: boolean }
>(({ asChild = true, onClick, onKeyDown, children, ...rest }, ref) => {
  const ctx = useMenuContext();
  const handlers = {
    'aria-haspopup': 'menu' as const,
    'aria-expanded': ctx.open,
    onClick: (event: React.MouseEvent<HTMLElement>) => {
      onClick?.(event);
      if (!event.defaultPrevented) ctx.setOpen(!ctx.open);
    },
    onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => {
      onKeyDown?.(event);
      if (!event.defaultPrevented && (event.key === 'ArrowDown' || event.key === 'Enter')) {
        event.preventDefault();
        ctx.setOpen(true);
      }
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
    <button
      ref={mergeRefs(ctx.triggerRef, ref)}
      type="button"
      {...handlers}
      {...(rest as React.ButtonHTMLAttributes<HTMLButtonElement>)}
    >
      {children}
    </button>
  );
});
DropdownMenuTrigger.displayName = 'DropdownMenu.Trigger';

function MenuPortal({ children }: { children: React.ReactNode }) {
  const ctx = useMenuContext();
  if (!ctx.open || typeof document === 'undefined') return null;
  return createPortal(children, document.body);
}
MenuPortal.displayName = 'DropdownMenu.Portal';

/** Indicates props for DropdownMenu.Positioner configuring placement and X/Y offset. */
export interface DropdownMenuPositionerProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates preferred menu placement. @default 'bottom-end' */
  placement?: Placement;
  /** Indicates horizontal and vertical pixel offset. @default { x: 0, y: 4 } */
  offset?: PositionOffset;
}

const MenuPositioner = forwardRef<HTMLDivElement, DropdownMenuPositionerProps>(
  ({ placement = 'bottom-end', offset = { x: 0, y: 4 }, className, style, ...rest }, ref) => {
    const ctx = useMenuContext();
    const pos = usePosition({
      anchor: ctx.anchor,
      floatingRef: ctx.floatingRef,
      open: ctx.open,
      options: { placement, offset },
    });

    return (
      <div
        ref={mergeRefs(ctx.floatingRef, ref)}
        data-placement={pos.placement}
        data-portal-layer="menu"
        className={cn(styles.positioner, className)}
        style={{ ...pos.styles, ...style }}
        {...rest}
      />
    );
  },
);
MenuPositioner.displayName = 'DropdownMenu.Positioner';

const MenuContent = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, onKeyDown, ...rest }, ref) => {
    const internalRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      const first = internalRef.current?.querySelector<HTMLElement>(
        '[role="menuitem"]:not([data-disabled])',
      );
      first?.focus();
    }, []);

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented) return;
      const items = Array.from(
        event.currentTarget.querySelectorAll<HTMLElement>(
          '[role="menuitem"]:not([data-disabled])',
        ),
      );
      if (items.length === 0) return;

      const idx = items.findIndex((el) => el === document.activeElement);
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        items[(idx + 1) % items.length]?.focus();
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        items[(idx - 1 + items.length) % items.length]?.focus();
      } else if (event.key === 'Home') {
        event.preventDefault();
        items[0]?.focus();
      } else if (event.key === 'End') {
        event.preventDefault();
        items[items.length - 1]?.focus();
      }
    };

    return (
      <div
        ref={mergeRefs(internalRef, ref)}
        role="menu"
        className={cn(styles.content, className)}
        onKeyDown={handleKeyDown}
        {...rest}
      />
    );
  },
);
MenuContent.displayName = 'DropdownMenu.Content';

const MenuGroup = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...rest }, ref) => (
    <div ref={ref} role="group" className={cn(styles.group, className)} {...rest} />
  ),
);
MenuGroup.displayName = 'DropdownMenu.Group';

const MenuLabel = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...rest }, ref) => (
    <div ref={ref} className={cn(styles.label, className)} {...rest} />
  ),
);
MenuLabel.displayName = 'DropdownMenu.Label';

/** Indicates props for DropdownMenu.Item action entry (role="menuitem"). */
export interface DropdownMenuItemProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates an optional leading icon. */
  icon?: React.ReactNode;
  /** Indicates an optional trailing shortcut hint. */
  shortcut?: string;
  /** Indicates visual emphasis tone. @default 'default' */
  tone?: 'default' | 'danger';
  /** Indicates whether selection is disabled. @default false */
  disabled?: boolean;
  /** Indicates a callback fired on click or Enter/Space activation. */
  onSelect?: () => void;
}

const MenuItem = forwardRef<HTMLDivElement, DropdownMenuItemProps>(
  (
    {
      icon,
      shortcut,
      tone = 'default',
      disabled = false,
      onSelect,
      onClick,
      onKeyDown,
      className,
      children,
      ...rest
    },
    ref,
  ) => {
    const ctx = useMenuContext();

    const activate = () => {
      if (disabled) return;
      onSelect?.();
      ctx.setOpen(false);
      ctx.triggerRef.current?.focus();
    };

    return (
      <div
        ref={ref}
        role="menuitem"
        tabIndex={disabled ? -1 : -1}
        aria-disabled={disabled || undefined}
        data-tone={tone}
        data-disabled={disabled ? '' : undefined}
        className={cn(styles.item, className)}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) activate();
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (!event.defaultPrevented && (event.key === 'Enter' || event.key === ' ')) {
            event.preventDefault();
            activate();
          }
        }}
        {...rest}
      >
        <span className={styles.itemMain}>
          {icon ? <span aria-hidden="true">{icon}</span> : null}
          <span>{children}</span>
        </span>
        {shortcut ? <span className={styles.shortcut}>{shortcut}</span> : null}
      </div>
    );
  },
);
MenuItem.displayName = 'DropdownMenu.Item';

const MenuSeparator = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...rest }, ref) => (
    <div ref={ref} role="separator" className={cn(styles.separator, className)} {...rest} />
  ),
);
MenuSeparator.displayName = 'DropdownMenu.Separator';

/** Composite DropdownMenu namespace implementing roving-focus menu semantics. */
export const DropdownMenu = {
  Root: DropdownMenuRoot,
  Trigger: DropdownMenuTrigger,
  Portal: MenuPortal,
  Positioner: MenuPositioner,
  Content: MenuContent,
  Group: MenuGroup,
  Label: MenuLabel,
  Item: MenuItem,
  Separator: MenuSeparator,
};

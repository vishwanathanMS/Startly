import {
  cloneElement,
  forwardRef,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { mergeRefs } from '@/lib/mergeRefs';
import { useClickOutside } from '@/hooks/useClickOutside';
import { DropdownMenu, MenuContext, type MenuContextValue } from '@/components/dropdown-menu';
import type { VirtualElement } from '@/types/common';

/** Indicates configuration props for ContextMenu.Root using a virtual pointer anchor. */
export interface ContextMenuRootProps {
  /** Indicates Trigger surface and Portal/Content sub-components. */
  children: React.ReactNode;
  /** Indicates whether right-click menu opening is disabled. @default false */
  disabled?: boolean;
  /** Indicates a callback fired when open state changes. */
  onOpenChange?: (open: boolean) => void;
}

interface ContextMenuExtValue extends MenuContextValue {
  disabled: boolean;
  openAtPoint: (x: number, y: number) => void;
}

function createPointAnchor(x: number, y: number): VirtualElement {
  return {
    getBoundingClientRect: () =>
      ({
        left: x,
        top: y,
        right: x,
        bottom: y,
        width: 0,
        height: 0,
        x,
        y,
        toJSON: () => ({}),
      }) as DOMRect,
  };
}

function ContextMenuRoot({ children, disabled = false, onOpenChange }: ContextMenuRootProps) {
  const triggerRef = useRef<HTMLElement>(null);
  const floatingRef = useRef<HTMLDivElement>(null);
  const [open, setOpenState] = useState(false);
  const [pointAnchor, setPointAnchor] = useState<VirtualElement>(() => createPointAnchor(0, 0));

  const setOpen = useCallback(
    (next: boolean) => {
      if (disabled && next) return;
      setOpenState(next);
      onOpenChange?.(next);
    },
    [disabled, onOpenChange],
  );

  const openAtPoint = useCallback(
    (x: number, y: number) => {
      if (disabled) return;
      setPointAnchor(createPointAnchor(x, y));
      setOpen(true);
    },
    [disabled, setOpen],
  );

  useClickOutside([floatingRef], () => setOpen(false), open);

  useEffect(() => {
    if (!open) return;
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
  }, [open, setOpen]);

  const ctx = useMemo<ContextMenuExtValue>(
    () => ({
      open,
      setOpen,
      anchor: pointAnchor,
      triggerRef,
      floatingRef,
      disabled,
      openAtPoint,
    }),
    [disabled, open, openAtPoint, pointAnchor, setOpen],
  );

  return <MenuContext.Provider value={ctx}>{children}</MenuContext.Provider>;
}
ContextMenuRoot.displayName = 'ContextMenu.Root';

const ContextMenuTrigger = forwardRef<
  HTMLElement,
  React.HTMLAttributes<HTMLElement> & { asChild?: boolean }
>(({ asChild = true, onContextMenu, onKeyDown, children, ...rest }, ref) => {
  const ctx = useContext(MenuContext) as ContextMenuExtValue | null;
  if (!ctx) throw new Error('ContextMenu.Trigger must be used inside ContextMenu.Root.');

  const handlers = {
    onContextMenu: (event: React.MouseEvent<HTMLElement>) => {
      onContextMenu?.(event);
      if (ctx.disabled) return;
      event.preventDefault();
      ctx.openAtPoint(event.clientX, event.clientY);
    },
    onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => {
      onKeyDown?.(event);
      if (
        !event.defaultPrevented &&
        !ctx.disabled &&
        ((event.shiftKey && event.key === 'F10') || event.key === 'ContextMenu')
      ) {
        event.preventDefault();
        const rect = event.currentTarget.getBoundingClientRect();
        ctx.openAtPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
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
    <div ref={mergeRefs(ctx.triggerRef, ref)} {...handlers} {...rest}>
      {children}
    </div>
  );
});
ContextMenuTrigger.displayName = 'ContextMenu.Trigger';

/** Composite ContextMenu namespace sharing DropdownMenu parts via a virtual pointer anchor. */
export const ContextMenu = {
  Root: ContextMenuRoot,
  Trigger: ContextMenuTrigger,
  Portal: DropdownMenu.Portal,
  Positioner: DropdownMenu.Positioner,
  Content: DropdownMenu.Content,
  Group: DropdownMenu.Group,
  Label: DropdownMenu.Label,
  Item: DropdownMenu.Item,
  Separator: DropdownMenu.Separator,
};

import {
  createContext,
  forwardRef,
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
import { useScrollLock } from '@/hooks/useScrollLock';
import { isTopOverlay, pushOverlay, removeOverlay } from '@/lib/overlayStack';
import { fuzzyMatch } from '@/lib/fuzzy';
import { Icon } from '@/components/icon';
import { Kbd } from '@/components/kbd';
import styles from './CommandPalette.module.scss';

interface PaletteContextValue {
  open: boolean;
  setOpen: (next: boolean) => void;
  query: string;
  setQuery: (q: string) => void;
  listboxId: string;
  activeId: string | null;
  setActiveId: (id: string | null) => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
  listRef: React.RefObject<HTMLDivElement | null>;
  visibleCount: number;
  registerMatch: (value: string, matches: boolean) => void;
}

const PaletteContext = createContext<PaletteContextValue | null>(null);

function usePaletteContext(): PaletteContextValue {
  const ctx = useContext(PaletteContext);
  if (!ctx) throw new Error('CommandPalette sub-components must be used inside CommandPalette.Root.');
  return ctx;
}

/** Indicates configuration props for CommandPalette.Root. */
export interface CommandPaletteRootProps {
  /** Indicates CommandPalette sub-components. */
  children: React.ReactNode;
  /** Indicates controlled open state. */
  open: boolean;
  /** Indicates a callback fired when open state changes (query resets on close). */
  onOpenChange: (open: boolean) => void;
  /** Indicates controlled search query text. */
  query?: string;
  /** Indicates a callback fired when the query text updates. */
  onQueryChange?: (query: string) => void;
}

function CommandPaletteRoot({
  children,
  open,
  onOpenChange,
  query,
  onQueryChange,
}: CommandPaletteRootProps) {
  const listboxId = `palette-list-${useId()}`;
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);
  const matchesMap = useRef(new Map<string, boolean>());

  const [uncontrolledQuery, setUncontrolledQuery] = useState('');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(0);

  const currentQuery = query ?? uncontrolledQuery;

  const setQuery = useCallback(
    (q: string) => {
      if (query === undefined) setUncontrolledQuery(q);
      onQueryChange?.(q);
    },
    [onQueryChange, query],
  );

  const setOpen = useCallback(
    (next: boolean) => {
      onOpenChange(next);
      if (!next) {
        setQuery('');
        setActiveId(null);
      }
    },
    [onOpenChange, setQuery],
  );

  const registerMatch = useCallback((value: string, matches: boolean) => {
    matchesMap.current.set(value, matches);
    let count = 0;
    for (const v of matchesMap.current.values()) {
      if (v) count += 1;
    }
    setVisibleCount(count);
  }, []);

  useScrollLock(open);

  useEffect(() => {
    if (!open) return;
    const overlayId = Symbol('command-palette');
    pushOverlay(overlayId);
    prevFocusRef.current = document.activeElement as HTMLElement | null;
    inputRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isTopOverlay(overlayId)) {
        event.preventDefault();
        setOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      removeOverlay(overlayId);
      document.removeEventListener('keydown', onKeyDown);
      if (prevFocusRef.current?.isConnected) {
        prevFocusRef.current.focus();
      }
    };
  }, [open, setOpen]);

  const ctx = useMemo<PaletteContextValue>(
    () => ({
      open,
      setOpen,
      query: currentQuery,
      setQuery,
      listboxId,
      activeId,
      setActiveId,
      inputRef,
      listRef,
      visibleCount,
      registerMatch,
    }),
    [activeId, currentQuery, listboxId, open, registerMatch, setOpen, setQuery, visibleCount],
  );

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <PaletteContext.Provider value={ctx}>
      {children}
    </PaletteContext.Provider>,
    document.body,
  );
}
CommandPaletteRoot.displayName = 'CommandPalette.Root';

const CommandPaletteBackdrop = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, onClick, ...rest }, ref) => {
    const ctx = usePaletteContext();
    return (
      <div
        ref={ref}
        aria-hidden="true"
        className={cn(styles.backdrop, className)}
        onClick={(event) => {
          onClick?.(event);
          ctx.setOpen(false);
        }}
        {...rest}
      />
    );
  },
);
CommandPaletteBackdrop.displayName = 'CommandPalette.Backdrop';

const CommandPaletteContent = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...rest }, ref) => (
    <div className={styles.positioner}>
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className={cn(styles.content, className)}
        {...rest}
      />
    </div>
  ),
);
CommandPaletteContent.displayName = 'CommandPalette.Content';

const CommandPaletteInput = forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ placeholder = 'Type a command or search…', className, onKeyDown, ...rest }, ref) => {
  const ctx = usePaletteContext();

  const moveActive = (delta: 1 | -1) => {
    const options = Array.from(
      ctx.listRef.current?.querySelectorAll<HTMLElement>(
        '[role="option"]:not([data-disabled])',
      ) ?? [],
    );
    if (options.length === 0) return;
    const idx = options.findIndex((el) => el.id === ctx.activeId);
    const nextIdx =
      idx === -1
        ? delta === 1
          ? 0
          : options.length - 1
        : (idx + delta + options.length) % options.length;
    ctx.setActiveId(options[nextIdx]?.id ?? null);
  };

  return (
    <div className={styles.inputWrap}>
      <Icon name="search" size={16} />
      <input
        ref={mergeRefs(ctx.inputRef, ref)}
        type="text"
        role="combobox"
        aria-expanded="true"
        aria-controls={ctx.listboxId}
        aria-activedescendant={ctx.activeId ?? undefined}
        aria-label="Search commands"
        value={ctx.query}
        placeholder={placeholder}
        className={cn(styles.input, className)}
        onChange={(event) => {
          ctx.setQuery(event.target.value);
          ctx.setActiveId(null);
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.defaultPrevented) return;
          if (event.key === 'ArrowDown') {
            event.preventDefault();
            moveActive(1);
          } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            moveActive(-1);
          } else if (event.key === 'Enter' && ctx.activeId) {
            event.preventDefault();
            document.getElementById(ctx.activeId)?.click();
          }
        }}
        {...rest}
      />
      <Kbd size="sm">Esc</Kbd>
    </div>
  );
});
CommandPaletteInput.displayName = 'CommandPalette.Input';

const CommandPaletteList = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, children, ...rest }, ref) => {
    const ctx = usePaletteContext();
    return (
      <>
        <div
          ref={mergeRefs(ctx.listRef, ref)}
          id={ctx.listboxId}
          role="listbox"
          className={cn(styles.list, className)}
          {...rest}
        >
          {children}
        </div>
        <span className="sr-only" aria-live="polite">
          {ctx.visibleCount} result{ctx.visibleCount === 1 ? '' : 's'} available
        </span>
      </>
    );
  },
);
CommandPaletteList.displayName = 'CommandPalette.List';

/** Indicates props for CommandPalette.Group heading container. */
export interface CommandPaletteGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates visible heading label for the command group. */
  heading: React.ReactNode;
}

const CommandPaletteGroup = forwardRef<HTMLDivElement, CommandPaletteGroupProps>(
  ({ heading, className, children, ...rest }, ref) => (
    <div ref={ref} role="group" className={cn(styles.group, className)} {...rest}>
      <div className={styles.heading}>{heading}</div>
      {children}
    </div>
  ),
);
CommandPaletteGroup.displayName = 'CommandPalette.Group';

/** Indicates props for CommandPalette.Item row (role="option"). */
export interface CommandPaletteItemProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates unique command identifier. */
  value: string;
  /** Indicates extra search keywords used by fuzzy matching. */
  keywords?: string[];
  /** Indicates an optional leading icon. */
  icon?: React.ReactNode;
  /** Indicates optional trailing shortcut key labels. */
  shortcut?: string[];
  /** Indicates whether selection is disabled. @default false */
  disabled?: boolean;
  /** Indicates a callback fired when selected via click or Enter. */
  onSelect?: () => void;
}

const CommandPaletteItem = forwardRef<HTMLDivElement, CommandPaletteItemProps>(
  (
    {
      value,
      keywords,
      icon,
      shortcut,
      disabled = false,
      onSelect,
      onClick,
      className,
      children,
      ...rest
    },
    ref,
  ) => {
    const ctx = usePaletteContext();
    const { registerMatch } = ctx;
    const itemId = `palette-item-${useId()}`;
    const labelText = typeof children === 'string' ? children : value;
    const haystack = [labelText, ...(keywords ?? [])].join(' ');
    const matched = !ctx.query.trim() || fuzzyMatch(ctx.query, haystack) !== null;

    useEffect(() => {
      registerMatch(value, matched);
      return () => registerMatch(value, false);
    }, [matched, registerMatch, value]);

    if (!matched) return null;

    const isActive = ctx.activeId === itemId;

    return (
      <div
        ref={ref}
        id={itemId}
        role="option"
        aria-selected={isActive}
        aria-disabled={disabled || undefined}
        data-active={isActive ? '' : undefined}
        data-disabled={disabled ? '' : undefined}
        className={cn(styles.item, className)}
        onMouseEnter={() => {
          if (!disabled) ctx.setActiveId(itemId);
        }}
        onClick={(event) => {
          onClick?.(event);
          if (!disabled && !event.defaultPrevented) {
            onSelect?.();
            ctx.setOpen(false);
          }
        }}
        {...rest}
      >
        <span className={styles.itemMain}>
          {icon ? <span aria-hidden="true">{icon}</span> : null}
          <span>{children}</span>
        </span>
        {shortcut ? <Kbd size="sm" keys={shortcut} /> : null}
      </div>
    );
  },
);
CommandPaletteItem.displayName = 'CommandPalette.Item';

const CommandPaletteEmpty = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...rest }, ref) => {
    const ctx = usePaletteContext();
    if (ctx.visibleCount > 0) return null;
    return <div ref={ref} className={cn(styles.empty, className)} {...rest} />;
  },
);
CommandPaletteEmpty.displayName = 'CommandPalette.Empty';

/** Composite CommandPalette namespace implementing fuzzy combobox + listbox semantics. */
export const CommandPalette = {
  Root: CommandPaletteRoot,
  Backdrop: CommandPaletteBackdrop,
  Content: CommandPaletteContent,
  Input: CommandPaletteInput,
  List: CommandPaletteList,
  Group: CommandPaletteGroup,
  Item: CommandPaletteItem,
  Empty: CommandPaletteEmpty,
};

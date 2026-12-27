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
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/cn';
import { mergeRefs } from '@/lib/mergeRefs';
import { usePosition } from '@/hooks/usePosition';
import { useClickOutside } from '@/hooks/useClickOutside';
import { Input, type InputProps } from '@/components/input';
import { useFormField } from '@/components/form-field';
import type { Placement, PositionOffset } from '@/types/common';
import styles from './Select.module.scss';

interface SelectContextValue {
  open: boolean;
  setOpen: (next: boolean) => void;
  value: string;
  selectValue: (next: string, label: string) => void;
  selectedLabel: string;
  registerLabel: (value: string, label: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  searchable: boolean;
  disabled: boolean;
  invalid: boolean;
  listboxId: string;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
  contentRef: React.RefObject<HTMLDivElement | null>;
  visibleItemCount: number;
  registerMatch: (value: string, matches: boolean | null) => void;
}

const SelectContext = createContext<SelectContextValue | null>(null);

function useSelectContext(): SelectContextValue {
  const ctx = useContext(SelectContext);
  if (!ctx) {
    throw new Error('Select sub-components must be used inside Select.Root.');
  }
  return ctx;
}

/** Indicates configuration props for Select.Root managing selection and dropdown state. */
export interface SelectRootProps {
  /** Indicates composite Select sub-components. */
  children: React.ReactNode;
  /** Indicates the controlled selected value. */
  value?: string;
  /** Indicates the uncontrolled initial value. */
  defaultValue?: string;
  /** Indicates a callback fired when an option is selected. */
  onChange?: (value: string) => void;
  /** Indicates the controlled dropdown open state. */
  open?: boolean;
  /** Indicates the uncontrolled initial open state. @default false */
  defaultOpen?: boolean;
  /** Indicates a callback fired when dropdown open state changes. */
  onOpenChange?: (open: boolean) => void;
  /** Indicates whether the select is disabled. @default false */
  disabled?: boolean;
  /** Indicates validation error state (sets aria-invalid). @default false */
  invalid?: boolean;
  /** Indicates client-side option filtering via Select.Search. @default false */
  searchable?: boolean;
}

function SelectRoot({
  children,
  value,
  defaultValue = '',
  onChange,
  open,
  defaultOpen = false,
  onOpenChange,
  disabled,
  invalid,
  searchable = false,
}: SelectRootProps) {
  const field = useFormField();
  const listboxId = `select-listbox-${useId()}`;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const matchesMap = useRef(new Map<string, boolean>());

  const [uncontrolledVal, setUncontrolledVal] = useState(defaultValue);
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const [searchQuery, setSearchQuery] = useState('');
  const [labelsMap, setLabelsMap] = useState<Record<string, string>>({});
  const [visibleItemCount, setVisibleItemCount] = useState(1);

  const activeValue = value ?? uncontrolledVal;
  const isOpen = open ?? uncontrolledOpen;
  const isDisabled = disabled ?? field?.disabled ?? false;
  const isInvalid = invalid ?? field?.invalid ?? false;

  const setOpen = useCallback(
    (next: boolean) => {
      if (isDisabled && next) return;
      if (open === undefined) setUncontrolledOpen(next);
      onOpenChange?.(next);
      if (!next) {
        setSearchQuery('');
      }
    },
    [isDisabled, onOpenChange, open],
  );

  const registerLabel = useCallback((itemVal: string, label: string) => {
    setLabelsMap((prev) => (prev[itemVal] === label ? prev : { ...prev, [itemVal]: label }));
  }, []);

  const registerMatch = useCallback((itemVal: string, matches: boolean | null) => {
    if (matches === null) {
      matchesMap.current.delete(itemVal);
    } else {
      matchesMap.current.set(itemVal, matches);
    }
    let count = 0;
    for (const v of matchesMap.current.values()) {
      if (v) count += 1;
    }
    setVisibleItemCount(count);
  }, []);

  const selectValue = useCallback(
    (next: string, label: string) => {
      if (value === undefined) setUncontrolledVal(next);
      setLabelsMap((prev) => (prev[next] === label ? prev : { ...prev, [next]: label }));
      onChange?.(next);
      setOpen(false);
      triggerRef.current?.focus();
    },
    [onChange, setOpen, value],
  );

  useClickOutside([triggerRef, contentRef], () => setOpen(false), isOpen);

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

  const ctx = useMemo<SelectContextValue>(
    () => ({
      open: isOpen,
      setOpen,
      value: activeValue,
      selectValue,
      selectedLabel: labelsMap[activeValue] ?? '',
      registerLabel,
      searchQuery,
      setSearchQuery,
      searchable,
      disabled: isDisabled,
      invalid: isInvalid,
      listboxId,
      triggerRef,
      contentRef,
      visibleItemCount,
      registerMatch,
    }),
    [
      activeValue,
      isDisabled,
      isInvalid,
      isOpen,
      labelsMap,
      listboxId,
      registerLabel,
      registerMatch,
      searchQuery,
      searchable,
      selectValue,
      setOpen,
      visibleItemCount,
    ],
  );

  return <SelectContext.Provider value={ctx}>{children}</SelectContext.Provider>;
}
SelectRoot.displayName = 'Select.Root';

/** Indicates props for Select.Trigger button opening the listbox. */
export type SelectTriggerProps = React.ButtonHTMLAttributes<HTMLButtonElement>;

const SelectTrigger = forwardRef<HTMLButtonElement, SelectTriggerProps>(
  ({ className, onClick, onKeyDown, children, ...rest }, ref) => {
    const ctx = useSelectContext();
    const field = useFormField();

    return (
      <button
        ref={mergeRefs(ctx.triggerRef, ref)}
        id={field?.controlId}
        type="button"
        disabled={ctx.disabled}
        aria-haspopup="listbox"
        aria-expanded={ctx.open}
        aria-controls={ctx.open ? ctx.listboxId : undefined}
        aria-invalid={ctx.invalid || undefined}
        data-state={ctx.open ? 'open' : 'closed'}
        data-invalid={ctx.invalid ? '' : undefined}
        className={cn(styles.trigger, className)}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) {
            ctx.setOpen(!ctx.open);
          }
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (!event.defaultPrevented && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
            event.preventDefault();
            ctx.setOpen(true);
          }
        }}
        {...rest}
      >
        {children}
        <ChevronDown size={16} className={styles.chevron} aria-hidden="true" />
      </button>
    );
  },
);
SelectTrigger.displayName = 'Select.Trigger';

/** Indicates props for Select.Value displaying current selection or placeholder. */
export interface SelectValueProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Indicates placeholder text when no option is selected. @default 'Select…' */
  placeholder?: string;
}

const SelectValue = forwardRef<HTMLSpanElement, SelectValueProps>(
  ({ placeholder = 'Select…', className, children, ...rest }, ref) => {
    const ctx = useSelectContext();
    const hasValue = Boolean(ctx.value);
    return (
      <span
        ref={ref}
        className={cn(styles.value, className)}
        data-placeholder={hasValue ? undefined : ''}
        {...rest}
      >
        {hasValue ? (children ?? (ctx.selectedLabel || ctx.value)) : placeholder}
      </span>
    );
  },
);
SelectValue.displayName = 'Select.Value';

function SelectPortal({ children }: { children: React.ReactNode }) {
  const ctx = useSelectContext();
  if (!ctx.open || typeof document === 'undefined') return null;
  return createPortal(children, document.body);
}
SelectPortal.displayName = 'Select.Portal';

/** Indicates props for Select.Positioner anchoring the dropdown (matches anchor width). */
export interface SelectPositionerProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates preferred dropdown placement. @default 'bottom-start' */
  placement?: Placement;
  /** Indicates horizontal and vertical offset in pixels. @default { x: 0, y: 6 } */
  offset?: PositionOffset;
}

const SelectPositioner = forwardRef<HTMLDivElement, SelectPositionerProps>(
  ({ placement = 'bottom-start', offset = { x: 0, y: 6 }, className, style, ...rest }, ref) => {
    const ctx = useSelectContext();
    const pos = usePosition({
      anchor: ctx.triggerRef,
      floatingRef: ctx.contentRef,
      open: ctx.open,
      options: { placement, offset, matchAnchorWidth: true },
    });

    return (
      <div
        ref={mergeRefs(ctx.contentRef, ref)}
        className={cn(styles.positioner, className)}
        data-placement={pos.placement}
        data-portal-layer="select"
        style={{ ...pos.styles, ...style }}
        {...rest}
      />
    );
  },
);
SelectPositioner.displayName = 'Select.Positioner';

const SelectContent = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, onKeyDown, ...rest }, ref) => {
    const ctx = useSelectContext();

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented) return;
      const options = Array.from(
        event.currentTarget.querySelectorAll<HTMLElement>(
          '[role="option"]:not([data-disabled])',
        ),
      );
      if (options.length === 0) return;

      const idx = options.findIndex((el) => el === document.activeElement);
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        options[(idx + 1) % options.length]?.focus();
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        options[(idx - 1 + options.length) % options.length]?.focus();
      } else if (event.key === 'Home') {
        event.preventDefault();
        options[0]?.focus();
      } else if (event.key === 'End') {
        event.preventDefault();
        options[options.length - 1]?.focus();
      }
    };

    return (
      <div
        ref={ref}
        id={ctx.listboxId}
        role="listbox"
        className={cn(styles.content, className)}
        onKeyDown={handleKeyDown}
        {...rest}
      />
    );
  },
);
SelectContent.displayName = 'Select.Content';

/** Indicates props for Select.Search filtering options inside the dropdown. */
export type SelectSearchProps = Omit<InputProps, 'size'>;

const SelectSearch = forwardRef<HTMLInputElement, SelectSearchProps>(
  ({ placeholder = 'Filter options…', onChange, ...rest }, ref) => {
    const ctx = useSelectContext();
    return (
      <div className={styles.searchWrap}>
        <Input
          ref={ref}
          size="sm"
          value={ctx.searchQuery}
          placeholder={placeholder}
          onChange={(event) => {
            ctx.setSearchQuery(event.target.value);
            onChange?.(event);
          }}
          {...rest}
        />
      </div>
    );
  },
);
SelectSearch.displayName = 'Select.Search';

const SelectGroup = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...rest }, ref) => (
    <div ref={ref} role="group" className={cn(styles.group, className)} {...rest} />
  ),
);
SelectGroup.displayName = 'Select.Group';

const SelectLabel = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...rest }, ref) => (
    <div ref={ref} className={cn(styles.groupLabel, className)} {...rest} />
  ),
);
SelectLabel.displayName = 'Select.Label';

/** Indicates props for Select.Item option row (role="option"). */
export interface SelectItemProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates the option value submitted on selection. */
  value: string;
  /** Indicates plain text used for filtering/typeahead when children are complex. */
  textValue?: string;
  /** Indicates whether selecting this option is disabled. @default false */
  disabled?: boolean;
}

const SelectItem = forwardRef<HTMLDivElement, SelectItemProps>(
  ({ value, textValue, disabled = false, className, onClick, onKeyDown, children, ...rest }, ref) => {
    const ctx = useSelectContext();
    const labelText = textValue ?? (typeof children === 'string' ? children : value);
    const isSelected = ctx.value === value;
    const matches =
      !ctx.searchable ||
      !ctx.searchQuery.trim() ||
      labelText.toLowerCase().includes(ctx.searchQuery.trim().toLowerCase());

    const { registerLabel, registerMatch } = ctx;

    useEffect(() => {
      registerLabel(value, labelText);
    }, [registerLabel, labelText, value]);

    useEffect(() => {
      registerMatch(value, matches);
      return () => registerMatch(value, null);
    }, [registerMatch, matches, value]);

    if (!matches) return null;

    const activate = () => {
      if (disabled) return;
      ctx.selectValue(value, labelText);
    };

    return (
      <div
        ref={ref}
        role="option"
        aria-selected={isSelected}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : 0}
        data-state={isSelected ? 'checked' : 'unchecked'}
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
        <span>{children}</span>
        {isSelected ? <Check size={14} aria-hidden="true" /> : null}
      </div>
    );
  },
);
SelectItem.displayName = 'Select.Item';

const SelectEmpty = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...rest }, ref) => {
    const ctx = useSelectContext();
    if (ctx.visibleItemCount > 0) return null;
    return <div ref={ref} className={cn(styles.empty, className)} {...rest} />;
  },
);
SelectEmpty.displayName = 'Select.Empty';

/** Composite Select namespace with portal positioning and optional search filtering. */
export const Select = {
  Root: SelectRoot,
  Trigger: SelectTrigger,
  Value: SelectValue,
  Portal: SelectPortal,
  Positioner: SelectPositioner,
  Content: SelectContent,
  Search: SelectSearch,
  Group: SelectGroup,
  Label: SelectLabel,
  Item: SelectItem,
  Empty: SelectEmpty,
};

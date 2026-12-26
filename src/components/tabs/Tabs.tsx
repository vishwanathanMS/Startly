import { createContext, forwardRef, useContext, useId, useState } from 'react';
import { cn } from '@/lib/cn';
import styles from './Tabs.module.scss';

interface TabsContextValue {
  baseId: string;
  activeValue: string;
  orientation: 'horizontal' | 'vertical';
  variant: 'underline' | 'pill';
  selectTab: (val: string) => void;
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabsContext(): TabsContextValue {
  const ctx = useContext(TabsContext);
  if (!ctx) {
    throw new Error('Tabs sub-components must be used inside Tabs.Root.');
  }
  return ctx;
}

/** Indicates configuration props for Tabs.Root managing active tab state. */
export interface TabsRootProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** Indicates the controlled active tab value. */
  value?: string;
  /** Indicates the uncontrolled initial tab value. */
  defaultValue?: string;
  /** Indicates a callback fired when the active tab changes. */
  onChange?: (value: string) => void;
  /** Indicates the tablist axis governing arrow-key navigation. @default 'horizontal' */
  orientation?: 'horizontal' | 'vertical';
  /** Indicates the visual active-tab indicator style. @default 'underline' */
  variant?: 'underline' | 'pill';
}

const TabsRoot = forwardRef<HTMLDivElement, TabsRootProps>(
  (
    {
      value,
      defaultValue = '',
      onChange,
      orientation = 'horizontal',
      variant = 'underline',
      className,
      children,
      ...rest
    },
    ref,
  ) => {
    const baseId = useId();
    const [uncontrolled, setUncontrolled] = useState(defaultValue);
    const activeValue = value ?? uncontrolled;

    const selectTab = (next: string) => {
      if (value === undefined) setUncontrolled(next);
      onChange?.(next);
    };

    return (
      <TabsContext.Provider value={{ baseId, activeValue, orientation, variant, selectTab }}>
        <div
          ref={ref}
          className={cn(styles.root, className)}
          data-orientation={orientation}
          data-variant={variant}
          {...rest}
        >
          {children}
        </div>
      </TabsContext.Provider>
    );
  },
);
TabsRoot.displayName = 'Tabs.Root';

/** Indicates props for Tabs.List container (role="tablist"). */
export type TabsListProps = React.HTMLAttributes<HTMLDivElement>;

const TabsList = forwardRef<HTMLDivElement, TabsListProps>(
  ({ className, onKeyDown, ...rest }, ref) => {
    const ctx = useTabsContext();

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented) return;

      const prevKey = ctx.orientation === 'horizontal' ? 'ArrowLeft' : 'ArrowUp';
      const nextKey = ctx.orientation === 'horizontal' ? 'ArrowRight' : 'ArrowDown';

      if (![prevKey, nextKey, 'Home', 'End'].includes(event.key)) return;

      const tabs = Array.from(
        event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)'),
      );
      if (tabs.length === 0) return;

      const currentIdx = tabs.findIndex((el) => el === document.activeElement);
      let nextIdx = currentIdx;

      if (event.key === nextKey) nextIdx = (currentIdx + 1) % tabs.length;
      else if (event.key === prevKey) nextIdx = (currentIdx - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') nextIdx = 0;
      else if (event.key === 'End') nextIdx = tabs.length - 1;

      event.preventDefault();
      const target = tabs[nextIdx];
      target?.focus();
      const val = target?.getAttribute('data-value');
      if (val !== null && val !== undefined) {
        ctx.selectTab(val);
      }
    };

    return (
      <div
        ref={ref}
        role="tablist"
        aria-orientation={ctx.orientation}
        className={cn(styles.list, className)}
        data-orientation={ctx.orientation}
        data-variant={ctx.variant}
        onKeyDown={handleKeyDown}
        {...rest}
      />
    );
  },
);
TabsList.displayName = 'Tabs.List';

/** Indicates props for Tabs.Trigger button (role="tab"). */
export interface TabsTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Indicates the tab identifier matched with Tabs.Panel. */
  value: string;
  /** Indicates an optional leading icon. */
  icon?: React.ReactNode;
}

const TabsTrigger = forwardRef<HTMLButtonElement, TabsTriggerProps>(
  ({ value, icon, disabled = false, className, onClick, children, ...rest }, ref) => {
    const ctx = useTabsContext();
    const isActive = ctx.activeValue === value;

    return (
      <button
        ref={ref}
        id={`${ctx.baseId}-tab-${value}`}
        type="button"
        role="tab"
        aria-selected={isActive}
        aria-controls={`${ctx.baseId}-panel-${value}`}
        tabIndex={isActive ? 0 : -1}
        disabled={disabled}
        className={cn(styles.trigger, className)}
        data-state={isActive ? 'active' : 'inactive'}
        data-variant={ctx.variant}
        data-orientation={ctx.orientation}
        data-value={value}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented && !disabled) {
            ctx.selectTab(value);
          }
        }}
        {...rest}
      >
        {icon ? <span aria-hidden="true">{icon}</span> : null}
        {children}
      </button>
    );
  },
);
TabsTrigger.displayName = 'Tabs.Trigger';

/** Indicates props for Tabs.Panel region (role="tabpanel"). */
export interface TabsPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates the tab identifier controlling panel visibility. */
  value: string;
  /** Indicates whether hidden panels remain mounted in the DOM. @default false */
  keepMounted?: boolean;
}

const TabsPanel = forwardRef<HTMLDivElement, TabsPanelProps>(
  ({ value, keepMounted = false, className, ...rest }, ref) => {
    const ctx = useTabsContext();
    const isActive = ctx.activeValue === value;

    if (!isActive && !keepMounted) return null;

    return (
      <div
        ref={ref}
        id={`${ctx.baseId}-panel-${value}`}
        role="tabpanel"
        aria-labelledby={`${ctx.baseId}-tab-${value}`}
        hidden={!isActive}
        tabIndex={0}
        className={cn(styles.panel, className)}
        data-state={isActive ? 'active' : 'inactive'}
        {...rest}
      />
    );
  },
);
TabsPanel.displayName = 'Tabs.Panel';

/** Composite Tabs namespace implementing the WAI-ARIA automatic-activation tabs pattern. */
export const Tabs = {
  Root: TabsRoot,
  List: TabsList,
  Trigger: TabsTrigger,
  Panel: TabsPanel,
};

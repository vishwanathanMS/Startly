import { createContext, forwardRef, useContext, useState } from 'react';
import { cn } from '@/lib/cn';
import type { Size } from '@/types/common';
import styles from './SegmentedControl.module.scss';

interface SegmentedContextValue {
  value: string;
  size: Size;
  disabled: boolean;
  onSelect: (value: string) => void;
}

const SegmentedContext = createContext<SegmentedContextValue | null>(null);

/** Indicates configuration props for SegmentedControl.Root (role="radiogroup"). */
export interface SegmentedControlRootProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** Indicates the controlled selected segment value. */
  value?: string;
  /** Indicates the uncontrolled initial segment value. */
  defaultValue?: string;
  /** Indicates a callback fired when selection changes. */
  onChange?: (value: string) => void;
  /** Indicates the control height scale. @default 'md' */
  size?: Size;
  /** Indicates whether all segments are disabled. @default false */
  disabled?: boolean;
}

const SegmentedControlRoot = forwardRef<HTMLDivElement, SegmentedControlRootProps>(
  (
    {
      value,
      defaultValue = '',
      onChange,
      size = 'md',
      disabled = false,
      className,
      onKeyDown,
      children,
      ...rest
    },
    ref,
  ) => {
    const [uncontrolled, setUncontrolled] = useState(defaultValue);
    const activeValue = value ?? uncontrolled;

    const handleSelect = (nextValue: string) => {
      if (value === undefined) {
        setUncontrolled(nextValue);
      }
      onChange?.(nextValue);
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented || disabled) return;

      const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
      if (!keys.includes(event.key)) return;

      const radios = Array.from(
        event.currentTarget.querySelectorAll<HTMLButtonElement>(
          '[role="radio"]:not(:disabled)',
        ),
      );
      if (radios.length === 0) return;

      const currentIdx = radios.findIndex((el) => el === document.activeElement);
      let nextIdx = currentIdx;

      if (event.key === 'ArrowRight') nextIdx = (currentIdx + 1) % radios.length;
      else if (event.key === 'ArrowLeft')
        nextIdx = (currentIdx - 1 + radios.length) % radios.length;
      else if (event.key === 'Home') nextIdx = 0;
      else if (event.key === 'End') nextIdx = radios.length - 1;

      event.preventDefault();
      const target = radios[nextIdx];
      target?.focus();
      const nextVal = target?.getAttribute('data-value');
      if (nextVal !== null && nextVal !== undefined) {
        handleSelect(nextVal);
      }
    };

    return (
      <SegmentedContext.Provider
        value={{ value: activeValue, size, disabled, onSelect: handleSelect }}
      >
        <div
          ref={ref}
          role="radiogroup"
          className={cn(styles.root, className)}
          data-disabled={disabled ? '' : undefined}
          onKeyDown={handleKeyDown}
          {...rest}
        >
          {children}
        </div>
      </SegmentedContext.Provider>
    );
  },
);
SegmentedControlRoot.displayName = 'SegmentedControl.Root';

/** Indicates configuration props for SegmentedControl.Item (role="radio"). */
export interface SegmentedControlItemProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'value'> {
  /** Indicates the value represented by this segment. */
  value: string;
  /** Indicates an optional leading icon. */
  icon?: React.ReactNode;
}

const SegmentedControlItem = forwardRef<HTMLButtonElement, SegmentedControlItemProps>(
  ({ value, icon, disabled = false, className, onClick, children, ...rest }, ref) => {
    const ctx = useContext(SegmentedContext);
    if (!ctx) {
      throw new Error('SegmentedControl.Item must be used inside SegmentedControl.Root.');
    }

    const isSelected = ctx.value === value;
    const isDisabled = ctx.disabled || disabled;

    return (
      <button
        ref={ref}
        type="button"
        role="radio"
        aria-checked={isSelected}
        tabIndex={isSelected ? 0 : -1}
        disabled={isDisabled}
        className={cn(styles.item, className)}
        data-size={ctx.size}
        data-value={value}
        data-state={isSelected ? 'checked' : 'unchecked'}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented && !isDisabled) {
            ctx.onSelect(value);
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
SegmentedControlItem.displayName = 'SegmentedControl.Item';

/** Composite SegmentedControl namespace replacing Chip for mutually exclusive choices. */
export const SegmentedControl = {
  Root: SegmentedControlRoot,
  Item: SegmentedControlItem,
};

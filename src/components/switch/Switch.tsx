import { forwardRef, useId, useState } from 'react';
import { cn } from '@/lib/cn';
import styles from './Switch.module.scss';

/** Indicates configuration props for binary toggle Switch (role="switch"). */
export interface SwitchProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onChange' | 'role' | 'aria-checked'> {
  /** Indicates controlled on/off state. */
  checked?: boolean;
  /** Indicates uncontrolled initial state. @default false */
  defaultChecked?: boolean;
  /** Indicates a callback fired when the switch toggles. */
  onCheckedChange?: (checked: boolean) => void;
  /** Indicates the visible label paired with the switch. */
  label?: React.ReactNode;
  /** Indicates secondary muted description text beneath the label. */
  description?: React.ReactNode;
}

/**
 * Accessible binary toggle switch following the WAI-ARIA switch pattern.
 */
export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(
  (
    {
      checked,
      defaultChecked = false,
      onCheckedChange,
      label,
      description,
      disabled = false,
      id,
      className,
      onClick,
      ...rest
    },
    ref,
  ) => {
    const generatedId = useId();
    const controlId = id ?? `switch-${generatedId}`;
    const descId = `${controlId}-desc`;
    const [uncontrolled, setUncontrolled] = useState(defaultChecked);

    const isChecked = checked ?? uncontrolled;
    const dataState = isChecked ? 'checked' : 'unchecked';

    return (
      <div className={cn(styles.wrapper, className)} data-disabled={disabled ? '' : undefined}>
        <button
          ref={ref}
          id={controlId}
          type="button"
          role="switch"
          aria-checked={isChecked}
          aria-describedby={description ? descId : undefined}
          disabled={disabled}
          className={styles.track}
          data-state={dataState}
          onClick={(event) => {
            onClick?.(event);
            if (event.defaultPrevented || disabled) return;
            const next = !isChecked;
            if (checked === undefined) {
              setUncontrolled(next);
            }
            onCheckedChange?.(next);
          }}
          {...rest}
        >
          <span className={styles.thumb} aria-hidden="true" />
        </button>
        {label || description ? (
          <div className={styles.copy}>
            {label ? (
              <label htmlFor={controlId} className={styles.label}>
                {label}
              </label>
            ) : null}
            {description ? (
              <span id={descId} className={styles.description}>
                {description}
              </span>
            ) : null}
          </div>
        ) : null}
      </div>
    );
  },
);

Switch.displayName = 'Switch';

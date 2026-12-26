import { forwardRef, useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/cn';
import { mergeRefs } from '@/lib/mergeRefs';
import { useFormField } from '@/components/form-field';
import styles from './Checkbox.module.scss';

/** Indicates boolean or tri-state indeterminate checkbox selection. */
export type CheckedState = boolean | 'indeterminate';

/** Indicates configuration props for native-backed Checkbox. */
export interface CheckboxProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    'type' | 'checked' | 'defaultChecked' | 'onChange' | 'size'
  > {
  /** Indicates controlled checked state. */
  checked?: CheckedState;
  /** Indicates uncontrolled initial checked state. @default false */
  defaultChecked?: boolean;
  /** Indicates a callback fired with the next boolean checked state. */
  onCheckedChange?: (checked: boolean) => void;
  /** Indicates validation error state (sets aria-invalid). @default false */
  invalid?: boolean;
  /** Indicates the clickable visible label. */
  label?: React.ReactNode;
  /** Indicates secondary muted text displayed beneath the label. */
  description?: React.ReactNode;
  /** Indicates whether checked label text receives line-through styling. @default false */
  strikethroughOnCheck?: boolean;
}

/**
 * Accessible native-backed Checkbox supporting tri-state indeterminate and task strikethrough.
 */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  (
    {
      checked,
      defaultChecked = false,
      onCheckedChange,
      invalid,
      disabled,
      label,
      description,
      strikethroughOnCheck = false,
      className,
      id,
      ...rest
    },
    ref,
  ) => {
    const internalRef = useRef<HTMLInputElement>(null);
    const field = useFormField();
    const [uncontrolled, setUncontrolled] = useState(defaultChecked);

    const isIndeterminate = checked === 'indeterminate';
    const isChecked = isIndeterminate ? false : (checked ?? uncontrolled);
    const dataState = isIndeterminate ? 'indeterminate' : isChecked ? 'checked' : 'unchecked';
    const isInvalid = invalid ?? field?.invalid ?? false;
    const isDisabled = disabled ?? field?.disabled ?? false;

    useEffect(() => {
      if (internalRef.current) {
        internalRef.current.indeterminate = isIndeterminate;
      }
    }, [isIndeterminate]);

    return (
      <label
        className={cn(styles.label, className)}
        data-disabled={isDisabled ? '' : undefined}
        data-state={dataState}
      >
        <span className={styles.control}>
          <input
            ref={mergeRefs(internalRef, ref)}
            id={id ?? field?.controlId}
            type="checkbox"
            className={styles.native}
            checked={isChecked}
            disabled={isDisabled}
            aria-invalid={isInvalid || undefined}
            onChange={(event) => {
              const next = event.target.checked;
              if (checked === undefined) {
                setUncontrolled(next);
              }
              onCheckedChange?.(next);
            }}
            {...rest}
          />
          <span
            className={styles.box}
            data-state={dataState}
            data-invalid={isInvalid ? '' : undefined}
            aria-hidden="true"
          >
            {isIndeterminate ? (
              <span className={styles.indeterminateBar} />
            ) : isChecked ? (
              <Check size={12} strokeWidth={2.75} />
            ) : null}
          </span>
        </span>
        {label || description ? (
          <span className={styles.copy}>
            {label ? (
              <span
                className={styles.text}
                data-strikethrough={strikethroughOnCheck && isChecked ? '' : undefined}
              >
                {label}
              </span>
            ) : null}
            {description ? <span className={styles.description}>{description}</span> : null}
          </span>
        ) : null}
      </label>
    );
  },
);

Checkbox.displayName = 'Checkbox';

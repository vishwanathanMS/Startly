import { forwardRef } from 'react';
import { cn } from '@/lib/cn';
import { useFormField } from '@/components/form-field';
import type { Size } from '@/types/common';
import styles from './Input.module.scss';

/** Indicates configuration props for single-line text inputs. */
export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  /** Indicates input height and font size scale. @default 'md' */
  size?: Size;
  /** Indicates validation error state (sets aria-invalid). @default false */
  invalid?: boolean;
  /** Indicates optional content rendered inside the left edge of the input frame. */
  leading?: React.ReactNode;
  /** Indicates optional content rendered inside the right edge of the input frame. */
  trailing?: React.ReactNode;
}

/**
 * Single-line text input integrating seamlessly with FormField context.
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      size = 'md',
      invalid,
      leading,
      trailing,
      disabled,
      required,
      id,
      className,
      'aria-describedby': ariaDescribedBy,
      'aria-invalid': ariaInvalid,
      ...rest
    },
    ref,
  ) => {
    const field = useFormField();
    const isInvalid = invalid ?? field?.invalid ?? false;
    const isDisabled = disabled ?? field?.disabled ?? false;
    const isRequired = required ?? field?.required ?? false;

    const describedByParts = [
      ariaDescribedBy,
      field?.hintId,
      isInvalid ? field?.errorId : undefined,
    ].filter(Boolean);

    return (
      <div
        className={cn(styles.wrapper, className)}
        data-size={size}
        data-invalid={isInvalid ? '' : undefined}
        data-disabled={isDisabled ? '' : undefined}
      >
        {leading ? <span className={styles.adornment}>{leading}</span> : null}
        <input
          ref={ref}
          id={id ?? field?.controlId}
          disabled={isDisabled}
          required={isRequired}
          aria-invalid={ariaInvalid ?? (isInvalid || undefined)}
          aria-describedby={describedByParts.length ? describedByParts.join(' ') : undefined}
          className={styles.input}
          {...rest}
        />
        {trailing ? <span className={styles.adornment}>{trailing}</span> : null}
      </div>
    );
  },
);

Input.displayName = 'Input';

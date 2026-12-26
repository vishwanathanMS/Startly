import { createContext, forwardRef, useContext, useId, useMemo } from 'react';
import { cn } from '@/lib/cn';
import styles from './FormField.module.scss';

interface FormFieldContextValue {
  controlId: string;
  hintId: string;
  errorId: string;
  invalid: boolean;
  required: boolean;
  disabled: boolean;
  hasHint: boolean;
  hasError: boolean;
}

const FormFieldContext = createContext<FormFieldContextValue | null>(null);

/**
 * Returns the nearest FormField context for automatic ARIA wiring inside inputs.
 */
export function useFormField(): FormFieldContextValue | null {
  return useContext(FormFieldContext);
}

/** Indicates context props for FormField.Root connecting label, control, hint, and error IDs. */
export interface FormFieldRootProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates validation error state propagated to child controls. @default false */
  invalid?: boolean;
  /** Indicates whether the associated control is required. @default false */
  required?: boolean;
  /** Indicates disabled styling and propagation to child controls. @default false */
  disabled?: boolean;
}

const FormFieldRoot = forwardRef<HTMLDivElement, FormFieldRootProps>(
  (
    {
      id,
      invalid = false,
      required = false,
      disabled = false,
      className,
      children,
      ...rest
    },
    ref,
  ) => {
    const generatedId = useId();
    const controlId = id ?? `field-${generatedId}`;
    const hintId = `${controlId}-hint`;
    const errorId = `${controlId}-error`;

    const value = useMemo<FormFieldContextValue>(
      () => ({
        controlId,
        hintId,
        errorId,
        invalid,
        required,
        disabled,
        hasHint: true,
        hasError: invalid,
      }),
      [controlId, disabled, errorId, hintId, invalid, required],
    );

    return (
      <FormFieldContext.Provider value={value}>
        <div
          ref={ref}
          className={cn(styles.root, className)}
          data-invalid={invalid ? '' : undefined}
          data-disabled={disabled ? '' : undefined}
          {...rest}
        >
          {children}
        </div>
      </FormFieldContext.Provider>
    );
  },
);
FormFieldRoot.displayName = 'FormField.Root';

/** Indicates props for FormField.Label bound to the field control ID. */
export interface FormFieldLabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  /** Indicates whether a muted '(optional)' suffix is displayed. @default false */
  optional?: boolean;
}

const FormFieldLabel = forwardRef<HTMLLabelElement, FormFieldLabelProps>(
  ({ optional = false, htmlFor, className, children, ...rest }, ref) => {
    const ctx = useFormField();
    return (
      <label
        ref={ref}
        htmlFor={htmlFor ?? ctx?.controlId}
        className={cn(styles.label, className)}
        {...rest}
      >
        <span>{children}</span>
        {ctx?.required ? (
          <span className={styles.required} aria-hidden="true">
            *
          </span>
        ) : null}
        {optional ? <span className={styles.optional}>(optional)</span> : null}
      </label>
    );
  },
);
FormFieldLabel.displayName = 'FormField.Label';

const FormFieldControl = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...rest }, ref) => <div ref={ref} className={className} {...rest} />,
);
FormFieldControl.displayName = 'FormField.Control';

/** Indicates props for FormField.Hint helper text linked via aria-describedby. */
export type FormFieldHintProps = React.HTMLAttributes<HTMLParagraphElement>;

const FormFieldHint = forwardRef<HTMLParagraphElement, FormFieldHintProps>(
  ({ id, className, ...rest }, ref) => {
    const ctx = useFormField();
    return (
      <p
        ref={ref}
        id={id ?? ctx?.hintId}
        className={cn(styles.hint, className)}
        {...rest}
      />
    );
  },
);
FormFieldHint.displayName = 'FormField.Hint';

/** Indicates props for FormField.Error message linked via aria-describedby. */
export type FormFieldErrorProps = React.HTMLAttributes<HTMLParagraphElement>;

const FormFieldError = forwardRef<HTMLParagraphElement, FormFieldErrorProps>(
  ({ id, className, role = 'alert', ...rest }, ref) => {
    const ctx = useFormField();
    return (
      <p
        ref={ref}
        id={id ?? ctx?.errorId}
        role={role}
        className={cn(styles.error, className)}
        {...rest}
      />
    );
  },
);
FormFieldError.displayName = 'FormField.Error';

/** Composite FormField namespace linking label, control, hint, and error message. */
export const FormField = {
  Root: FormFieldRoot,
  Label: FormFieldLabel,
  Control: FormFieldControl,
  Hint: FormFieldHint,
  Error: FormFieldError,
};

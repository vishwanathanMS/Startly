import { forwardRef, useEffect, useRef } from 'react';
import { cn } from '@/lib/cn';
import { mergeRefs } from '@/lib/mergeRefs';
import { useFormField } from '@/components/form-field';
import styles from './Textarea.module.scss';

/** Indicates configuration props for multi-line text inputs. */
export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  /** Indicates validation error state (sets aria-invalid). @default false */
  invalid?: boolean;
  /** Indicates monospace font rendering (used by Scratchpad). @default false */
  mono?: boolean;
  /** Indicates automatic height expansion to fit content. @default false */
  autoResize?: boolean;
  /** Indicates maximum row count when autoResize is enabled. */
  maxRows?: number;
}

/**
 * Multi-line text area supporting monospace mode, FormField context, and optional auto-resize.
 */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      invalid,
      mono = false,
      autoResize = false,
      maxRows,
      disabled,
      required,
      id,
      className,
      onInput,
      'aria-describedby': ariaDescribedBy,
      'aria-invalid': ariaInvalid,
      ...rest
    },
    ref,
  ) => {
    const internalRef = useRef<HTMLTextAreaElement>(null);
    const field = useFormField();
    const isInvalid = invalid ?? field?.invalid ?? false;
    const isDisabled = disabled ?? field?.disabled ?? false;
    const isRequired = required ?? field?.required ?? false;

    const adjustHeight = () => {
      const el = internalRef.current;
      if (!el || !autoResize) return;
      el.style.height = 'auto';
      const lineHeight = parseFloat(getComputedStyle(el).lineHeight) || 21;
      const maxHeight = maxRows ? lineHeight * maxRows + 24 : Infinity;
      el.style.height = `${Math.min(el.scrollHeight, maxHeight)}px`;
    };

    useEffect(() => {
      adjustHeight();
    });

    const describedByParts = [
      ariaDescribedBy,
      field?.hintId,
      isInvalid ? field?.errorId : undefined,
    ].filter(Boolean);

    return (
      <textarea
        ref={mergeRefs(internalRef, ref)}
        id={id ?? field?.controlId}
        disabled={isDisabled}
        required={isRequired}
        aria-invalid={ariaInvalid ?? (isInvalid || undefined)}
        aria-describedby={describedByParts.length ? describedByParts.join(' ') : undefined}
        className={cn(styles.textarea, className)}
        data-mono={mono ? '' : undefined}
        data-invalid={isInvalid ? '' : undefined}
        onInput={(event) => {
          adjustHeight();
          onInput?.(event);
        }}
        {...rest}
      />
    );
  },
);

Textarea.displayName = 'Textarea';

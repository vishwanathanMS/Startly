import { forwardRef, useRef, useState } from 'react';
import { Input, type InputProps } from '@/components/input';
import { Icon } from '@/components/icon';
import { Kbd } from '@/components/kbd';
import { Button } from '@/components/button';
import { mergeRefs } from '@/lib/mergeRefs';
import styles from './SearchInput.module.scss';

/** Indicates configuration props for search inputs with shortcut hint and optional submit button. */
export interface SearchInputProps extends Omit<InputProps, 'type' | 'leading' | 'trailing'> {
  /** Indicates shortcut key text shown when empty and unfocused. */
  kbdHint?: string;
  /** Indicates whether a clear icon-only Button appears when non-empty. @default false */
  clearable?: boolean;
  /** Indicates a callback fired when the clear button is clicked. */
  onClear?: () => void;
  /** Indicates an optional inline submit Button label. */
  submitLabel?: string;
  /** Indicates a callback fired when the inline submit Button is clicked. */
  onSubmitClick?: () => void;
}

/**
 * Specialized search input with leading search icon, optional shortcut hint, clear, and submit action.
 */
export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
  (
    {
      kbdHint,
      clearable = false,
      onClear,
      submitLabel,
      onSubmitClick,
      value,
      defaultValue,
      onFocus,
      onBlur,
      onChange,
      size = 'md',
      ...rest
    },
    ref,
  ) => {
    const internalRef = useRef<HTMLInputElement>(null);
    const [focused, setFocused] = useState(false);
    const [uncontrolledVal, setUncontrolledVal] = useState(String(defaultValue ?? ''));

    const currentVal = value !== undefined ? String(value) : uncontrolledVal;
    const hasValue = currentVal.length > 0;
    const showHint = Boolean(kbdHint) && !focused && !hasValue;
    const showClear = clearable && hasValue;

    const handleClear = () => {
      if (value === undefined) {
        setUncontrolledVal('');
      }
      onClear?.();
      internalRef.current?.focus();
    };

    const trailing =
      showHint || showClear || submitLabel ? (
        <span className={styles.trailingGroup}>
          {showHint ? <Kbd size="sm">{kbdHint}</Kbd> : null}
          {showClear ? (
            <Button
              iconOnly
              variant="ghost"
              size="sm"
              aria-label="Clear search"
              onClick={handleClear}
            >
              <Icon name="x" size={14} />
            </Button>
          ) : null}
          {submitLabel ? (
            <Button
              className={styles.submitBtn}
              variant="primary"
              size={size === 'sm' ? 'sm' : 'sm'}
              onClick={onSubmitClick}
            >
              {submitLabel}
            </Button>
          ) : null}
        </span>
      ) : undefined;

    return (
      <Input
        ref={mergeRefs(internalRef, ref)}
        type="search"
        size={size}
        value={currentVal}
        leading={<Icon name="search" size={16} />}
        trailing={trailing}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        onChange={(e) => {
          if (value === undefined) {
            setUncontrolledVal(e.target.value);
          }
          onChange?.(e);
        }}
        {...rest}
      />
    );
  },
);

SearchInput.displayName = 'SearchInput';

import { forwardRef, useCallback, useEffect, useMemo, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { ThemeContext, useTheme, type ResolvedTheme, type ThemeMode } from '@/hooks/useTheme';
import { localStorageAdapter } from '@/lib/storage';
import { emitEvent } from '@/lib/events';
import { cn } from '@/lib/cn';
import styles from './ThemeProvider.module.scss';

/** Indicates configuration props for ThemeProvider. */
export interface ThemeProviderProps {
  /** Indicates the subtree receiving theme context and attributes. */
  children: React.ReactNode;
  /** Indicates the uncontrolled initial theme mode. @default 'system' */
  defaultMode?: ThemeMode;
  /** Indicates the controlled theme mode. */
  mode?: ThemeMode;
  /** Indicates a callback fired when the theme mode changes. */
  onModeChange?: (mode: ThemeMode) => void;
  /** Indicates the storage key used to persist global mode. @default 'startly:v2:theme' */
  storageKey?: string;
  /** Indicates whether data-theme is applied to a wrapper element instead of <html>. @default false */
  scoped?: boolean;
}

function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function readStoredMode(storageKey: string, fallback: ThemeMode): ThemeMode {
  const saved = localStorageAdapter.get(storageKey);
  if (saved === 'light' || saved === 'dark' || saved === 'system') {
    return saved;
  }
  return fallback;
}

/**
 * Provides global or scoped Light/Dark/System theme state via `data-theme`.
 */
export function ThemeProvider({
  children,
  defaultMode = 'system',
  mode: controlledMode,
  onModeChange,
  storageKey = 'startly:v2:theme',
  scoped = false,
}: ThemeProviderProps) {
  const [uncontrolledMode, setUncontrolledMode] = useState<ThemeMode>(() =>
    scoped ? defaultMode : readStoredMode(storageKey, defaultMode),
  );
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(() => getSystemTheme());

  const activeMode = controlledMode ?? uncontrolledMode;
  const resolvedTheme: ResolvedTheme = activeMode === 'system' ? systemTheme : activeMode;

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (event: MediaQueryListEvent) => {
      setSystemTheme(event.matches ? 'dark' : 'light');
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (scoped) return;
    document.documentElement.setAttribute('data-theme', resolvedTheme);
    emitEvent('theme:changed', { theme: resolvedTheme });
  }, [resolvedTheme, scoped]);

  const setMode = useCallback(
    (nextMode: ThemeMode) => {
      if (controlledMode === undefined) {
        setUncontrolledMode(nextMode);
      }
      if (!scoped) {
        localStorageAdapter.set(storageKey, nextMode);
      }
      onModeChange?.(nextMode);
    },
    [controlledMode, onModeChange, scoped, storageKey],
  );

  const toggleTheme = useCallback(() => {
    setMode(resolvedTheme === 'dark' ? 'light' : 'dark');
  }, [resolvedTheme, setMode]);

  const value = useMemo(
    () => ({ mode: activeMode, resolvedTheme, setMode, toggleTheme }),
    [activeMode, resolvedTheme, setMode, toggleTheme],
  );

  if (scoped) {
    return (
      <ThemeContext.Provider value={value}>
        <div className={styles.scoped} data-theme={resolvedTheme}>
          {children}
        </div>
      </ThemeContext.Provider>
    );
  }

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/** Indicates configuration props for ThemeToggle. */
export interface ThemeToggleProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Indicates whether the shortcut hint title is shown. @default true */
  tooltip?: boolean;
}

/**
 * Icon-only theme switch button toggling between light and dark themes.
 */
export const ThemeToggle = forwardRef<HTMLButtonElement, ThemeToggleProps>(
  ({ tooltip = true, className, onClick, 'aria-label': ariaLabel, ...rest }, ref) => {
    const { resolvedTheme, toggleTheme } = useTheme();
    const nextLabel =
      resolvedTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';

    return (
      <button
        ref={ref}
        type="button"
        className={cn(styles.toggle, className)}
        aria-label={ariaLabel ?? nextLabel}
        title={tooltip ? `${nextLabel} (D)` : undefined}
        data-state={resolvedTheme}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) {
            toggleTheme();
          }
        }}
        {...rest}
      >
        {resolvedTheme === 'dark' ? (
          <Sun size={18} aria-hidden="true" />
        ) : (
          <Moon size={18} aria-hidden="true" />
        )}
      </button>
    );
  },
);

ThemeToggle.displayName = 'ThemeToggle';

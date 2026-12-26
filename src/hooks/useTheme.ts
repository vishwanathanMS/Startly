import { createContext, useContext } from 'react';

/** Indicates the user-selectable theme preference. */
export type ThemeMode = 'light' | 'dark' | 'system';

/** Indicates the resolved active color scheme after applying system preference. */
export type ResolvedTheme = 'light' | 'dark';

/** Indicates the context value exposed by useTheme. */
export interface ThemeContextValue {
  /** Indicates the active theme preference. */
  mode: ThemeMode;
  /** Indicates the effective rendered theme. */
  resolvedTheme: ResolvedTheme;
  /** Indicates a function that updates the theme preference. */
  setMode: (mode: ThemeMode) => void;
  /** Indicates a function that toggles between explicit light and dark themes. */
  toggleTheme: () => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);

/**
 * Returns the nearest ThemeProvider context value.
 */
export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider.');
  }
  return ctx;
}

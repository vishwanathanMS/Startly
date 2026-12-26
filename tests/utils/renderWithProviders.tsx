import { render, type RenderOptions } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider, type ThemeMode } from '@/components/theme-provider';

interface ProviderOptions extends Omit<RenderOptions, 'wrapper'> {
  theme?: ThemeMode;
  route?: string;
}

/**
 * Renders a component wrapped in scoped ThemeProvider and MemoryRouter for testing.
 */
export function renderWithProviders(
  ui: React.ReactElement,
  { theme = 'light', route = '/', ...options }: ProviderOptions = {},
) {
  return render(ui, {
    wrapper: ({ children }) => (
      <MemoryRouter initialEntries={[route]}>
        <ThemeProvider scoped defaultMode={theme}>
          {children}
        </ThemeProvider>
      </MemoryRouter>
    ),
    ...options,
  });
}

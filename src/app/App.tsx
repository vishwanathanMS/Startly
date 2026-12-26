import { useEffect } from 'react';
import { Toast, ThemeProvider, useToast } from '@/components';
import { onEvent } from '@/lib/events';
import { useSettingsStore } from '@/stores/settings.store';
import { AppRouter } from './router';

function AppEffects() {
  const density = useSettingsStore((s) => s.density);
  const toast = useToast();

  useEffect(() => {
    document.documentElement.setAttribute('data-density', density);
  }, [density]);

  useEffect(() => {
    return onEvent('focus:completed', () => {
      toast.show({
        title: 'Focus session complete',
        description: 'Great work. Your focus time has been recorded.',
        tone: 'success',
      });
    });
  }, [toast]);

  return null;
}

/**
 * Root Startly v2 application shell with ThemeProvider, Toast.Provider, and HashRouter.
 */
export function App() {
  return (
    <ThemeProvider defaultMode="system">
      <Toast.Provider maxVisible={3}>
        <AppEffects />
        <AppRouter />
      </Toast.Provider>
    </ThemeProvider>
  );
}

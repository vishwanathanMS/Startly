import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTour, type TourStep } from '@/components';
import { onEvent } from '@/lib/events';
import { useSettingsStore } from '@/stores/settings.store';

/**
 * Builds the 11-step Startly Home onboarding tour filtered by visible widgets and sections.
 */
export function useHomeTourController() {
  const navigate = useNavigate();
  const widgets = useSettingsStore((s) => s.widgets);
  const sections = useSettingsStore((s) => s.sections);

  const isWidgetVisible = (id: string) => widgets.find((w) => w.id === id)?.visible ?? false;

  const steps = useMemo<TourStep[]>(
    () => [
      {
        id: 'welcome',
        type: 'dialog',
        title: 'Welcome to Startly',
        description: 'Take a quick tour of your start page and component library.',
        actions: [
          { label: 'Skip tour', action: 'skip', variant: 'ghost' },
          { label: 'Start tour', action: 'next', variant: 'primary' },
        ],
      },
      {
        id: 'search',
        type: 'tooltip',
        enabled: () => sections.search,
        target: () => document.querySelector<HTMLElement>('[data-tour="search-block"]'),
        title: 'Search or jump anywhere',
        description: 'Enter a query, bang shortcut (!gh, !yt), or URL. Press / to focus.',
        placement: 'bottom',
        actions: [
          { label: 'Skip', action: 'skip', variant: 'ghost' },
          { label: 'Next', action: 'next', variant: 'primary' },
        ],
      },
      {
        id: 'search-wait',
        type: 'wait',
        enabled: () => sections.search,
        target: () => document.querySelector<HTMLElement>('[data-tour="search-input"]'),
        effect: ({ next }) => {
          const input = document.querySelector<HTMLInputElement>('[data-tour="search-input"]');
          if (!input) {
            next();
            return;
          }
          const onFocus = () => next();
          input.addEventListener('focus', onFocus);
          const fallback = window.setTimeout(next, 2500);
          return () => {
            input.removeEventListener('focus', onFocus);
            window.clearTimeout(fallback);
          };
        },
      },
      {
        id: 'links',
        type: 'tooltip',
        enabled: () => isWidgetVisible('links'),
        target: () => document.querySelector<HTMLElement>('[data-tour="quick-links"]'),
        title: 'Pin your favorite sites',
        description: 'Use the dashed Add shortcut tile or right-click any tile to edit.',
        placement: 'right',
        actions: [
          { label: 'Back', action: 'prev', variant: 'secondary' },
          { label: 'Next', action: 'next', variant: 'primary' },
        ],
      },
      {
        id: 'tasks',
        type: 'tooltip',
        enabled: () => isWidgetVisible('tasks'),
        target: () => document.querySelector<HTMLElement>('[data-tour="quick-tasks-input"]'),
        title: 'Plan your day',
        description: 'Press T anytime to focus here and jot down a task.',
        placement: 'bottom',
        actions: [
          { label: 'Back', action: 'prev', variant: 'secondary' },
          { label: 'Next', action: 'next', variant: 'primary' },
        ],
      },
      {
        id: 'tasks-wait',
        type: 'wait',
        enabled: () => isWidgetVisible('tasks'),
        effect: ({ next }) => {
          const unsub = onEvent('tasks:added', () => next());
          const fallback = window.setTimeout(next, 2500);
          return () => {
            unsub();
            window.clearTimeout(fallback);
          };
        },
      },
      {
        id: 'settings',
        type: 'tooltip',
        target: () => document.querySelector<HTMLElement>('[data-tour="settings-btn"]'),
        title: 'Make it yours',
        description: 'Every widget is optional — toggle or reorder them in Settings > Widgets.',
        placement: 'bottom-end',
        actions: [
          { label: 'Back', action: 'prev', variant: 'secondary' },
          { label: 'Next', action: 'next', variant: 'primary' },
        ],
      },
      {
        id: 'theme',
        type: 'tooltip',
        target: () => document.querySelector<HTMLElement>('[data-tour="theme-toggle"]'),
        title: 'Light or dark',
        description: 'Press D anywhere outside an input to switch themes instantly.',
        placement: 'bottom',
        actions: [
          { label: 'Back', action: 'prev', variant: 'secondary' },
          { label: 'Next', action: 'next', variant: 'primary' },
        ],
      },
      {
        id: 'components',
        type: 'tooltip',
        target: () => document.querySelector<HTMLElement>('[data-tour="components-btn"]'),
        title: 'See how Startly is built',
        description: 'Explore every self-built component, prop table, and interactive preview.',
        placement: 'bottom',
        actions: [
          { label: 'Back', action: 'prev', variant: 'secondary' },
          { label: 'Next', action: 'next', variant: 'primary' },
        ],
      },
      {
        id: 'palette',
        type: 'floating',
        title: 'Command palette',
        description: 'Press Ctrl+K anywhere to search links, add tasks, or jump to Components.',
        actions: [
          { label: 'Back', action: 'prev', variant: 'secondary' },
          { label: 'Next', action: 'next', variant: 'primary' },
        ],
      },
      {
        id: 'done',
        type: 'dialog',
        title: "You're all set",
        description: 'Replay this tour anytime from Settings > About or the command palette.',
        actions: [
          { label: 'Open Components', action: 'skip', variant: 'secondary' },
          { label: 'Finish', action: 'finish', variant: 'primary' },
        ],
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sections.search, widgets],
  );

  const tour = useTour({
    steps,
    keyboardNavigation: true,
    persistKey: 'startly:v2:tour',
    onStatusChange: ({ status, stepId }) => {
      if (status === 'skipped' && stepId === 'done') {
        navigate('/components');
      }
    },
  });

  return tour;
}

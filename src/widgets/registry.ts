import type { WidgetId } from '@/stores/settings.store';

/** Indicates metadata for a single registered home widget. */
export interface WidgetDefinition {
  /** Indicates the unique widget identifier. */
  id: WidgetId;
  /** Indicates display title shown in Settings and onboarding picker. */
  title: string;
  /** Indicates concise one-line description. */
  description: string;
  /** Indicates relative vertical weight used by WidgetGrid shortest-column balance. */
  weight: number;
}

/** Single source of truth for widget metadata used by Home, Settings, Onboarding, and Tour. */
export const WIDGET_REGISTRY: WidgetDefinition[] = [
  {
    id: 'links',
    title: 'Quick links',
    description: 'Pinned shortcuts in a compact grid.',
    weight: 2,
  },
  {
    id: 'tasks',
    title: 'Quick tasks',
    description: 'Lightweight daily checklist with reminders saved locally.',
    weight: 2,
  },
  {
    id: 'today',
    title: 'Today summary',
    description: 'Completed tasks, focus total, and inline timer.',
    weight: 2,
  },
  {
    id: 'scratchpad',
    title: 'Scratchpad',
    description: 'Auto-saved monospace note pad.',
    weight: 1.5,
  },
  {
    id: 'habits',
    title: 'Daily habits',
    description: 'Simple daily checklist that resets every morning.',
    weight: 2,
  },
  {
    id: 'snippets',
    title: 'Snippets vault',
    description: 'Searchable reusable text snippets with one-click copy.',
    weight: 2.2,
  },
];

export const PAGE_SECTIONS_META = [
  {
    id: 'greeting' as const,
    title: 'Greeting & date',
    description: 'Uppercase mono date line and serif time-of-day greeting.',
  },
  {
    id: 'search' as const,
    title: 'Search block',
    description: 'Search engine selector, URL detection, and `/` shortcut.',
  },
  {
    id: 'clockPill' as const,
    title: 'Clock pill',
    description: 'Live status dot and clock badge in the top bar.',
  },
];

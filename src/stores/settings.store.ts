import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { startlyStateStorage } from './storage';
import type { SearchEngineId } from '@/lib/url';
import type { ThemeMode } from '@/hooks/useTheme';

/** Indicates supported home widget card identifiers. */
export type WidgetId = 'links' | 'tasks' | 'today' | 'scratchpad' | 'habits' | 'snippets';

/** Indicates per-widget visibility and ordering configuration. */
export interface WidgetConfig {
  /** Indicates the widget identifier. */
  id: WidgetId;
  /** Indicates whether the widget is mounted and visible on Home. */
  visible: boolean;
  /** Indicates the user-defined placement order index. */
  order: number;
}

/** Indicates visibility toggles for optional top page sections. */
export interface SectionVisibility {
  /** Indicates whether the Greeting and date line render. */
  greeting: boolean;
  /** Indicates whether the Search block renders. */
  search: boolean;
  /** Indicates whether the live ClockPill renders in AppHeader. */
  clockPill: boolean;
}

/** Indicates persisted Startly application settings state. */
export interface SettingsState {
  /** Indicates the display name used in the greeting. */
  name: string;
  /** Indicates the city displayed next to the mono date line. */
  city: string;
  /** Indicates the preferred theme mode. */
  themeMode: ThemeMode;
  /** Indicates 12-hour or 24-hour clock format. */
  clock: '12h' | '24h';
  /** Indicates the default search engine. */
  defaultEngine: SearchEngineId;
  /** Indicates whether links and searches open in a new tab. */
  openInNewTab: boolean;
  /** Indicates the visual density axis. */
  density: 'comfortable' | 'compact';
  /** Indicates default focus timer duration in minutes. */
  focusMinutes: 15 | 25 | 50;
  /** Indicates visibility and ordering for all 6 widget cards. */
  widgets: WidgetConfig[];
  /** Indicates visibility for optional page sections. */
  sections: SectionVisibility;
  /** Indicates whether first-run onboarding has finished. */
  onboardingComplete: boolean;
  /** Indicates a helper patching general/appearance settings. */
  update: (patch: Partial<Omit<SettingsState, 'update' | 'setWidgetVisible' | 'setWidgetOrder' | 'setSectionVisible' | 'resetWidgets' | 'resetAll'>>) => void;
  /** Indicates a helper toggling visibility for a single widget card. */
  setWidgetVisible: (id: WidgetId, visible: boolean) => void;
  /** Indicates a helper updating saved order from an ordered ID list. */
  setWidgetOrder: (orderedIds: WidgetId[]) => void;
  /** Indicates a helper toggling visibility for a page section. */
  setSectionVisible: (section: keyof SectionVisibility, visible: boolean) => void;
  /** Indicates a helper restoring default widget/section visibility and order. */
  resetWidgets: () => void;
  /** Indicates a helper restoring all settings to defaults. */
  resetAll: () => void;
}

export const DEFAULT_WIDGETS: WidgetConfig[] = [
  { id: 'links', visible: true, order: 0 },
  { id: 'tasks', visible: true, order: 1 },
  { id: 'today', visible: true, order: 2 },
  { id: 'scratchpad', visible: true, order: 3 },
  { id: 'habits', visible: true, order: 4 },
  { id: 'snippets', visible: true, order: 5 },
];

export const DEFAULT_SECTIONS: SectionVisibility = {
  greeting: true,
  search: true,
  clockPill: true,
};

const INITIAL_SETTINGS = {
  name: '',
  city: 'San Francisco',
  themeMode: 'system' as ThemeMode,
  clock: '12h' as const,
  defaultEngine: 'google' as SearchEngineId,
  openInNewTab: false,
  density: 'comfortable' as const,
  focusMinutes: 25 as const,
  widgets: DEFAULT_WIDGETS,
  sections: DEFAULT_SECTIONS,
  onboardingComplete: false,
};

/** Persisted Zustand store for user preferences, widget order, and density. */
export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...INITIAL_SETTINGS,
      update: (patch) => set((state) => ({ ...state, ...patch })),
      setWidgetVisible: (id, visible) =>
        set((state) => ({
          widgets: state.widgets.map((w) => (w.id === id ? { ...w, visible } : w)),
        })),
      setWidgetOrder: (orderedIds) =>
        set((state) => ({
          widgets: orderedIds
            .map((id, order) => {
              const existing = state.widgets.find((w) => w.id === id);
              return existing ? { ...existing, order } : null;
            })
            .filter((w): w is WidgetConfig => w !== null),
        })),
      setSectionVisible: (section, visible) =>
        set((state) => ({
          sections: { ...state.sections, [section]: visible },
        })),
      resetWidgets: () =>
        set({
          widgets: DEFAULT_WIDGETS.map((w) => ({ ...w })),
          sections: { ...DEFAULT_SECTIONS },
        }),
      resetAll: () =>
        set({
          ...INITIAL_SETTINGS,
          widgets: DEFAULT_WIDGETS.map((w) => ({ ...w })),
          sections: { ...DEFAULT_SECTIONS },
        }),
    }),
    {
      name: 'startly:v2:settings',
      version: 3,
      storage: createJSONStorage(() => startlyStateStorage),
      migrate: (persistedState: unknown) => {
        if (!persistedState || typeof persistedState !== 'object') return persistedState as SettingsState;
        const state = persistedState as Partial<SettingsState>;
        if (Array.isArray(state.widgets)) {
          const validIds = new Set<WidgetId>([
            'links',
            'tasks',
            'today',
            'scratchpad',
            'habits',
            'snippets',
          ]);
          const filtered = state.widgets
            .filter((w): w is WidgetConfig => Boolean(w) && validIds.has(w.id))
            .map((w, idx) => ({ ...w, order: idx }));
          const present = new Set(filtered.map((w) => w.id));
          const missing = DEFAULT_WIDGETS.filter((w) => !present.has(w.id)).map((w, idx) => ({
            ...w,
            order: filtered.length + idx,
          }));
          const merged = [...filtered, ...missing];
          return {
            ...state,
            widgets: merged.length > 0 ? merged : DEFAULT_WIDGETS.map((w) => ({ ...w })),
          } as SettingsState;
        }
        return persistedState as SettingsState;
      },
    },
  ),
);

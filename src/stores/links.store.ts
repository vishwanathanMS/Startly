import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { startlyStateStorage } from './storage';
import type { LinkTileIcon } from '@/components/link-tile';

/** Indicates a pinned quick link entry. */
export interface QuickLink {
  /** Indicates the unique shortcut identifier. */
  id: string;
  /** Indicates the visible shortcut name. */
  name: string;
  /** Indicates the target URL. */
  url: string;
  /** Indicates the bundled Lucide or emoji icon descriptor. */
  icon: LinkTileIcon;
  /** Indicates the display sort order index. */
  order: number;
}

interface LinksState {
  links: QuickLink[];
  lastRemoved: QuickLink | null;
  seedDefaults: () => void;
  addLink: (input: Omit<QuickLink, 'id' | 'order'>) => void;
  updateLink: (id: string, patch: Partial<Omit<QuickLink, 'id'>>) => void;
  removeLink: (id: string) => QuickLink | null;
  restoreLastRemoved: () => void;
  replaceAll: (links: QuickLink[]) => void;
  reset: () => void;
}

export const DEFAULT_LINKS: QuickLink[] = [
  { id: 'gh', name: 'GitHub', url: 'https://github.com', icon: { kind: 'favicon', value: 'code' }, order: 0 },
  { id: 'ln', name: 'Linear', url: 'https://linear.app', icon: { kind: 'favicon', value: 'layers' }, order: 1 },
  { id: 'fg', name: 'Figma', url: 'https://figma.com', icon: { kind: 'favicon', value: 'palette' }, order: 2 },
  { id: 'nt', name: 'Notion', url: 'https://notion.so', icon: { kind: 'favicon', value: 'file-text' }, order: 3 },
  { id: 'mdn', name: 'MDN Docs', url: 'https://developer.mozilla.org', icon: { kind: 'favicon', value: 'book-open' }, order: 4 },
  { id: 'hn', name: 'Hacker News', url: 'https://news.ycombinator.com', icon: { kind: 'favicon', value: 'terminal' }, order: 5 },
  { id: 'cal', name: 'Calendar', url: 'https://calendar.google.com', icon: { kind: 'favicon', value: 'calendar' }, order: 6 },
];

/** Persisted Zustand store for pinned QuickLinks shortcuts. */
export const useLinksStore = create<LinksState>()(
  persist(
    (set, get) => ({
      links: DEFAULT_LINKS,
      lastRemoved: null,
      seedDefaults: () => set({ links: DEFAULT_LINKS.map((l) => ({ ...l })) }),
      addLink: (input) =>
        set((state) => ({
          links: [
            ...state.links,
            { ...input, id: `link-${Date.now()}`, order: state.links.length },
          ],
        })),
      updateLink: (id, patch) =>
        set((state) => ({
          links: state.links.map((l) => (l.id === id ? { ...l, ...patch } : l)),
        })),
      removeLink: (id) => {
        const target = get().links.find((l) => l.id === id) ?? null;
        if (target) {
          set((state) => ({
            links: state.links.filter((l) => l.id !== id),
            lastRemoved: target,
          }));
        }
        return target;
      },
      restoreLastRemoved: () =>
        set((state) => {
          if (!state.lastRemoved) return state;
          const next = [...state.links, state.lastRemoved].sort((a, b) => a.order - b.order);
          return { links: next, lastRemoved: null };
        }),
      replaceAll: (links) => set({ links, lastRemoved: null }),
      reset: () => set({ links: [], lastRemoved: null }),
    }),
    {
      name: 'startly:v2:links',
      version: 2,
      storage: createJSONStorage(() => startlyStateStorage),
      migrate: (persistedState: unknown) => {
        if (!persistedState || typeof persistedState !== 'object') return persistedState as LinksState;
        const state = persistedState as Partial<LinksState>;
        const defaultIds = new Set(DEFAULT_LINKS.map((l) => l.id));
        if (Array.isArray(state.links)) {
          return {
            ...state,
            links: state.links.map((link) =>
              defaultIds.has(link.id) && link.icon?.kind === 'lucide'
                ? { ...link, icon: { kind: 'favicon', value: link.icon.value } }
                : link,
            ),
          } as LinksState;
        }
        return persistedState as LinksState;
      },
    },
  ),
);

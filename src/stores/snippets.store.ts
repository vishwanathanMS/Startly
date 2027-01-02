import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { startlyStateStorage } from './storage';

/** Indicates a reusable text snippet entry stored in Snippets Vault. */
export interface Snippet {
  /** Indicates the unique snippet ID. */
  id: string;
  /** Indicates the short display title. */
  title: string;
  /** Indicates the copyable snippet text content. */
  content: string;
  /** Optional short label (trimmed, lowercased for display and filtering). */
  tag?: string;
  /** Indicates creation epoch timestamp in milliseconds. */
  createdAt: number;
  /** Indicates last modification epoch timestamp in milliseconds. */
  updatedAt: number;
  /** Indicates display sort order index. */
  order: number;
}

interface SnippetsState {
  snippets: Snippet[];
  lastRemoved: Snippet | null;
  addSnippet: (input: { title: string; content: string; tag?: string }) => Snippet;
  updateSnippet: (id: string, patch: Partial<Pick<Snippet, 'title' | 'content' | 'tag'>>) => void;
  removeSnippet: (id: string) => Snippet | null;
  restoreLastRemoved: () => void;
  replaceAll: (snippets: Snippet[]) => void;
  seedDefaults: () => void;
  reset: () => void;
}

function normalizeTag(tag?: string): string | undefined {
  const clean = tag?.trim().toLowerCase().slice(0, 24);
  return clean ? clean : undefined;
}

export const DEFAULT_SNIPPETS: Snippet[] = [
  {
    id: 'snip-git-undo',
    title: 'Git Undo Last Commit',
    content: 'git reset --soft HEAD~1',
    tag: 'git',
    createdAt: 1_700_000_000_000,
    updatedAt: 1_700_000_000_000,
    order: 0,
  },
  {
    id: 'snip-meeting-followup',
    title: 'Meeting Follow-Up',
    content: "Thanks for meeting today — here's a quick recap of next steps:\n- ",
    tag: 'email',
    createdAt: 1_700_000_001_000,
    updatedAt: 1_700_000_001_000,
    order: 1,
  },
];

/** Persisted Zustand store for reusable clipboard snippets with optional tag filtering. */
export const useSnippetsStore = create<SnippetsState>()(
  persist(
    (set, get) => ({
      snippets: DEFAULT_SNIPPETS.map((s) => ({ ...s })),
      lastRemoved: null,
      addSnippet: ({ title, content, tag }) => {
        const now = Date.now();
        const normalizedTag = normalizeTag(tag);
        const entry: Snippet = {
          id: `snip-${now}-${Math.random().toString(36).slice(2, 6)}`,
          title: title.trim(),
          content,
          ...(normalizedTag ? { tag: normalizedTag } : {}),
          createdAt: now,
          updatedAt: now,
          order: get().snippets.length,
        };
        set((state) => ({ snippets: [entry, ...state.snippets] }));
        return entry;
      },
      updateSnippet: (id, patch) => {
        const now = Date.now();
        set((state) => ({
          snippets: state.snippets.map((s) => {
            if (s.id !== id) return s;
            const nextTitle = patch.title !== undefined ? patch.title.trim() : s.title;
            const nextContent = patch.content !== undefined ? patch.content : s.content;
            const nextTag = patch.tag !== undefined ? normalizeTag(patch.tag) : s.tag;
            return {
              ...s,
              title: nextTitle,
              content: nextContent,
              tag: nextTag,
              updatedAt: now,
            };
          }),
        }));
      },
      removeSnippet: (id) => {
        const target = get().snippets.find((s) => s.id === id) ?? null;
        if (target) {
          set((state) => ({
            snippets: state.snippets.filter((s) => s.id !== id),
            lastRemoved: target,
          }));
        }
        return target;
      },
      restoreLastRemoved: () =>
        set((state) => {
          if (!state.lastRemoved) return state;
          const next = [...state.snippets, state.lastRemoved].sort((a, b) => a.order - b.order);
          return { snippets: next, lastRemoved: null };
        }),
      replaceAll: (snippets) =>
        set({
          snippets: snippets.map((s, order) => ({ ...s, order })),
          lastRemoved: null,
        }),
      seedDefaults: () =>
        set({ snippets: DEFAULT_SNIPPETS.map((s) => ({ ...s })), lastRemoved: null }),
      reset: () => set({ snippets: [], lastRemoved: null }),
    }),
    {
      name: 'startly:v2:snippets',
      version: 1,
      storage: createJSONStorage(() => startlyStateStorage),
    },
  ),
);

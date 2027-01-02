import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { startlyStateStorage } from './storage';

/** Indicates a single recurring Daily Habits checklist entry. */
export interface Habit {
  /** Indicates the unique habit ID. */
  id: string;
  /** Indicates the visible habit title. */
  title: string;
  /** Local YYYY-MM-DD key when last checked off; auto-resets when the date advances. */
  lastCompletedDate?: string;
  /** Indicates creation epoch timestamp in milliseconds. */
  createdAt: number;
  /** Indicates display sort order index. */
  order: number;
}

interface HabitsState {
  habits: Habit[];
  lastRemoved: Habit | null;
  addHabit: (title: string) => Habit;
  renameHabit: (id: string, title: string) => void;
  toggleHabitToday: (id: string, todayKey: string) => void;
  removeHabit: (id: string) => Habit | null;
  restoreLastRemoved: () => void;
  replaceAll: (habits: Habit[]) => void;
  seedDefaults: () => void;
  reset: () => void;
}

export const DEFAULT_HABITS: Habit[] = [
  { id: 'h1', title: 'Read 20 minutes', createdAt: 1_700_000_000_000, order: 0 },
  { id: 'h2', title: 'Drink water', createdAt: 1_700_000_001_000, order: 1 },
  { id: 'h3', title: 'Move / stretch 15m', createdAt: 1_700_000_002_000, order: 2 },
];

/** Persisted Zustand store for Daily Habits that automatically reset each local day. */
export const useHabitsStore = create<HabitsState>()(
  persist(
    (set, get) => ({
      habits: DEFAULT_HABITS.map((h) => ({ ...h })),
      lastRemoved: null,
      addHabit: (title) => {
        const clean = title.trim().slice(0, 60);
        const now = Date.now();
        const entry: Habit = {
          id: `habit-${now}-${Math.random().toString(36).slice(2, 6)}`,
          title: clean,
          createdAt: now,
          order: get().habits.length,
        };
        set((state) => ({ habits: [...state.habits, entry] }));
        return entry;
      },
      renameHabit: (id, title) => {
        const clean = title.trim().slice(0, 60);
        if (!clean) return;
        set((state) => ({
          habits: state.habits.map((h) => (h.id === id ? { ...h, title: clean } : h)),
        }));
      },
      toggleHabitToday: (id, todayKey) =>
        set((state) => ({
          habits: state.habits.map((h) => {
            if (h.id !== id) return h;
            const doneToday = h.lastCompletedDate === todayKey;
            return {
              ...h,
              lastCompletedDate: doneToday ? undefined : todayKey,
            };
          }),
        })),
      removeHabit: (id) => {
        const target = get().habits.find((h) => h.id === id) ?? null;
        if (target) {
          set((state) => ({
            habits: state.habits.filter((h) => h.id !== id),
            lastRemoved: target,
          }));
        }
        return target;
      },
      restoreLastRemoved: () =>
        set((state) => {
          if (!state.lastRemoved) return state;
          const next = [...state.habits, state.lastRemoved].sort((a, b) => a.order - b.order);
          return { habits: next, lastRemoved: null };
        }),
      replaceAll: (habits) =>
        set({
          habits: habits.map((h, order) => ({ ...h, order })),
          lastRemoved: null,
        }),
      seedDefaults: () => set({ habits: DEFAULT_HABITS.map((h) => ({ ...h })), lastRemoved: null }),
      reset: () => set({ habits: [], lastRemoved: null }),
    }),
    {
      name: 'startly:v2:habits',
      version: 1,
      storage: createJSONStorage(() => startlyStateStorage),
    },
  ),
);

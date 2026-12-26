import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { startlyStateStorage } from './storage';

interface ScratchpadState {
  text: string;
  updatedAt: number | null;
  setText: (text: string) => void;
  reset: () => void;
}

/** Persisted Zustand store for the Scratchpad mono textarea. */
export const useScratchpadStore = create<ScratchpadState>()(
  persist(
    (set) => ({
      text: '',
      updatedAt: null,
      setText: (text) => set({ text, updatedAt: Date.now() }),
      reset: () => set({ text: '', updatedAt: null }),
    }),
    {
      name: 'startly:v2:scratchpad',
      version: 1,
      storage: createJSONStorage(() => startlyStateStorage),
    },
  ),
);

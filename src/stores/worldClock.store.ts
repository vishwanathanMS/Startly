import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { startlyStateStorage } from './storage';

/** Indicates a configured WorldClock city entry. */
export interface WorldClockEntry {
  /** Indicates unique entry ID. */
  id: string;
  /** Indicates short display label (e.g., 'NYC'). */
  label: string;
  /** Indicates standard IANA timezone name (e.g., 'America/New_York'). */
  timeZone: string;
}

export const CURATED_TIMEZONES: { label: string; name: string; timeZone: string }[] = [
  { label: 'SFO', name: 'San Francisco (SFO)', timeZone: 'America/Los_Angeles' },
  { label: 'NYC', name: 'New York (NYC)', timeZone: 'America/New_York' },
  { label: 'LON', name: 'London (LON)', timeZone: 'Europe/London' },
  { label: 'BER', name: 'Berlin (BER)', timeZone: 'Europe/Berlin' },
  { label: 'DXB', name: 'Dubai (DXB)', timeZone: 'Asia/Dubai' },
  { label: 'BLR', name: 'Bengaluru (BLR)', timeZone: 'Asia/Kolkata' },
  { label: 'SGP', name: 'Singapore (SGP)', timeZone: 'Asia/Singapore' },
  { label: 'TYO', name: 'Tokyo (TYO)', timeZone: 'Asia/Tokyo' },
  { label: 'SYD', name: 'Sydney (SYD)', timeZone: 'Australia/Sydney' },
];

export const DEFAULT_CLOCKS: WorldClockEntry[] = [
  { id: 'nyc', label: 'NYC', timeZone: 'America/New_York' },
  { id: 'lon', label: 'LON', timeZone: 'Europe/London' },
  { id: 'tyo', label: 'TYO', timeZone: 'Asia/Tokyo' },
];

interface WorldClockState {
  clocks: WorldClockEntry[];
  addClock: (timeZone: string) => void;
  removeClock: (id: string) => void;
  replaceAll: (clocks: WorldClockEntry[]) => void;
  reset: () => void;
}

/** Persisted Zustand store for up to 4 WorldClock timezone entries. */
export const useWorldClockStore = create<WorldClockState>()(
  persist(
    (set) => ({
      clocks: DEFAULT_CLOCKS,
      addClock: (timeZone) =>
        set((state) => {
          if (state.clocks.length >= 4 || state.clocks.some((c) => c.timeZone === timeZone)) {
            return state;
          }
          const preset = CURATED_TIMEZONES.find((tz) => tz.timeZone === timeZone);
          const label = preset?.label ?? timeZone.split('/').pop()?.slice(0, 3).toUpperCase() ?? 'CLK';
          return {
            clocks: [...state.clocks, { id: `clk-${Date.now()}`, label, timeZone }],
          };
        }),
      removeClock: (id) =>
        set((state) => ({
          clocks: state.clocks.filter((c) => c.id !== id),
        })),
      replaceAll: (clocks) => set({ clocks: clocks.slice(0, 4) }),
      reset: () => set({ clocks: [] }),
    }),
    {
      name: 'startly:v2:clocks',
      version: 1,
      storage: createJSONStorage(() => startlyStateStorage),
    },
  ),
);

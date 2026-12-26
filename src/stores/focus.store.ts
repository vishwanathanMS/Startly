import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { startlyStateStorage } from './storage';
import { emitEvent } from '@/lib/events';

/** Indicates a persisted focus timer session record. */
export interface FocusSession {
  /** Indicates unique session ID. */
  id: string;
  /** Indicates epoch start timestamp in milliseconds. */
  startedAt: number;
  /** Indicates planned focus duration in seconds. */
  plannedSec: number;
  /** Indicates accumulated elapsed focus seconds. */
  elapsedSec: number;
  /** Indicates current lifecycle status. */
  status: 'running' | 'paused' | 'completed' | 'stopped';
  /** Indicates absolute epoch end timestamp while running. */
  endsAt?: number;
}

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

function pruneOldSessions(sessions: FocusSession[]): FocusSession[] {
  const cutoff = Date.now() - THIRTY_DAYS_MS;
  return sessions.filter((s) => s.startedAt >= cutoff || s.status === 'running');
}

interface FocusState {
  sessions: FocusSession[];
  activeSession: FocusSession | null;
  startSession: (minutes: 15 | 25 | 50) => void;
  pauseSession: () => void;
  resumeSession: () => void;
  resetSession: () => void;
  completeSession: () => void;
  resetAll: () => void;
}

/** Persisted Zustand store for focus history and drift-free endsAt session tracking. */
export const useFocusStore = create<FocusState>()(
  persist(
    (set, get) => ({
      sessions: [],
      activeSession: null,
      startSession: (minutes) => {
        const now = Date.now();
        const plannedSec = minutes * 60;
        const session: FocusSession = {
          id: `focus-${now}`,
          startedAt: now,
          plannedSec,
          elapsedSec: 0,
          status: 'running',
          endsAt: now + plannedSec * 1000,
        };
        set((state) => ({
          activeSession: session,
          sessions: pruneOldSessions(state.sessions),
        }));
      },
      pauseSession: () => {
        const current = get().activeSession;
        if (!current || current.status !== 'running') return;
        const now = Date.now();
        const remaining = current.endsAt ? Math.max(0, Math.round((current.endsAt - now) / 1000)) : 0;
        const elapsedSec = Math.min(current.plannedSec, current.plannedSec - remaining);
        set({
          activeSession: {
            ...current,
            elapsedSec,
            status: 'paused',
            endsAt: undefined,
          },
        });
      },
      resumeSession: () => {
        const current = get().activeSession;
        if (!current || current.status !== 'paused') return;
        const remainingSec = Math.max(0, current.plannedSec - current.elapsedSec);
        set({
          activeSession: {
            ...current,
            status: 'running',
            endsAt: Date.now() + remainingSec * 1000,
          },
        });
      },
      resetSession: () => {
        const current = get().activeSession;
        if (!current) return;
        let elapsedSec = current.elapsedSec;
        if (current.status === 'running' && current.endsAt) {
          const remaining = Math.max(0, Math.round((current.endsAt - Date.now()) / 1000));
          elapsedSec = Math.min(current.plannedSec, current.plannedSec - remaining);
        }
        const stopped: FocusSession = {
          ...current,
          elapsedSec,
          status: 'stopped',
          endsAt: undefined,
        };
        set((state) => ({
          activeSession: null,
          sessions: pruneOldSessions(
            elapsedSec > 0 ? [...state.sessions, stopped] : state.sessions,
          ),
        }));
      },
      completeSession: () => {
        const current = get().activeSession;
        if (!current) return;
        const completed: FocusSession = {
          ...current,
          elapsedSec: current.plannedSec,
          status: 'completed',
          endsAt: undefined,
        };
        set((state) => ({
          activeSession: null,
          sessions: pruneOldSessions([...state.sessions, completed]),
        }));
        emitEvent('focus:completed', {
          sessionId: completed.id,
          elapsedSec: completed.elapsedSec,
        });
      },
      resetAll: () => set({ sessions: [], activeSession: null }),
    }),
    {
      name: 'startly:v2:focus',
      version: 1,
      storage: createJSONStorage(() => startlyStateStorage),
    },
  ),
);

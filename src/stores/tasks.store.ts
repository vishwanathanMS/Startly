import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { startlyStateStorage } from './storage';
import { emitEvent } from '@/lib/events';

/** Indicates a single QuickTasks entry. */
export interface Task {
  /** Indicates the unique task ID. */
  id: string;
  /** Indicates the visible task title. */
  title: string;
  /** Indicates whether the task is completed. */
  done: boolean;
  /** Indicates creation epoch timestamp in milliseconds. */
  createdAt: number;
  /** Indicates completion epoch timestamp used by TodaySummary. */
  completedAt?: number;
  /** Indicates optional reminder epoch timestamp in milliseconds. */
  reminderAt?: number;
  /** Indicates epoch timestamp when the reminder notification was dispatched. */
  remindedAt?: number;
}

interface TasksState {
  tasks: Task[];
  lastCleared: Task[];
  addTask: (title: string, reminderAt?: number) => Task;
  toggleTask: (id: string, done: boolean) => void;
  setTaskReminder: (id: string, reminderAt: number | undefined) => void;
  markTaskReminded: (id: string, remindedAt: number) => void;
  removeTask: (id: string) => void;
  clearCompleted: () => number;
  restoreCleared: () => void;
  replaceAll: (tasks: Task[]) => void;
  seedDefaults: () => void;
  reset: () => void;
}

export const DEFAULT_TASKS: Task[] = [
  { id: 't1', title: 'Review component API contract', done: true, createdAt: Date.now() - 3600_000, completedAt: Date.now() - 1800_000 },
  { id: 't2', title: 'Audit Lighthouse performance', done: false, createdAt: Date.now() - 2400_000 },
  { id: 't3', title: 'Test keyboard tour flow', done: false, createdAt: Date.now() - 1200_000 },
];

/** Persisted Zustand store for QuickTasks with event emission for Tour wait steps. */
export const useTasksStore = create<TasksState>()(
  persist(
    (set, get) => ({
      tasks: DEFAULT_TASKS,
      lastCleared: [],
      addTask: (title, reminderAt) => {
        const clean = title.trim();
        const entry: Task = {
          id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          title: clean,
          done: false,
          createdAt: Date.now(),
          ...(reminderAt !== undefined ? { reminderAt } : {}),
        };
        set((state) => ({ tasks: [entry, ...state.tasks] }));
        emitEvent('tasks:added', { id: entry.id, title: entry.title });
        return entry;
      },
      toggleTask: (id, done) =>
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id ? { ...t, done, completedAt: done ? Date.now() : undefined } : t,
          ),
        })),
      setTaskReminder: (id, reminderAt) =>
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id ? { ...t, reminderAt, remindedAt: undefined } : t,
          ),
        })),
      markTaskReminded: (id, remindedAt) =>
        set((state) => ({
          tasks: state.tasks.map((t) => (t.id === id ? { ...t, remindedAt } : t)),
        })),
      removeTask: (id) =>
        set((state) => ({
          tasks: state.tasks.filter((t) => t.id !== id),
        })),
      clearCompleted: () => {
        const completed = get().tasks.filter((t) => t.done);
        if (completed.length > 0) {
          set((state) => ({
            tasks: state.tasks.filter((t) => !t.done),
            lastCleared: completed,
          }));
        }
        return completed.length;
      },
      restoreCleared: () =>
        set((state) => ({
          tasks: [...state.tasks, ...state.lastCleared],
          lastCleared: [],
        })),
      replaceAll: (tasks) => set({ tasks, lastCleared: [] }),
      seedDefaults: () => set({ tasks: DEFAULT_TASKS.map((t) => ({ ...t })) }),
      reset: () => set({ tasks: [], lastCleared: [] }),
    }),
    {
      name: 'startly:v2:tasks',
      version: 1,
      storage: createJSONStorage(() => startlyStateStorage),
    },
  ),
);

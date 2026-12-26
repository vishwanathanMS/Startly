import type { StateStorage } from 'zustand/middleware';
import { localStorageAdapter } from '@/lib/storage';

/** Zustand StateStorage wrapper delegating to Startly's resilient LocalStorageAdapter. */
export const startlyStateStorage: StateStorage = {
  getItem: (name) => localStorageAdapter.get(name),
  setItem: (name, value) => localStorageAdapter.set(name, value),
  removeItem: (name) => localStorageAdapter.remove(name),
};

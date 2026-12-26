import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useSettingsStore } from '@/stores/settings.store';
import { useLinksStore } from '@/stores/links.store';
import { useTasksStore } from '@/stores/tasks.store';
import { useWorldClockStore } from '@/stores/worldClock.store';
import { onEvent } from '@/lib/events';

describe('Zustand stores', () => {
  beforeEach(() => {
    useSettingsStore.getState().resetAll();
    useLinksStore.getState().seedDefaults();
    useTasksStore.getState().seedDefaults();
    useWorldClockStore.getState().replaceAll([]);
  });

  it('toggles and reorders widgets without losing data', () => {
    useSettingsStore.getState().setWidgetVisible('tasks', false);
    expect(useSettingsStore.getState().widgets.find((w) => w.id === 'tasks')?.visible).toBe(false);
    expect(useTasksStore.getState().tasks.length).toBeGreaterThan(0);

    useSettingsStore.getState().setWidgetOrder(['scratchpad', 'links', 'tasks', 'worldClock', 'today']);
    expect(useSettingsStore.getState().widgets[0]?.id).toBe('scratchpad');
  });

  it('supports link delete + undo and task add event emission', () => {
    const initialLinks = useLinksStore.getState().links.length;
    const removed = useLinksStore.getState().removeLink('gh');
    expect(removed?.name).toBe('GitHub');
    expect(useLinksStore.getState().links.length).toBe(initialLinks - 1);

    useLinksStore.getState().restoreLastRemoved();
    expect(useLinksStore.getState().links.length).toBe(initialLinks);

    const listener = vi.fn();
    const unsub = onEvent('tasks:added', listener);
    useTasksStore.getState().addTask('Verify Startly v2');
    expect(listener).toHaveBeenCalledTimes(1);
    unsub();
  });

  it('caps WorldClock at 4 unique IANA zones', () => {
    const store = useWorldClockStore.getState();
    store.addClock('America/New_York');
    store.addClock('America/New_York');
    store.addClock('Europe/London');
    store.addClock('Asia/Tokyo');
    store.addClock('Asia/Kolkata');
    store.addClock('Australia/Sydney');
    expect(useWorldClockStore.getState().clocks).toHaveLength(4);
  });
});

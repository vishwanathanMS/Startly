import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useSettingsStore } from '@/stores/settings.store';
import { useLinksStore } from '@/stores/links.store';
import { useTasksStore } from '@/stores/tasks.store';
import { onEvent } from '@/lib/events';

describe('Zustand stores', () => {
  beforeEach(() => {
    useSettingsStore.getState().resetAll();
    useLinksStore.getState().seedDefaults();
    useTasksStore.getState().seedDefaults();
  });

  it('toggles and reorders widgets without losing data', () => {
    useSettingsStore.getState().setWidgetVisible('tasks', false);
    expect(useSettingsStore.getState().widgets.find((w) => w.id === 'tasks')?.visible).toBe(false);
    expect(useTasksStore.getState().tasks.length).toBeGreaterThan(0);

    useSettingsStore.getState().setWidgetOrder(['scratchpad', 'links', 'tasks', 'today']);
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

  it('sets, updates, marks reminded, and clears task reminders', () => {
    const created = useTasksStore.getState().addTask('Pay bills', 1_700_000_000_000);
    expect(created.reminderAt).toBe(1_700_000_000_000);

    useTasksStore.getState().markTaskReminded(created.id, 1_700_000_005_000);
    expect(
      useTasksStore.getState().tasks.find((t) => t.id === created.id)?.remindedAt,
    ).toBe(1_700_000_005_000);

    // Updating reminder resets remindedAt so the new reminder can fire
    useTasksStore.getState().setTaskReminder(created.id, 1_700_000_060_000);
    const updated = useTasksStore.getState().tasks.find((t) => t.id === created.id);
    expect(updated?.reminderAt).toBe(1_700_000_060_000);
    expect(updated?.remindedAt).toBeUndefined();

    useTasksStore.getState().setTaskReminder(created.id, undefined);
    expect(
      useTasksStore.getState().tasks.find((t) => t.id === created.id)?.reminderAt,
    ).toBeUndefined();
  });
});

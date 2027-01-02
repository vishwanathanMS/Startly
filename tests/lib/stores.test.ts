import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useSettingsStore } from '@/stores/settings.store';
import { useLinksStore } from '@/stores/links.store';
import { useTasksStore } from '@/stores/tasks.store';
import { useHabitsStore } from '@/stores/habits.store';
import { useSnippetsStore } from '@/stores/snippets.store';
import { onEvent } from '@/lib/events';

describe('Zustand stores', () => {
  beforeEach(() => {
    useSettingsStore.getState().resetAll();
    useLinksStore.getState().seedDefaults();
    useTasksStore.getState().seedDefaults();
    useHabitsStore.getState().seedDefaults();
    useSnippetsStore.getState().seedDefaults();
  });

  it('toggles and reorders widgets without losing data', () => {
    useSettingsStore.getState().setWidgetVisible('tasks', false);
    expect(useSettingsStore.getState().widgets.find((w) => w.id === 'tasks')?.visible).toBe(false);
    expect(useTasksStore.getState().tasks.length).toBeGreaterThan(0);

    useSettingsStore
      .getState()
      .setWidgetOrder(['scratchpad', 'links', 'tasks', 'today', 'habits', 'snippets']);
    expect(useSettingsStore.getState().widgets[0]?.id).toBe('scratchpad');
  });

  it('migrates v2 settings by preserving order and appending missing widgets', () => {
    const migrate = useSettingsStore.persist.getOptions().migrate;
    const migrated = migrate?.(
      {
        widgets: [
          { id: 'scratchpad', visible: false, order: 0 },
          { id: 'links', visible: true, order: 1 },
          { id: 'tasks', visible: true, order: 2 },
          { id: 'today', visible: true, order: 3 },
        ],
      },
      2,
    ) as { widgets: Array<{ id: string; visible: boolean; order: number }> };

    expect(migrated.widgets.map((w) => w.id)).toEqual([
      'scratchpad',
      'links',
      'tasks',
      'today',
      'habits',
      'snippets',
    ]);
    expect(migrated.widgets[0]).toEqual({ id: 'scratchpad', visible: false, order: 0 });
    expect(migrated.widgets[4]).toEqual({ id: 'habits', visible: true, order: 4 });
    expect(migrated.widgets[5]).toEqual({ id: 'snippets', visible: true, order: 5 });
  });

  it('supports Daily Habits CRUD, daily date toggle, and Undo delete', () => {
    const added = useHabitsStore.getState().addHabit('  Journal 5m  ');
    expect(added.title).toBe('Journal 5m');

    useHabitsStore.getState().renameHabit(added.id, 'Journal 10m');
    expect(useHabitsStore.getState().habits.find((h) => h.id === added.id)?.title).toBe(
      'Journal 10m',
    );

    useHabitsStore.getState().toggleHabitToday(added.id, '2027-01-02');
    expect(
      useHabitsStore.getState().habits.find((h) => h.id === added.id)?.lastCompletedDate,
    ).toBe('2027-01-02');

    // Toggling on the next day sets the new date instead of unchecking
    useHabitsStore.getState().toggleHabitToday(added.id, '2027-01-03');
    expect(
      useHabitsStore.getState().habits.find((h) => h.id === added.id)?.lastCompletedDate,
    ).toBe('2027-01-03');

    // Toggling again on the same day unchecks
    useHabitsStore.getState().toggleHabitToday(added.id, '2027-01-03');
    expect(
      useHabitsStore.getState().habits.find((h) => h.id === added.id)?.lastCompletedDate,
    ).toBeUndefined();

    const removed = useHabitsStore.getState().removeHabit(added.id);
    expect(removed?.id).toBe(added.id);
    expect(useHabitsStore.getState().habits.some((h) => h.id === added.id)).toBe(false);

    useHabitsStore.getState().restoreLastRemoved();
    expect(useHabitsStore.getState().habits.some((h) => h.id === added.id)).toBe(true);
  });

  it('supports Snippets Vault CRUD, tag normalization, and Undo delete', () => {
    const created = useSnippetsStore.getState().addSnippet({
      title: '  Branch cleanup  ',
      content: 'git branch --merged',
      tag: '  GIT  ',
    });
    expect(created.title).toBe('Branch cleanup');
    expect(created.tag).toBe('git');

    useSnippetsStore.getState().updateSnippet(created.id, { tag: 'CLI', title: 'Prune branches' });
    const updated = useSnippetsStore.getState().snippets.find((s) => s.id === created.id);
    expect(updated?.title).toBe('Prune branches');
    expect(updated?.tag).toBe('cli');

    const removed = useSnippetsStore.getState().removeSnippet(created.id);
    expect(removed?.id).toBe(created.id);
    expect(useSnippetsStore.getState().snippets.some((s) => s.id === created.id)).toBe(false);

    useSnippetsStore.getState().restoreLastRemoved();
    expect(useSnippetsStore.getState().snippets.some((s) => s.id === created.id)).toBe(true);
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

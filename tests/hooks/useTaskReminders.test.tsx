import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Toast } from '@/components';
import { useTaskReminders } from '@/hooks/useTaskReminders';
import { useTasksStore } from '@/stores/tasks.store';

function ReminderHarness() {
  useTaskReminders();
  return null;
}

describe('useTaskReminders', () => {
  beforeEach(() => {
    useTasksStore.getState().reset();
  });

  it('fires a toast for overdue incomplete task once and allows marking done', async () => {
    const user = userEvent.setup();
    const dueTask = useTasksStore.getState().addTask('Submit report', Date.now() - 60_000);
    useTasksStore.getState().addTask('Future task', Date.now() + 60 * 60_000);

    const completed = useTasksStore.getState().addTask('Already done', Date.now() - 60_000);
    useTasksStore.getState().toggleTask(completed.id, true);

    render(
      <Toast.Provider>
        <ReminderHarness />
      </Toast.Provider>,
    );

    await waitFor(() => {
      expect(screen.getByText('Task reminder')).toBeInTheDocument();
      expect(screen.getByText('Submit report')).toBeInTheDocument();
    });
    expect(screen.queryByText('Future task')).not.toBeInTheDocument();
    expect(screen.queryByText('Already done')).not.toBeInTheDocument();

    expect(
      useTasksStore.getState().tasks.find((t) => t.id === dueTask.id)?.remindedAt,
    ).toBeDefined();

    await user.click(screen.getByRole('button', { name: 'Mark done' }));
    expect(useTasksStore.getState().tasks.find((t) => t.id === dueTask.id)?.done).toBe(true);
  });

  it('uses browser Notification API when permission is granted', async () => {
    const notificationSpy = vi.fn();
    const origNotification = globalThis.Notification;
    Object.defineProperty(globalThis, 'Notification', {
      configurable: true,
      value: Object.assign(notificationSpy, { permission: 'granted' }),
    });

    useTasksStore.getState().addTask('Call dentist', Date.now() - 10_000);

    render(
      <Toast.Provider>
        <ReminderHarness />
      </Toast.Provider>,
    );

    await waitFor(() => {
      expect(notificationSpy).toHaveBeenCalledWith('Startly — Task reminder', {
        body: 'Call dentist',
      });
    });

    Object.defineProperty(globalThis, 'Notification', {
      configurable: true,
      value: origNotification,
    });
  });
});

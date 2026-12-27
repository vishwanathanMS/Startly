import { useEffect } from 'react';
import { useTasksStore } from '@/stores/tasks.store';
import { useToast } from '@/hooks/useToast';

const CHECK_INTERVAL_MS = 15_000;

/**
 * Watches task reminders while Startly is open and alerts users via in-app toast
 * plus optional browser Notification API when permission is granted.
 */
export function useTaskReminders() {
  const tasks = useTasksStore((s) => s.tasks);
  const markTaskReminded = useTasksStore((s) => s.markTaskReminded);
  const toggleTask = useTasksStore((s) => s.toggleTask);
  const toast = useToast();

  useEffect(() => {
    const checkDue = () => {
      const now = Date.now();
      for (const task of tasks) {
        if (task.done || task.reminderAt === undefined || task.remindedAt !== undefined) {
          continue;
        }
        if (task.reminderAt <= now) {
          markTaskReminded(task.id, now);
          toast.show({
            id: `reminder-${task.id}`,
            title: 'Task reminder',
            description: task.title,
            tone: 'warning',
            duration: 0,
            action: {
              label: 'Mark done',
              onClick: () => toggleTask(task.id, true),
            },
          });

          if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
            try {
              new Notification('Startly — Task reminder', { body: task.title });
            } catch {
              // Ignore environments that restrict Notification construction.
            }
          }
        }
      }
    };

    checkDue();
    const timer = window.setInterval(checkDue, CHECK_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [markTaskReminded, tasks, toast, toggleTask]);
}

import { useState } from 'react';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  FormField,
  Icon,
  Input,
  Link,
  Meta,
  SectionHeader,
  Stack,
  TaskRow,
  useToast,
} from '@/components';
import { useClock } from '@/hooks/useClock';
import { formatReminderLabel } from '@/lib/time';
import { useSettingsStore } from '@/stores/settings.store';
import { useTasksStore } from '@/stores/tasks.store';
import { TaskReminderPopover } from './TaskReminderPopover';

export interface QuickTasksWidgetProps {
  inputRef?: React.RefObject<HTMLInputElement | null>;
  highlighted?: boolean;
}

/**
 * Daily tasks widget card supporting inline add, validation, reminders, toggle, delete, and Undo clear.
 */
export function QuickTasksWidget({ inputRef, highlighted }: QuickTasksWidgetProps) {
  const {
    tasks,
    addTask,
    toggleTask,
    setTaskReminder,
    removeTask,
    clearCompleted,
    restoreCleared,
  } = useTasksStore();
  const clock = useSettingsStore((s) => s.clock);
  const now = useClock('minute').getTime();
  const [title, setTitle] = useState('');
  const [pendingReminder, setPendingReminder] = useState<number | undefined>(undefined);
  const [error, setError] = useState('');
  const toast = useToast();

  const doneCount = tasks.filter((t) => t.done).length;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!title.trim()) {
      setError('Enter a task title');
      return;
    }
    addTask(title, pendingReminder);
    setTitle('');
    setPendingReminder(undefined);
    setError('');
  };

  const handleClearCompleted = () => {
    const count = clearCompleted();
    if (count > 0) {
      toast.show({
        title: `Cleared ${count} completed task${count === 1 ? '' : 's'}`,
        action: { label: 'Undo', onClick: restoreCleared },
      });
    }
  };

  return (
    <Card.Root id="widget-tasks" data-tour="quick-tasks" highlighted={highlighted}>
      <Card.Header>
        <SectionHeader title="Quick tasks" meta={`${doneCount} of ${tasks.length} done`} />
      </Card.Header>
      <Card.Body>
        <Stack gap={3}>
          <form onSubmit={handleSubmit}>
            <FormField.Root invalid={Boolean(error)}>
              <Stack direction="row" gap={2} align="center">
                <div style={{ flex: 1, minWidth: 0 }}>
                  <Input
                    ref={inputRef}
                    data-tour="quick-tasks-input"
                    aria-label="Add a task"
                    placeholder="Add a task…"
                    value={title}
                    onChange={(event) => {
                      setTitle(event.target.value);
                      if (error) setError('');
                    }}
                  />
                </div>
                {title.trim() || pendingReminder !== undefined ? (
                  <TaskReminderPopover
                    taskTitle="new task"
                    value={pendingReminder}
                    onChange={setPendingReminder}
                  />
                ) : null}
                <Button type="submit" variant="primary" leftIcon={<Icon name="plus" size={14} />}>
                  Add
                </Button>
              </Stack>
              {pendingReminder !== undefined ? (
                <Stack direction="row" gap={2} align="center">
                  <Badge tone="accent" size="sm">
                    <Icon name="bell" size={14} />{' '}
                    {formatReminderLabel(pendingReminder, { now, clock })}
                  </Badge>
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label="Clear pending reminder"
                    onClick={() => setPendingReminder(undefined)}
                  >
                    Clear
                  </Button>
                </Stack>
              ) : null}
              {error ? <FormField.Error>{error}</FormField.Error> : null}
            </FormField.Root>
          </form>

          {tasks.length === 0 ? (
            <EmptyState
              compact
              title="All clear"
              description="Add a task above to plan your day."
            />
          ) : (
            <Stack gap={1}>
              {tasks.map((task) => {
                const hasReminder = task.reminderAt !== undefined && !task.done;
                const overdue = hasReminder && (task.reminderAt ?? 0) <= now;
                return (
                  <TaskRow
                    key={task.id}
                    taskId={task.id}
                    title={task.title}
                    done={task.done}
                    onToggle={toggleTask}
                    onDelete={removeTask}
                    badges={
                      hasReminder && task.reminderAt !== undefined ? (
                        <Badge tone={overdue ? 'danger' : 'accent'} size="sm">
                          {formatReminderLabel(task.reminderAt, { now, clock })}
                        </Badge>
                      ) : undefined
                    }
                    actions={
                      !task.done ? (
                        <TaskReminderPopover
                          taskTitle={task.title}
                          value={task.reminderAt}
                          overdue={overdue}
                          onChange={(next) => setTaskReminder(task.id, next)}
                        />
                      ) : undefined
                    }
                  />
                );
              })}
            </Stack>
          )}
        </Stack>
      </Card.Body>
      <Card.Footer>
        <Stack direction="row" justify="between" align="center">
          <Meta>Saved locally</Meta>
          {doneCount > 0 ? (
            <Link asChild variant="muted">
              <button
                type="button"
                style={{ background: 'none', border: 0, cursor: 'pointer', fontSize: '12px' }}
                onClick={handleClearCompleted}
              >
                Clear completed
              </button>
            </Link>
          ) : null}
        </Stack>
      </Card.Footer>
    </Card.Root>
  );
}

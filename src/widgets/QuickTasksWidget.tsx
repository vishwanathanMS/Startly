import { useState } from 'react';
import {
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
import { useTasksStore } from '@/stores/tasks.store';

export interface QuickTasksWidgetProps {
  inputRef?: React.RefObject<HTMLInputElement | null>;
  highlighted?: boolean;
}

/**
 * Daily tasks widget card supporting inline add, validation, toggle, delete, and Undo clear.
 */
export function QuickTasksWidget({ inputRef, highlighted }: QuickTasksWidgetProps) {
  const { tasks, addTask, toggleTask, removeTask, clearCompleted, restoreCleared } =
    useTasksStore();
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');
  const toast = useToast();

  const doneCount = tasks.filter((t) => t.done).length;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!title.trim()) {
      setError('Enter a task title');
      return;
    }
    addTask(title);
    setTitle('');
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
              <Stack direction="row" gap={2} align="start">
                <div style={{ flex: 1 }}>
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
                <Button type="submit" variant="primary" leftIcon={<Icon name="plus" size={14} />}>
                  Add
                </Button>
              </Stack>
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
              {tasks.map((task) => (
                <TaskRow
                  key={task.id}
                  taskId={task.id}
                  title={task.title}
                  done={task.done}
                  onToggle={toggleTask}
                  onDelete={removeTask}
                />
              ))}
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

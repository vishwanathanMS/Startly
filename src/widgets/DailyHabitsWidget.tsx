import { useState } from 'react';
import {
  Button,
  Card,
  Checkbox,
  DropdownMenu,
  EmptyState,
  FormField,
  Icon,
  Input,
  Meta,
  Modal,
  ProgressBar,
  SectionHeader,
  Stack,
  useToast,
} from '@/components';
import { useClock } from '@/hooks/useClock';
import { toLocalDateKey } from '@/lib/time';
import { useHabitsStore, type Habit } from '@/stores/habits.store';
import styles from './DailyHabitsWidget.module.scss';

export interface DailyHabitsWidgetProps {
  highlighted?: boolean;
}

/**
 * Pure daily habit checklist that automatically resets at local midnight.
 */
export function DailyHabitsWidget({ highlighted }: DailyHabitsWidgetProps) {
  const {
    habits,
    addHabit,
    renameHabit,
    toggleHabitToday,
    removeHabit,
    restoreLastRemoved,
  } = useHabitsStore();
  const now = useClock('minute');
  const todayKey = toLocalDateKey(now.getTime());
  const toast = useToast();

  const [newTitle, setNewTitle] = useState('');
  const [addError, setAddError] = useState('');
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editError, setEditError] = useState('');

  const doneToday = habits.filter((h) => h.lastCompletedDate === todayKey).length;

  const handleAdd = (event: React.FormEvent) => {
    event.preventDefault();
    if (!newTitle.trim()) {
      setAddError('Enter a habit name');
      return;
    }
    addHabit(newTitle);
    setNewTitle('');
    setAddError('');
  };

  const openRename = (habit: Habit) => {
    setEditingHabit(habit);
    setEditTitle(habit.title);
    setEditError('');
  };

  const handleRenameSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!editingHabit) return;
    if (!editTitle.trim()) {
      setEditError('Enter a habit name');
      return;
    }
    renameHabit(editingHabit.id, editTitle);
    setEditingHabit(null);
    setEditTitle('');
    setEditError('');
  };

  const handleDelete = (habit: Habit) => {
    removeHabit(habit.id);
    toast.show({
      title: `Removed ${habit.title}`,
      action: { label: 'Undo', onClick: restoreLastRemoved },
    });
  };

  return (
    <>
      <Card.Root id="widget-habits" highlighted={highlighted}>
        <Card.Header>
          <SectionHeader title="Daily habits" meta={`${doneToday} / ${habits.length} today`} />
        </Card.Header>
        <Card.Body>
          <Stack gap={3}>
            {habits.length > 0 ? (
              <ProgressBar
                value={doneToday}
                max={habits.length}
                label="Daily habits progress"
                tone={doneToday === habits.length ? 'success' : 'accent'}
              />
            ) : null}

            <form onSubmit={handleAdd}>
              <FormField.Root invalid={Boolean(addError)}>
                <Stack direction="row" gap={2} align="center">
                  <div className={styles.addInputWrap}>
                    <Input
                      aria-label="Add a habit"
                      placeholder="Add a habit…"
                      maxLength={60}
                      value={newTitle}
                      onChange={(event) => {
                        setNewTitle(event.target.value);
                        if (addError) setAddError('');
                      }}
                    />
                  </div>
                  <Button
                    type="submit"
                    variant="primary"
                    leftIcon={<Icon name="plus" size={14} />}
                  >
                    Add
                  </Button>
                </Stack>
                {addError ? <FormField.Error>{addError}</FormField.Error> : null}
              </FormField.Root>
            </form>

            {habits.length === 0 ? (
              <EmptyState
                compact
                title="No habits yet"
                description="Add a daily habit above. Checked items reset every morning."
              />
            ) : (
              <div className={styles.list}>
                {habits.map((habit) => {
                  const checked = habit.lastCompletedDate === todayKey;
                  return (
                    <div key={habit.id} className={styles.row}>
                      <div className={styles.checkWrap}>
                        <Checkbox
                          checked={checked}
                          onCheckedChange={() => toggleHabitToday(habit.id, todayKey)}
                          label={habit.title}
                          strikethroughOnCheck
                        />
                      </div>
                      <DropdownMenu.Root>
                        <DropdownMenu.Trigger asChild>
                          <Button
                            className={styles.menuBtn}
                            iconOnly
                            size="sm"
                            variant="ghost"
                            aria-label={`Actions for ${habit.title}`}
                          >
                            <Icon name="more-horizontal" size={14} />
                          </Button>
                        </DropdownMenu.Trigger>
                        <DropdownMenu.Portal>
                          <DropdownMenu.Positioner>
                            <DropdownMenu.Content>
                              <DropdownMenu.Item
                                icon={<Icon name="pencil" size={14} />}
                                onSelect={() => openRename(habit)}
                              >
                                Rename
                              </DropdownMenu.Item>
                              <DropdownMenu.Separator />
                              <DropdownMenu.Item
                                icon={<Icon name="trash" size={14} />}
                                tone="danger"
                                onSelect={() => handleDelete(habit)}
                              >
                                Delete
                              </DropdownMenu.Item>
                            </DropdownMenu.Content>
                          </DropdownMenu.Positioner>
                        </DropdownMenu.Portal>
                      </DropdownMenu.Root>
                    </div>
                  );
                })}
              </div>
            )}
          </Stack>
        </Card.Body>
        <Card.Footer>
          <Meta>Resets daily · Saved locally</Meta>
        </Card.Footer>
      </Card.Root>

      <Modal.Root
        open={editingHabit !== null}
        onOpenChange={(open) => {
          if (!open) {
            setEditingHabit(null);
            setEditError('');
          }
        }}
      >
        <Modal.Portal>
          <Modal.Backdrop />
          <Modal.Content size="sm">
            <form onSubmit={handleRenameSubmit}>
              <Modal.Header>
                <div>
                  <Modal.Title>Rename habit</Modal.Title>
                  <Modal.Description>Update the label shown in Daily habits.</Modal.Description>
                </div>
                <Modal.Close iconOnly variant="ghost" size="sm" aria-label="Close rename modal">
                  <Icon name="x" size={14} />
                </Modal.Close>
              </Modal.Header>
              <Modal.Body>
                <FormField.Root invalid={Boolean(editError)}>
                  <FormField.Label>Habit name</FormField.Label>
                  <Input
                    maxLength={60}
                    value={editTitle}
                    onChange={(event) => {
                      setEditTitle(event.target.value);
                      if (editError) setEditError('');
                    }}
                  />
                  {editError ? <FormField.Error>{editError}</FormField.Error> : null}
                </FormField.Root>
              </Modal.Body>
              <Modal.Footer>
                <Modal.Close variant="ghost">Cancel</Modal.Close>
                <Button type="submit" variant="primary">
                  Save
                </Button>
              </Modal.Footer>
            </form>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    </>
  );
}

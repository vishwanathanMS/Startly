import { useState } from 'react';
import {
  Button,
  DateTimePicker,
  Icon,
  Popover,
  Stack,
  Text,
} from '@/components';
import { useSettingsStore } from '@/stores/settings.store';

export interface TaskReminderPopoverProps {
  /** Human-readable task label used for accessible button names (or "new task"). */
  taskTitle: string;
  /** Currently scheduled reminder epoch ms, if any. */
  value?: number;
  /** Whether the reminder is overdue. */
  overdue?: boolean;
  /** Callback fired when saving or clearing the reminder timestamp. */
  onChange: (reminderAt: number | undefined) => void;
}

function getPresets(now: number): Array<{ label: string; timestamp: number }> {
  const presets: Array<{ label: string; timestamp: number }> = [
    { label: 'In 15m', timestamp: now + 15 * 60_000 },
    { label: 'In 1h', timestamp: now + 60 * 60_000 },
  ];

  const tonight = new Date(now);
  tonight.setHours(18, 0, 0, 0);
  if (tonight.getTime() > now + 5 * 60_000) {
    presets.push({ label: 'Tonight 6 PM', timestamp: tonight.getTime() });
  }

  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(9, 0, 0, 0);
  presets.push({ label: 'Tomorrow 9 AM', timestamp: tomorrow.getTime() });

  return presets;
}

/**
 * Anchored reminder picker popover with quick presets, self-built DateTimePicker, and Notification opt-in.
 */
export function TaskReminderPopover({
  taskTitle,
  value,
  overdue = false,
  onChange,
}: TaskReminderPopoverProps) {
  const clockFormat = useSettingsStore((s) => s.clock);
  const [open, setOpen] = useState(false);
  const [draftDate, setDraftDate] = useState<Date>(() => new Date());
  const [presets, setPresets] = useState<Array<{ label: string; timestamp: number }>>([]);
  const [notificationPermission, setNotificationPermission] = useState<
    NotificationPermission | 'unsupported'
  >(() => (typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'));

  const handleOpenChange = (next: boolean) => {
    if (next) {
      const now = Date.now();
      setDraftDate(new Date(value ?? now + 60 * 60_000));
      setPresets(getPresets(now));
      if (typeof Notification !== 'undefined') {
        setNotificationPermission(Notification.permission);
      }
    }
    setOpen(next);
  };

  const applyTimestamp = (timestamp: number) => {
    onChange(timestamp);
    setOpen(false);
  };

  const handleEnableNotifications = async () => {
    if (typeof Notification === 'undefined') return;
    try {
      const permission = await Notification.requestPermission();
      setNotificationPermission(permission);
    } catch {
      // Ignore permission prompt errors in restricted environments.
    }
  };

  const hasReminder = value !== undefined;

  return (
    <Popover.Root open={open} onOpenChange={handleOpenChange}>
      <Popover.Trigger asChild>
        <Button
          iconOnly
          size="sm"
          variant={overdue ? 'danger' : hasReminder ? 'secondary' : 'ghost'}
          aria-label={
            hasReminder ? `Edit reminder for ${taskTitle}` : `Set reminder for ${taskTitle}`
          }
          title={hasReminder ? 'Edit reminder' : 'Set reminder'}
        >
          <Icon name="bell" size={14} />
        </Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner placement="bottom-end" offset={{ x: 0, y: 8 }}>
          <Popover.Content
            style={{
              width: 'min(452px, calc(100vw - 24px))',
              maxWidth: 'calc(100vw - 24px)',
            }}
          >
            <Stack gap={3}>
              <Stack direction="row" justify="between" align="center">
                <Popover.Title style={{ marginBottom: 0 }}>Task reminder</Popover.Title>
                <Popover.Close
                  size="sm"
                  variant="ghost"
                  aria-label="Close reminder picker"
                  style={{ width: 28, padding: 0 }}
                >
                  <Icon name="x" size={14} />
                </Popover.Close>
              </Stack>

              <Stack direction="row" gap={1} wrap>
                {presets.map((preset) => (
                  <Button
                    key={preset.label}
                    size="sm"
                    variant="secondary"
                    onClick={() => applyTimestamp(preset.timestamp)}
                  >
                    {preset.label}
                  </Button>
                ))}
              </Stack>

              <DateTimePicker
                value={draftDate}
                onChange={setDraftDate}
                clockFormat={clockFormat}
              />

              {notificationPermission === 'default' ? (
                <Button
                  size="sm"
                  variant="ghost"
                  leftIcon={<Icon name="bell" size={14} />}
                  onClick={() => void handleEnableNotifications()}
                >
                  Enable browser alerts
                </Button>
              ) : notificationPermission === 'denied' ? (
                <Text size="xs" tone="muted">
                  Browser alerts are blocked; in-app toasts will still show.
                </Text>
              ) : null}

              <Stack direction="row" justify="between" align="center" gap={2}>
                {hasReminder ? (
                  <Button
                    size="sm"
                    variant="ghost"
                    leftIcon={<Icon name="bell-off" size={14} />}
                    onClick={() => {
                      onChange(undefined);
                      setOpen(false);
                    }}
                  >
                    Clear
                  </Button>
                ) : (
                  <span />
                )}
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => applyTimestamp(draftDate.getTime())}
                >
                  Save
                </Button>
              </Stack>
            </Stack>
          </Popover.Content>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

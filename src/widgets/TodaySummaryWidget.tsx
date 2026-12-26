import { useEffect, useState } from 'react';
import {
  Button,
  Card,
  Icon,
  Meta,
  ProgressRing,
  SectionHeader,
  SegmentedControl,
  Stack,
  Text,
} from '@/components';
import { useClock } from '@/hooks/useClock';
import { useFocusTimer } from '@/hooks/useFocusTimer';
import { formatDurationMMSS, formatFocusTotal, toLocalDateKey } from '@/lib/time';
import { useTasksStore } from '@/stores/tasks.store';
import { useFocusStore } from '@/stores/focus.store';
import { useSettingsStore } from '@/stores/settings.store';

export interface TodaySummaryWidgetProps {
  highlighted?: boolean;
}

/**
 * Today summary card pairing daily completed tasks and focus total with an inline drift-free timer.
 */
export function TodaySummaryWidget({ highlighted }: TodaySummaryWidgetProps) {
  const tasks = useTasksStore((s) => s.tasks);
  const sessions = useFocusStore((s) => s.sessions);
  const defaultMinutes = useSettingsStore((s) => s.focusMinutes);
  const updateSettings = useSettingsStore((s) => s.update);
  const [selectedMinutes, setSelectedMinutes] = useState<15 | 25 | 50>(defaultMinutes);
  const timer = useFocusTimer(selectedMinutes);
  const now = useClock('minute');

  const todayKey = toLocalDateKey(now.getTime());
  const tasksDoneToday = tasks.filter(
    (t) => t.done && t.completedAt && toLocalDateKey(t.completedAt) === todayKey,
  ).length;
  const focusSecondsToday =
    sessions
      .filter((s) => toLocalDateKey(s.startedAt) === todayKey)
      .reduce((sum, s) => sum + s.elapsedSec, 0) + timer.elapsedSec;

  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    if (timer.status === 'running') {
      document.title = `${formatDurationMMSS(timer.remainingSec)} · Startly`;
    } else {
      document.title = 'Startly';
    }
    return () => {
      document.title = 'Startly';
    };
  }, [timer.remainingSec, timer.status]);

  const announce = (msg: string) => {
    setAnnouncement('');
    window.requestAnimationFrame(() => setAnnouncement(msg));
  };

  return (
    <Card.Root id="widget-today" highlighted={highlighted}>
      <Card.Header>
        <SectionHeader title="Today" meta={todayKey} />
      </Card.Header>
      <Card.Body>
        <Stack gap={4}>
          <Stack direction="row" gap={4} justify="between">
            <div>
              <Meta uppercase>Tasks done</Meta>
              <Text size="lg" weight="semibold">
                {tasksDoneToday}
              </Text>
            </div>
            <div>
              <Meta uppercase>Focus time</Meta>
              <Text size="lg" weight="semibold">
                {formatFocusTotal(focusSecondsToday)}
              </Text>
            </div>
          </Stack>

          <Stack align="center" gap={3}>
            <ProgressRing
              value={timer.elapsedSec}
              max={timer.plannedSec}
              size={104}
              label="Focus timer"
            >
              <Meta size="sm" tone="default">
                {formatDurationMMSS(timer.remainingSec)}
              </Meta>
            </ProgressRing>

            {focusSecondsToday === 0 && timer.status === 'idle' ? (
              <Text size="xs" tone="muted">
                No focus time yet. Start a session.
              </Text>
            ) : null}

            <SegmentedControl.Root
              size="sm"
              aria-label="Focus duration"
              value={String(selectedMinutes)}
              onChange={(val) => {
                const mins = Number(val) as 15 | 25 | 50;
                setSelectedMinutes(mins);
                updateSettings({ focusMinutes: mins });
              }}
            >
              <SegmentedControl.Item value="15">15m</SegmentedControl.Item>
              <SegmentedControl.Item value="25">25m</SegmentedControl.Item>
              <SegmentedControl.Item value="50">50m</SegmentedControl.Item>
            </SegmentedControl.Root>

            <Stack direction="row" gap={2}>
              {timer.status === 'idle' ? (
                <Button
                  size="sm"
                  variant="primary"
                  leftIcon={<Icon name="play" size={14} />}
                  onClick={() => {
                    timer.start(selectedMinutes);
                    announce(`Focus timer started for ${selectedMinutes} minutes.`);
                  }}
                >
                  Start
                </Button>
              ) : timer.status === 'running' ? (
                <Button
                  size="sm"
                  variant="secondary"
                  leftIcon={<Icon name="pause" size={14} />}
                  onClick={() => {
                    timer.pause();
                    announce('Focus timer paused.');
                  }}
                >
                  Pause
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="primary"
                  leftIcon={<Icon name="play" size={14} />}
                  onClick={() => {
                    timer.resume();
                    announce('Focus timer resumed.');
                  }}
                >
                  Resume
                </Button>
              )}
              {timer.status !== 'idle' ? (
                <Button
                  size="sm"
                  variant="ghost"
                  leftIcon={<Icon name="rotate-ccw" size={14} />}
                  onClick={() => {
                    timer.reset();
                    announce('Focus timer reset.');
                  }}
                >
                  Reset
                </Button>
              ) : null}
            </Stack>
            <span className="sr-only" aria-live="polite">
              {announcement}
            </span>
          </Stack>
        </Stack>
      </Card.Body>
    </Card.Root>
  );
}

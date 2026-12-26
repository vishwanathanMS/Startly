import { useState } from 'react';
import {
  Button,
  Card,
  ClockTile,
  EmptyState,
  Icon,
  Popover,
  SectionHeader,
  Select,
  Stack,
} from '@/components';
import { useClock } from '@/hooks/useClock';
import { formatTime } from '@/lib/time';
import { CURATED_TIMEZONES, useWorldClockStore } from '@/stores/worldClock.store';
import { useSettingsStore } from '@/stores/settings.store';

export interface WorldClockWidgetProps {
  highlighted?: boolean;
}

/**
 * World clock card displaying up to 4 IANA timezones powered solely by Intl.DateTimeFormat.
 */
export function WorldClockWidget({ highlighted }: WorldClockWidgetProps) {
  const { clocks, addClock, removeClock } = useWorldClockStore();
  const clockFormat = useSettingsStore((s) => s.clock);
  const now = useClock('minute');
  const [popoverOpen, setPopoverOpen] = useState(false);

  const available = CURATED_TIMEZONES.filter(
    (tz) => !clocks.some((c) => c.timeZone === tz.timeZone),
  );

  return (
    <Card.Root id="widget-worldClock" highlighted={highlighted}>
      <Card.Header>
        <SectionHeader
          title="World clock"
          meta={`${clocks.length}/4`}
          actions={
            clocks.length < 4 ? (
              <Popover.Root open={popoverOpen} onOpenChange={setPopoverOpen}>
                <Popover.Trigger asChild>
                  <Button iconOnly size="sm" variant="ghost" aria-label="Add city">
                    <Icon name="plus" size={14} />
                  </Button>
                </Popover.Trigger>
                <Popover.Portal>
                  <Popover.Positioner placement="bottom-end">
                    <Popover.Content>
                      <Popover.Title>Add city</Popover.Title>
                      <Select.Root
                        searchable
                        onChange={(tz) => {
                          addClock(tz);
                          setPopoverOpen(false);
                        }}
                      >
                        <Select.Trigger aria-label="Select city timezone">
                          <Select.Value placeholder="Choose a city…" />
                        </Select.Trigger>
                        <Select.Portal>
                          <Select.Positioner>
                            <Select.Content>
                              <Select.Search placeholder="Search IANA zone…" />
                              {available.map((tz) => (
                                <Select.Item key={tz.timeZone} value={tz.timeZone}>
                                  {tz.name}
                                </Select.Item>
                              ))}
                              <Select.Empty>No matching cities</Select.Empty>
                            </Select.Content>
                          </Select.Positioner>
                        </Select.Portal>
                      </Select.Root>
                    </Popover.Content>
                  </Popover.Positioner>
                </Popover.Portal>
              </Popover.Root>
            ) : null
          }
        />
      </Card.Header>
      <Card.Body>
        {clocks.length === 0 ? (
          <EmptyState compact title="No cities added" description="Click + to track a timezone." />
        ) : (
          <Stack gap={2}>
            {clocks.map((entry) => (
              <ClockTile
                key={entry.id}
                label={entry.label}
                time={formatTime(now, { clock: clockFormat, timeZone: entry.timeZone })}
                offset={entry.timeZone.split('/')[1]?.replace('_', ' ')}
                onRemove={() => removeClock(entry.id)}
              />
            ))}
          </Stack>
        )}
      </Card.Body>
    </Card.Root>
  );
}

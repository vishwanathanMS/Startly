import { Heading, Meta, Stack } from '@/components';
import { useClock } from '@/hooks/useClock';
import { formatDateLine, getGreeting } from '@/lib/time';
import { useSettingsStore } from '@/stores/settings.store';

/**
 * Editorial mono date line and Newsreader serif greeting section.
 */
export function GreetingSection() {
  const now = useClock('minute');
  const name = useSettingsStore((s) => s.name);
  const city = useSettingsStore((s) => s.city);

  const dateLine = city.trim()
    ? `${formatDateLine(now)} · ${city.trim().toUpperCase()}`
    : formatDateLine(now);
  const greeting = name.trim() ? `${getGreeting(now)}, ${name.trim()}` : getGreeting(now);

  return (
    <Stack gap={2} id="section-greeting">
      <Meta as="time" dateTime={now.toISOString()} uppercase>
        {dateLine}
      </Meta>
      <Heading as="h1" size="display">
        {greeting}
      </Heading>
    </Stack>
  );
}

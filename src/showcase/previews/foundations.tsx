import {
  Button,
  Heading,
  Icon,
  ICON_NAMES,
  Meta,
  Stack,
  Text,
  ThemeProvider,
  ThemeToggle,
  Grid,
  Tooltip,
} from '@/components';
import { tokens } from '@/styles/generated/tokens';
import type { ComponentPreviewEntry } from './types';

export const foundationPreviews: Record<string, ComponentPreviewEntry> = {
  'theme-provider': {
    render: () => (
      <Stack gap={4}>
        <Stack direction="row" gap={3} align="center" wrap>
          <ThemeToggle />
          <Text size="sm" tone="muted">
            Toggle global Light / Dark mode (or press D outside inputs).
          </Text>
        </Stack>
        <Grid columns="auto-fit" minItemWidth="220px" gap={3}>
          {(['light', 'dark'] as const).map((theme) => (
            <ThemeProvider key={theme} scoped mode={theme}>
              <div
                style={{
                  padding: 16,
                  borderRadius: 8,
                  border: '1px solid var(--border)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <Meta uppercase>{theme} tokens</Meta>
                <Text size="xs">
                  page: {tokens[theme]['--bg-page']} · card: {tokens[theme]['--bg-card']}
                </Text>
                <Text size="xs">accent: {tokens[theme]['--accent']}</Text>
                <Button size="sm" variant="primary">
                  {theme === 'light' ? 'Light button' : 'Dark button'}
                </Button>
              </div>
            </ThemeProvider>
          ))}
        </Grid>
      </Stack>
    ),
    code: `<ThemeProvider defaultMode="system">
  <App />
</ThemeProvider>

<ThemeProvider scoped mode="dark">
  <PreviewCard />
</ThemeProvider>`,
    a11y: [
      'Updates `data-theme` on `<html>` (or scoped wrapper) without flashing via `theme-bootstrap.js`.',
      '`ThemeToggle` dynamically flips `aria-label` between light and dark actions.',
    ],
  },
  typography: {
    render: () => (
      <Stack gap={4}>
        <Heading as="h2" size="display">
          Good morning, Elena
        </Heading>
        <Heading as="h3" size="xl">
          Section heading (Newsreader)
        </Heading>
        <Text>
          Body copy uses Inter at a comfortable measure for calm editorial reading.
        </Text>
        <Text tone="muted" size="sm">
          Muted helper text provides secondary context without visual noise.
        </Text>
        <Stack direction="row" gap={4} wrap>
          <Meta uppercase>Thu, Apr 17</Meta>
          <Meta>10:42 AM</Meta>
          <Meta tone="default">Tabular 12:34:56</Meta>
        </Stack>
      </Stack>
    ),
    code: `<Heading as="h1" size="display">Good morning, Elena</Heading>
<Heading as="h2" size="xl">Section heading</Heading>
<Text tone="muted">Editorial body copy in Inter.</Text>
<Meta uppercase>Thu, Apr 17</Meta>`,
    a11y: [
      'Explicit `as` prop keeps semantic heading hierarchy separate from visual scale.',
      'Tabular numerals (`tabular-nums`) prevent layout jitter on live clocks and timers.',
    ],
  },
  icon: {
    render: () => (
      <Grid columns="auto-fit" minItemWidth="44px" gap={2}>
        {ICON_NAMES.map((name) => (
          <Tooltip.Root key={name} delay={150}>
            <Tooltip.Trigger asChild>
              <button
                type="button"
                aria-label={name}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 40,
                  height: 40,
                  borderRadius: 8,
                  border: '1px solid var(--border)',
                  background: 'var(--bg-card)',
                  color: 'var(--text)',
                  cursor: 'pointer',
                }}
              >
                <Icon name={name} size={16} />
              </button>
            </Tooltip.Trigger>
            <Tooltip.Portal>
              <Tooltip.Positioner>
                <Tooltip.Content>{name}</Tooltip.Content>
              </Tooltip.Positioner>
            </Tooltip.Portal>
          </Tooltip.Root>
        ))}
      </Grid>
    ),
    code: `<Icon name="sparkles" size={16} />
<Icon name="settings" size={20} label="Settings" />`,
    a11y: [
      'Icons without `label` default to `aria-hidden="true"` so screen readers stay clean.',
      'Passing `label` sets `role="img"` and `aria-label` automatically.',
    ],
  },
};

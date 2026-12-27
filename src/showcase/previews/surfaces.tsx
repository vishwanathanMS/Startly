import { useState } from 'react';
import {
  Accordion,
  Badge,
  Banner,
  Button,
  Card,
  EmptyState,
  ErrorBoundary,
  Grid,
  Icon,
  ReorderableList,
  SectionHeader,
  Stack,
  Tabs,
  Text,
  WidgetGrid,
} from '@/components';
import type { ComponentPreviewEntry } from './types';

function ReorderablePreview() {
  const [order, setOrder] = useState(['links', 'tasks', 'today']);
  const labels: Record<string, string> = {
    links: 'Quick links',
    tasks: 'Quick tasks',
    today: 'Today summary',
  };
  return (
    <ReorderableList.Root order={order} onReorder={setOrder} aria-label="Demo widget order">
      {order.map((id) => (
        <ReorderableList.Item key={id} value={id} label={labels[id] ?? id}>
          <Text size="sm" weight="medium">
            {labels[id]}
          </Text>
          <ReorderableList.Actions />
        </ReorderableList.Item>
      ))}
    </ReorderableList.Root>
  );
}

function BoomWidget({
  shouldThrow,
  onTrigger,
}: {
  shouldThrow: boolean;
  onTrigger: () => void;
}) {
  if (shouldThrow) throw new Error('Simulated widget failure.');
  return (
    <Stack direction="row" justify="between" align="center" gap={3}>
      <Text size="sm">Widget is healthy and rendering normally.</Text>
      <Button size="sm" variant="danger" onClick={onTrigger}>
        Trigger error
      </Button>
    </Stack>
  );
}

function ErrorBoundaryPreview() {
  const [shouldThrow, setShouldThrow] = useState(false);

  return (
    <ErrorBoundary
      resetKeys={[shouldThrow]}
      fallback={({ error, reset }) => (
        <EmptyState
          compact
          icon={<Icon name="alert-triangle" size={20} />}
          title="Isolated crash"
          description={error.message}
          action={
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setShouldThrow(false);
                reset();
              }}
            >
              Recover widget
            </Button>
          }
        />
      )}
    >
      <Card.Root>
        <BoomWidget shouldThrow={shouldThrow} onTrigger={() => setShouldThrow(true)} />
      </Card.Root>
    </ErrorBoundary>
  );
}

export const surfacePreviews: Record<string, ComponentPreviewEntry> = {
  card: {
    render: () => (
      <Grid columns="auto-fit" minItemWidth="240px" gap={3}>
        <Card.Root>
          <Card.Header>
            <SectionHeader title="Standard card" meta="3 items" />
          </Card.Header>
          <Card.Body>
            <Text size="sm" tone="muted">
              Calm 1px border surface driven by `$card-bg` and `$card-padding`.
            </Text>
          </Card.Body>
          <Card.Footer>
            <Badge tone="neutral">Default</Badge>
          </Card.Footer>
        </Card.Root>
        <Card.Root highlighted>
          <Card.Header>
            <SectionHeader title="Highlighted card" meta="Active" />
          </Card.Header>
          <Card.Body>
            <Text size="sm" tone="muted">
              Used when deep-linking from Showcase via `?highlight=`.
            </Text>
          </Card.Body>
        </Card.Root>
      </Grid>
    ),
    code: `<Card.Root>
  <Card.Header><SectionHeader title="Quick tasks" meta="2 of 3" /></Card.Header>
  <Card.Body>...</Card.Body>
  <Card.Footer>Saved locally</Card.Footer>
</Card.Root>`,
    a11y: ['Uses semantic containment without forcing interactive roles on static cards.'],
  },
  'section-header': {
    render: () => (
      <SectionHeader
        title="Quick links"
        meta="7 pinned"
        actions={
          <Button iconOnly size="sm" variant="ghost" aria-label="Add shortcut">
            <Icon name="plus" size={14} />
          </Button>
        }
      />
    ),
    code: `<SectionHeader
  title="Quick links"
  meta="7 pinned"
  actions={<Button iconOnly size="sm" variant="ghost" aria-label="Add shortcut"><Icon name="plus" size={14} /></Button>}
/>`,
    a11y: ['Pairs concise heading text with tabular monospace metadata and keyboard-accessible action slots.'],
  },
  'stack-grid': {
    render: () => (
      <Stack gap={4}>
        <Grid columns={3} gap={2}>
          {['One', 'Two', 'Three'].map((label) => (
            <Card.Root key={label}>
              <Text size="sm" weight="medium">
                {label}
              </Text>
            </Card.Root>
          ))}
        </Grid>
        <Stack direction="row" gap={2} wrap>
          <Badge tone="accent">Row item A</Badge>
          <Badge tone="neutral">Row item B</Badge>
          <Badge tone="success">Row item C</Badge>
        </Stack>
      </Stack>
    ),
    code: `<Stack gap={4}>
  <Grid columns="auto-fit" minItemWidth="200px" gap={3}>...</Grid>
</Stack>`,
    a11y: ['Pure CSS flex/grid layout primitives with zero DOM focus interference.'],
  },
  'widget-grid': {
    render: () => (
      <WidgetGrid
        items={[
          { id: 'a', weight: 2, node: <Card.Root><Text size="sm" weight="medium">Quick links (w:2)</Text></Card.Root> },
          { id: 'b', weight: 1, node: <Card.Root><Text size="sm" weight="medium">Tasks (w:1)</Text></Card.Root> },
          { id: 'c', weight: 1, node: <Card.Root><Text size="sm" weight="medium">Today (w:1)</Text></Card.Root> },
          { id: 'd', weight: 1, node: <Card.Root><Text size="sm" weight="medium">Scratchpad (w:1)</Text></Card.Root> },
        ]}
      />
    ),
    code: `<WidgetGrid
  items={visibleWidgets}
  emptyState={<EmptyState title="No widgets turned on" />}
/>`,
    a11y: ['Balances arbitrary subsets of visible widgets using shortest-column CSS grid columns.'],
  },
  tabs: {
    render: () => (
      <Tabs.Root defaultValue="general">
        <Tabs.List aria-label="Demo tabs">
          <Tabs.Trigger value="general">General</Tabs.Trigger>
          <Tabs.Trigger value="appearance">Appearance</Tabs.Trigger>
          <Tabs.Trigger value="data">Data</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Panel value="general">
          <Text size="sm" tone="muted">
            General preferences including greeting name, city, and clock format.
          </Text>
        </Tabs.Panel>
        <Tabs.Panel value="appearance">
          <Text size="sm" tone="muted">
            Switch between Light, Dark, or System themes and Comfortable or Compact density.
          </Text>
        </Tabs.Panel>
        <Tabs.Panel value="data">
          <Text size="sm" tone="muted">
            Export or import local JSON backups safely on your device.
          </Text>
        </Tabs.Panel>
      </Tabs.Root>
    ),
    code: `<Tabs.Root defaultValue="general">
  <Tabs.List aria-label="Settings tabs">
    <Tabs.Trigger value="general">General</Tabs.Trigger>
    <Tabs.Trigger value="appearance">Appearance</Tabs.Trigger>
  </Tabs.List>
  <Tabs.Panel value="general">...</Tabs.Panel>
</Tabs.Root>`,
    a11y: [
      'Implements WAI-ARIA automatic-activation tabs with `role="tablist"`, `role="tab"`, and `role="tabpanel"`.',
      'Supports Left/Right (or Up/Down) arrow keys, Home, and End navigation.',
    ],
  },
  accordion: {
    render: () => (
      <Accordion.Root type="single" collapsible defaultValue="item-1">
        <Accordion.Item value="item-1">
          <Accordion.Trigger>Why zero third-party UI libraries?</Accordion.Trigger>
          <Accordion.Content>
            <Text size="sm" tone="muted">
              Every overlay, focus trap, and positioning hook is built inside Startly for full
              accessibility control and lean bundles.
            </Text>
          </Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="item-2">
          <Accordion.Trigger>How are tokens themed?</Accordion.Trigger>
          <Accordion.Content>
            <Text size="sm" tone="muted">
              Three-tier W3C JSON tokens compile into CSS variables inside `@layer tokens`,
              with SCSS aliases for component modules.
            </Text>
          </Accordion.Content>
        </Accordion.Item>
      </Accordion.Root>
    ),
    code: `<Accordion.Root type="single" collapsible defaultValue="item-1">
  <Accordion.Item value="item-1">
    <Accordion.Trigger>Section heading</Accordion.Trigger>
    <Accordion.Content>Panel details.</Accordion.Content>
  </Accordion.Item>
</Accordion.Root>`,
    a11y: [
      'Triggers expose `aria-expanded` and `aria-controls` linked to `role="region"` panels.',
      'ArrowUp/ArrowDown, Home, and End move focus cleanly between enabled triggers.',
    ],
  },
  'reorderable-list': {
    render: () => <ReorderablePreview />,
    code: `<ReorderableList.Root order={order} onReorder={setOrder}>
  {order.map((id) => (
    <ReorderableList.Item key={id} value={id} label={labels[id]}>
      <span>{labels[id]}</span>
      <ReorderableList.Actions />
    </ReorderableList.Item>
  ))}
</ReorderableList.Root>`,
    a11y: [
      'Keyboard-first Up/Down controls work reliably without drag-and-drop barriers.',
      'Polite `aria-live` region announces new item position on every move.',
    ],
  },
  'empty-state': {
    render: () => (
      <EmptyState
        icon={<Icon name="layout-grid" size={24} />}
        title="No widgets turned on"
        description="Turn widgets back on anytime in Settings."
        action={
          <Button size="sm" variant="primary">
            Choose widgets
          </Button>
        }
      />
    ),
    code: `<EmptyState
  icon={<Icon name="layout-grid" size={24} />}
  title="No widgets turned on"
  description="Turn widgets back on anytime."
  action={<Button variant="primary">Choose widgets</Button>}
/>`,
    a11y: ['Clear heading, concise copy, and single primary recovery action.'],
  },
  banner: {
    render: () => (
      <Stack gap={3}>
        <Banner.Root tone="info">
          <Banner.Icon />
          <Banner.Content>
            <Banner.Title>Local-first storage</Banner.Title>
            <Banner.Description>Your workspace stays entirely in this browser.</Banner.Description>
          </Banner.Content>
        </Banner.Root>
        <Banner.Root tone="warning">
          <Banner.Icon />
          <Banner.Content>
            <Banner.Title>Storage unavailable</Banner.Title>
            <Banner.Description>Changes are kept in memory for this session.</Banner.Description>
          </Banner.Content>
          <Banner.Close />
        </Banner.Root>
      </Stack>
    ),
    code: `<Banner.Root tone="warning">
  <Banner.Icon />
  <Banner.Content>
    <Banner.Title>Storage unavailable</Banner.Title>
    <Banner.Description>Changes stay in memory.</Banner.Description>
  </Banner.Content>
  <Banner.Close onClick={dismiss} />
</Banner.Root>`,
    a11y: ['Uses `role="alert"` for warning/danger tones and `role="status"` for info/success tones.'],
  },
  'error-boundary': {
    render: () => <ErrorBoundaryPreview />,
    code: `<ErrorBoundary resetKeys={[widgetId]}>
  <WidgetCard />
</ErrorBoundary>`,
    a11y: ['Isolates widget crashes into a compact EmptyState with an explicit Retry action.'],
  },
};

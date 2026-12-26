import { useState } from 'react';
import {
  ClockTile,
  CodeBlock,
  Grid,
  Kbd,
  LinkTile,
  Meta,
  ProgressBar,
  ProgressRing,
  Stack,
  Table,
  TaskRow,
} from '@/components';
import type { ComponentPreviewEntry } from './types';

function TaskRowPreview() {
  const [doneA, setDoneA] = useState(true);
  const [doneB, setDoneB] = useState(false);
  return (
    <Stack gap={1} style={{ maxWidth: 420 }}>
      <TaskRow
        taskId="a"
        title="Finalize component API contract"
        done={doneA}
        onToggle={(_, next) => setDoneA(next)}
        meta="Done"
      />
      <TaskRow
        taskId="b"
        title="Verify live Showcase previews"
        done={doneB}
        onToggle={(_, next) => setDoneB(next)}
        onDelete={() => undefined}
      />
    </Stack>
  );
}

export const dataPreviews: Record<string, ComponentPreviewEntry> = {
  'link-tile': {
    render: () => (
      <Grid columns="auto-fit" minItemWidth="200px" gap={2}>
        <LinkTile
          name="GitHub"
          url="https://github.com"
          icon={{ kind: 'lucide', value: 'code' }}
        />
        <LinkTile
          name="Linear"
          url="https://linear.app"
          icon={{ kind: 'emoji', value: '⚡' }}
        />
        <LinkTile
          variant="add"
          name="Add shortcut"
          url=""
          icon={{ kind: 'lucide', value: 'plus' }}
        />
      </Grid>
    ),
    code: `<LinkTile
  name="GitHub"
  url="https://github.com"
  icon={{ kind: 'lucide', value: 'code' }}
/>`,
    a11y: [
      'Avoids external favicon requests for privacy and instant local rendering.',
      'Menu slot reveals on hover, focus-within, and always on touch (`@media (hover: none)`).',
    ],
  },
  'task-row': {
    render: () => <TaskRowPreview />,
    code: `<TaskRow
  taskId={task.id}
  title={task.title}
  done={task.done}
  onToggle={toggleTask}
  onDelete={removeTask}
/>`,
    a11y: ['Checkbox toggle and delete icon-only button are independently focusable and labeled.'],
  },
  'clock-tile': {
    render: () => (
      <Stack gap={2} style={{ maxWidth: 320 }}>
        <ClockTile label="NYC" offset="New York" time="10:42 AM" onRemove={() => undefined} />
        <ClockTile label="TYO" offset="Tokyo" time="11:42 PM" />
      </Stack>
    ),
    code: `<ClockTile label="NYC" offset="New York" time="10:42 AM" onRemove={remove} />`,
    a11y: ['Tabular numerals align timestamps vertically while remove buttons carry city-specific `aria-label`s.'],
  },
  'code-block': {
    render: () => (
      <CodeBlock
        title="Button.tsx"
        language="tsx"
        code={`<Button variant="primary" leftIcon={<Icon name="plus" size={14} />}>
  Add task
</Button>`}
      />
    ),
    code: `<CodeBlock title="Example.tsx" language="tsx" code={snippet} />`,
    a11y: ['Announces copy confirmation through a polite `aria-live` region.'],
  },
  table: {
    render: () => (
      <Table.Root compact>
        <Table.Header>
          <Table.Row>
            <Table.Head>Shortcut</Table.Head>
            <Table.Head>Action</Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          <Table.Row>
            <Table.Cell>
              <Kbd keys={['Ctrl', 'K']} />
            </Table.Cell>
            <Table.Cell>Open command palette</Table.Cell>
          </Table.Row>
          <Table.Row>
            <Table.Cell>
              <Kbd>/</Kbd>
            </Table.Cell>
            <Table.Cell>Focus search input</Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table.Root>
    ),
    code: `<Table.Root compact>
  <Table.Header><Table.Row><Table.Head>Key</Table.Head></Table.Row></Table.Header>
  <Table.Body><Table.Row><Table.Cell><Kbd>D</Kbd></Table.Cell></Table.Row></Table.Body>
</Table.Root>`,
    a11y: ['Uses native `<table>`, `<thead>`, `<tbody>`, and `<th scope="col">` semantics.'],
  },
  'progress-bar': {
    render: () => (
      <Stack gap={3} style={{ maxWidth: 360 }}>
        <ProgressBar value={68} label="Upload progress" showValue />
        <ProgressBar value={100} tone="success" label="Completed" showValue />
        <ProgressBar value={0} indeterminate label="Syncing" />
      </Stack>
    ),
    code: `<ProgressBar value={68} label="Upload progress" showValue />`,
    a11y: ['Exposes `role="progressbar"` with `aria-valuemin`, `aria-valuemax`, and `aria-valuenow`.'],
  },
  'progress-ring': {
    render: () => (
      <Stack direction="row" gap={6} wrap align="center">
        <ProgressRing value={18} max={25} size={96} label="Focus progress">
          <Meta size="sm" tone="default">
            07:00
          </Meta>
        </ProgressRing>
        <ProgressRing value={25} max={25} size={80} tone="success" label="Completed">
          <Meta size="sm" tone="default">
            Done
          </Meta>
        </ProgressRing>
      </Stack>
    ),
    code: `<ProgressRing value={elapsed} max={planned} size={104} label="Focus timer">
  <Meta size="sm">{remainingLabel}</Meta>
</ProgressRing>`,
    a11y: ['Uses `role="progressbar"` with coarse-grained `aria-label` so live timers do not spam screen readers.'],
  },
};

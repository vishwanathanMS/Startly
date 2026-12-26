import { useState } from 'react';
import {
  Badge,
  Button,
  Divider,
  Icon,
  Kbd,
  Link,
  Skeleton,
  Spinner,
  Stack,
  StatusDot,
  Text,
} from '@/components';
import type { ComponentPreviewEntry } from './types';

function ButtonPreview() {
  const [liked, setLiked] = useState(false);
  return (
    <Stack gap={4}>
      <Stack direction="row" gap={2} wrap align="center">
        <Button variant="primary">Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="danger">Danger</Button>
        <Button variant="primary" loading>
          Saving
        </Button>
      </Stack>
      <Stack direction="row" gap={2} wrap align="center">
        <Button size="sm" variant="secondary" leftIcon={<Icon name="plus" size={14} />}>
          Small
        </Button>
        <Button size="md" variant="secondary" rightIcon={<Icon name="arrow-right" size={14} />}>
          Medium
        </Button>
        <Button
          iconOnly
          variant={liked ? 'primary' : 'secondary'}
          active={liked}
          aria-label="Toggle favorite"
          onClick={() => setLiked((v) => !v)}
        >
          <Icon name="sparkles" size={16} />
        </Button>
        <Button iconOnly shape="round" variant="ghost" aria-label="Settings">
          <Icon name="settings" size={16} />
        </Button>
      </Stack>
    </Stack>
  );
}

export const primitivePreviews: Record<string, ComponentPreviewEntry> = {
  button: {
    render: () => <ButtonPreview />,
    code: `<Button variant="primary" leftIcon={<Icon name="plus" size={14} />}>
  Add task
</Button>
<Button iconOnly variant="ghost" aria-label="Settings">
  <Icon name="settings" size={16} />
</Button>`,
    a11y: [
      'Defaults to `type="button"` to prevent unintended form submissions.',
      'Uses `aria-busy` while loading and `aria-pressed` for toggle `active` state.',
      'Supports `asChild` to style RouterLink/anchors without nested interactive elements.',
    ],
  },
  kbd: {
    render: () => (
      <Stack direction="row" gap={4} wrap align="center">
        <Kbd keys={['Ctrl', 'K']} />
        <Kbd keys={['Ctrl', ',']} />
        <Kbd size="sm">Esc</Kbd>
        <Kbd>/</Kbd>
        <Kbd>D</Kbd>
      </Stack>
    ),
    code: `<Kbd keys={['Ctrl', 'K']} />
<Kbd size="sm">Esc</Kbd>`,
    a11y: [
      'Uses native `<kbd>` elements with monospace tabular sizing.',
      'Separators are marked `aria-hidden="true"` so screen readers announce key names cleanly.',
    ],
  },
  badge: {
    render: () => (
      <Stack direction="row" gap={2} wrap align="center">
        <Badge tone="neutral">Neutral</Badge>
        <Badge tone="accent">Accent</Badge>
        <Badge tone="success">Stable</Badge>
        <Badge tone="warning">Beta</Badge>
        <Badge tone="danger">Deprecated</Badge>
      </Stack>
    ),
    code: `<Badge tone="success">Stable</Badge>
<Badge tone="accent">v2.0</Badge>`,
    a11y: [
      'Communicates status through visible text alongside semantic color tokens.',
      'Keeps non-interactive badges focus-free to reduce keyboard tab stops.',
    ],
  },
  link: {
    render: () => (
      <Stack gap={3} align="start">
        <Link href="#/components">Internal showcase link</Link>
        <Link href="https://developer.mozilla.org" external>
          External MDN documentation
        </Link>
        <Link href="#/components/button" variant="muted">
          Muted secondary link
        </Link>
      </Stack>
    ),
    code: `<Link href="https://developer.mozilla.org" external>
  MDN Docs
</Link>`,
    a11y: [
      'External links automatically set `rel="noopener noreferrer"` and render an external icon.',
      'Supports `asChild` to compose cleanly with React Router `<Link>`.',
    ],
  },
  divider: {
    render: () => (
      <Stack gap={4}>
        <Text size="sm">Content above</Text>
        <Divider />
        <Divider label="Or continue with" />
        <Text size="sm">Content below</Text>
      </Stack>
    ),
    code: `<Divider />
<Divider label="Page sections" />`,
    a11y: ['Uses semantic `<hr>` or `role="separator"` with matching `aria-orientation`.'],
  },
  'status-dot': {
    render: () => (
      <Stack direction="row" gap={4} wrap align="center">
        <Stack direction="row" gap={2} align="center">
          <StatusDot tone="live" pulse label="Live" />
          <Text size="sm">Live</Text>
        </Stack>
        <Stack direction="row" gap={2} align="center">
          <StatusDot tone="success" />
          <Text size="sm">Connected</Text>
        </Stack>
        <Stack direction="row" gap={2} align="center">
          <StatusDot tone="warning" size="md" />
          <Text size="sm">Pending</Text>
        </Stack>
        <Stack direction="row" gap={2} align="center">
          <StatusDot tone="danger" size="md" />
          <Text size="sm">Error</Text>
        </Stack>
        <Stack direction="row" gap={2} align="center">
          <StatusDot tone="neutral" />
          <Text size="sm">Idle</Text>
        </Stack>
      </Stack>
    ),
    code: `<StatusDot tone="live" pulse label="Live clock" />`,
    a11y: [
      'Decorative by default (`aria-hidden="true"`); supply `label` when conveying standalone status.',
      'Pulse animation is disabled automatically under `prefers-reduced-motion: reduce`.',
    ],
  },
  spinner: {
    render: () => (
      <Stack direction="row" gap={4} align="center">
        <Spinner size="sm" label="Loading small" />
        <Spinner size="md" label="Loading content" />
        <Spinner size="lg" label="Loading workspace" />
      </Stack>
    ),
    code: `<Spinner size="md" label="Loading content" />`,
    a11y: [
      'Exposes `role="status"` when standalone, or `aria-hidden` when nested inside a loading `Button`.',
      'Respects `prefers-reduced-motion: reduce`.',
    ],
  },
  skeleton: {
    render: () => (
      <Stack gap={3} style={{ maxWidth: 340 }}>
        <Stack direction="row" gap={3} align="center">
          <Skeleton shape="circle" width={40} height={40} />
          <Stack gap={2} style={{ flex: 1 }}>
            <Skeleton width="60%" height={12} />
            <Skeleton width="40%" height={10} />
          </Stack>
        </Stack>
        <Skeleton shape="text" lines={3} />
        <Skeleton shape="rect" height={56} />
      </Stack>
    ),
    code: `<Skeleton shape="circle" width={40} height={40} />
<Skeleton shape="text" lines={3} />`,
    a11y: ['Marked `aria-hidden="true"` so decorative loading shimmers never clutter assistive tech.'],
  },
};

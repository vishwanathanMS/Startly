import { useRef, useState } from 'react';
import {
  Button,
  CommandPalette,
  ContextMenu,
  DropdownMenu,
  Icon,
  Modal,
  Popover,
  Select,
  SlideOver,
  Stack,
  Text,
  Tooltip,
  Tour,
  useToast,
  useTour,
} from '@/components';
import type { ComponentPreviewEntry } from './types';

function ModalPreview() {
  const [open, setOpen] = useState(false);
  return (
    <Modal.Root open={open} onOpenChange={setOpen}>
      <Modal.Trigger asChild>
        <Button variant="primary">Open modal</Button>
      </Modal.Trigger>
      <Modal.Portal>
        <Modal.Backdrop />
        <Modal.Content size="sm">
          <Modal.Header>
            <div>
              <Modal.Title>Edit shortcut</Modal.Title>
              <Modal.Description>Focus is trapped until closed.</Modal.Description>
            </div>
            <Modal.Close iconOnly size="sm" variant="ghost" aria-label="Close">
              <Icon name="x" size={14} />
            </Modal.Close>
          </Modal.Header>
          <Modal.Body>
            <Text size="sm" tone="muted">
              Press Escape or click Cancel to dismiss and restore focus to the trigger.
            </Text>
          </Modal.Body>
          <Modal.Footer>
            <Modal.Close variant="secondary">Cancel</Modal.Close>
            <Modal.Close variant="primary">Done</Modal.Close>
          </Modal.Footer>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  );
}

function SlideOverPreview() {
  const [open, setOpen] = useState(false);
  return (
    <SlideOver.Root open={open} onOpenChange={setOpen}>
      <SlideOver.Trigger asChild>
        <Button variant="secondary">Open drawer</Button>
      </SlideOver.Trigger>
      <SlideOver.Portal>
        <SlideOver.Backdrop />
        <SlideOver.Content side="right" size="sm">
          <SlideOver.Header>
            <div>
              <SlideOver.Title>Preferences</SlideOver.Title>
              <SlideOver.Description>Side sheet overlay.</SlideOver.Description>
            </div>
            <SlideOver.Close iconOnly size="sm" variant="ghost" aria-label="Close drawer">
              <Icon name="x" size={14} />
            </SlideOver.Close>
          </SlideOver.Header>
          <SlideOver.Body>
            <Text size="sm" tone="muted">
              Powers both Startly Settings and mobile Showcase navigation.
            </Text>
          </SlideOver.Body>
        </SlideOver.Content>
      </SlideOver.Portal>
    </SlideOver.Root>
  );
}

function ToastPreview() {
  const toast = useToast();
  return (
    <Stack direction="row" gap={2} wrap>
      <Button
        variant="secondary"
        onClick={() =>
          toast.show({ title: 'Changes saved', description: 'Stored locally.', tone: 'success' })
        }
      >
        Show success toast
      </Button>
      <Button
        variant="ghost"
        onClick={() =>
          toast.show({
            title: 'Removed shortcut',
            action: { label: 'Undo', onClick: () => undefined },
          })
        }
      >
        Show Undo toast
      </Button>
    </Stack>
  );
}

function PopoverPreview() {
  const [city, setCity] = useState('Asia/Tokyo');
  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <Button variant="secondary">Open popover</Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner placement="bottom-start">
          <Popover.Content>
            <Popover.Title>Add city</Popover.Title>
            <Stack gap={3}>
              <Text size="xs" tone="muted">
                Nested Select inside Popover stays open when selecting an option.
              </Text>
              <Select.Root value={city} onChange={setCity} searchable>
                <Select.Trigger aria-label="Demo city">
                  <Select.Value />
                </Select.Trigger>
                <Select.Portal>
                  <Select.Positioner>
                    <Select.Content>
                      <Select.Search placeholder="Search…" />
                      <Select.Item value="America/New_York">New York</Select.Item>
                      <Select.Item value="Europe/London">London</Select.Item>
                      <Select.Item value="Asia/Tokyo">Tokyo</Select.Item>
                      <Select.Empty>No matches</Select.Empty>
                    </Select.Content>
                  </Select.Positioner>
                </Select.Portal>
              </Select.Root>
            </Stack>
            <Popover.Arrow />
          </Popover.Content>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

function CommandPalettePreview() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Open command palette
      </Button>
      <CommandPalette.Root open={open} onOpenChange={setOpen}>
        <CommandPalette.Backdrop />
        <CommandPalette.Content>
          <CommandPalette.Input placeholder="Search commands…" />
          <CommandPalette.List>
            <CommandPalette.Group heading="Actions">
              <CommandPalette.Item
                value="toggle-theme"
                icon={<Icon name="sun" size={14} />}
                shortcut={['D']}
                onSelect={() => undefined}
              >
                Toggle theme
              </CommandPalette.Item>
              <CommandPalette.Item
                value="settings"
                icon={<Icon name="settings" size={14} />}
                shortcut={['Ctrl', ',']}
                onSelect={() => undefined}
              >
                Open settings
              </CommandPalette.Item>
            </CommandPalette.Group>
            <CommandPalette.Empty>No commands found.</CommandPalette.Empty>
          </CommandPalette.List>
        </CommandPalette.Content>
      </CommandPalette.Root>
    </>
  );
}

function TourPreview() {
  const targetRef = useRef<HTMLButtonElement>(null);
  const tour = useTour({
    steps: [
      {
        id: 'intro',
        type: 'tooltip',
        target: () => targetRef.current,
        title: 'Spotlight tooltip',
        description: 'Anchored dynamically via usePosition with keyboard support.',
        placement: 'bottom',
        actions: [
          { label: 'Close', action: 'skip', variant: 'ghost' },
          { label: 'Next', action: 'next', variant: 'primary' },
        ],
      },
      {
        id: 'done',
        type: 'dialog',
        title: 'Tour complete',
        description: 'Replay anytime or combine with wait steps and conditional predicates.',
        actions: [{ label: 'Finish', action: 'finish', variant: 'primary' }],
      },
    ],
  });

  return (
    <Stack direction="row" gap={3} align="center">
      <Button ref={targetRef} variant="primary" onClick={() => tour.start()}>
        Start mini tour
      </Button>
      <Text size="xs" tone="muted">
        Status: {tour.status}
      </Text>
      <Tour.Root tour={tour}>
        <Tour.Backdrop />
        <Tour.Spotlight />
        <Tour.Positioner>
          <Tour.Arrow>
            <Tour.ArrowTip />
          </Tour.Arrow>
          <Tour.Content>
            <Stack direction="row" justify="between" align="start" gap={2}>
              <Tour.Title />
              <Tour.CloseTrigger />
            </Stack>
            <Tour.Description />
            <Stack direction="row" justify="between" align="center" gap={2}>
              <Tour.ProgressText />
              <Tour.Actions>
                <Tour.ActionTrigger />
              </Tour.Actions>
            </Stack>
          </Tour.Content>
        </Tour.Positioner>
      </Tour.Root>
    </Stack>
  );
}

export const overlayPreviews: Record<string, ComponentPreviewEntry> = {
  tooltip: {
    render: () => (
      <Stack direction="row" gap={3} wrap align="center">
        <Tooltip.Root delay={100}>
          <Tooltip.Trigger asChild>
            <Button variant="secondary">Hover or focus me</Button>
          </Tooltip.Trigger>
          <Tooltip.Portal>
            <Tooltip.Positioner placement="top">
              <Tooltip.Content shortcut="Ctrl+K">Command palette</Tooltip.Content>
              <Tooltip.Arrow />
            </Tooltip.Positioner>
          </Tooltip.Portal>
        </Tooltip.Root>
      </Stack>
    ),
    code: `<Tooltip.Root delay={150}>
  <Tooltip.Trigger asChild><Button>Hover me</Button></Tooltip.Trigger>
  <Tooltip.Portal>
    <Tooltip.Positioner placement="top">
      <Tooltip.Content shortcut="Ctrl+K">Command palette</Tooltip.Content>
      <Tooltip.Arrow />
    </Tooltip.Positioner>
  </Tooltip.Portal>
</Tooltip.Root>`,
    a11y: [
      'Links trigger and `role="tooltip"` popup via `aria-describedby`.',
      'Dismisses immediately on Escape or blur.',
    ],
  },
  modal: {
    render: () => <ModalPreview />,
    code: `<Modal.Root open={open} onOpenChange={setOpen}>
  <Modal.Portal>
    <Modal.Backdrop />
    <Modal.Content size="sm">
      <Modal.Header><Modal.Title>Edit shortcut</Modal.Title></Modal.Header>
      <Modal.Body>...</Modal.Body>
      <Modal.Footer><Modal.Close>Cancel</Modal.Close></Modal.Footer>
    </Modal.Content>
  </Modal.Portal>
</Modal.Root>`,
    a11y: ['Traps focus while open, sets `aria-modal="true"`, and restores trigger focus on close.'],
  },
  'slide-over': {
    render: () => <SlideOverPreview />,
    code: `<SlideOver.Root open={open} onOpenChange={setOpen}>
  <SlideOver.Portal>
    <SlideOver.Backdrop />
    <SlideOver.Content side="right" size="md">...</SlideOver.Content>
  </SlideOver.Portal>
</SlideOver.Root>`,
    a11y: ['Shares dialog semantics, Escape dismissal, and focus restoration with Modal.'],
  },
  toast: {
    render: () => <ToastPreview />,
    code: `const toast = useToast();
toast.show({
  title: 'Removed shortcut',
  action: { label: 'Undo', onClick: restore },
});`,
    a11y: ['Renders inside an `aria-live="polite"` viewport; pauses auto-dismiss on hover or focus.'],
  },
  popover: {
    render: () => <PopoverPreview />,
    code: `<Popover.Root>
  <Popover.Trigger asChild><Button>Add city</Button></Popover.Trigger>
  <Popover.Portal>
    <Popover.Positioner>
      <Popover.Content>
        <Popover.Title>Add city</Popover.Title>
        ...
      </Popover.Content>
    </Popover.Positioner>
  </Popover.Portal>
</Popover.Root>`,
    a11y: ['Portal-aware outside-click handling lets nested Select/Menu portals stay open while interacting.'],
  },
  'dropdown-menu': {
    render: () => (
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <Button variant="secondary" rightIcon={<Icon name="chevron-down" size={14} />}>
            Actions
          </Button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Positioner>
            <DropdownMenu.Content>
              <DropdownMenu.Item icon={<Icon name="pencil" size={14} />} shortcut="E">
                Edit
              </DropdownMenu.Item>
              <DropdownMenu.Separator />
              <DropdownMenu.Item icon={<Icon name="trash" size={14} />} tone="danger">
                Delete
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Positioner>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    ),
    code: `<DropdownMenu.Root>
  <DropdownMenu.Trigger asChild><Button>Actions</Button></DropdownMenu.Trigger>
  <DropdownMenu.Portal>
    <DropdownMenu.Positioner>
      <DropdownMenu.Content>
        <DropdownMenu.Item onSelect={edit}>Edit</DropdownMenu.Item>
      </DropdownMenu.Content>
    </DropdownMenu.Positioner>
  </DropdownMenu.Portal>
</DropdownMenu.Root>`,
    a11y: ['Auto-focuses the first enabled `menuitem` and handles ArrowUp/ArrowDown, Home/End, and Escape.'],
  },
  'context-menu': {
    render: () => (
      <ContextMenu.Root>
        <ContextMenu.Trigger>
          <div
            tabIndex={0}
            style={{
              padding: '20px 24px',
              borderRadius: 8,
              border: '1px dashed var(--border-strong)',
              color: 'var(--text-muted)',
              fontSize: 13,
            }}
          >
            Right-click here (or press Shift+F10)
          </div>
        </ContextMenu.Trigger>
        <ContextMenu.Portal>
          <ContextMenu.Positioner>
            <ContextMenu.Content>
              <ContextMenu.Item icon={<Icon name="pencil" size={14} />}>Edit</ContextMenu.Item>
              <ContextMenu.Separator />
              <ContextMenu.Item icon={<Icon name="trash" size={14} />} tone="danger">
                Delete
              </ContextMenu.Item>
            </ContextMenu.Content>
          </ContextMenu.Positioner>
        </ContextMenu.Portal>
      </ContextMenu.Root>
    ),
    code: `<ContextMenu.Root>
  <ContextMenu.Trigger asChild><LinkTile ... /></ContextMenu.Trigger>
  <ContextMenu.Portal>
    <ContextMenu.Positioner>
      <ContextMenu.Content>
        <ContextMenu.Item onSelect={onEdit}>Edit</ContextMenu.Item>
      </ContextMenu.Content>
    </ContextMenu.Positioner>
  </ContextMenu.Portal>
</ContextMenu.Root>`,
    a11y: ['Opens at pointer coordinates on right-click and at element center via `Shift+F10`.'],
  },
  'command-palette': {
    render: () => <CommandPalettePreview />,
    code: `<CommandPalette.Root open={open} onOpenChange={setOpen}>
  <CommandPalette.Backdrop />
  <CommandPalette.Content>
    <CommandPalette.Input placeholder="Search…" />
    <CommandPalette.List>
      <CommandPalette.Group heading="Actions">
        <CommandPalette.Item value="theme" onSelect={toggleTheme}>Toggle theme</CommandPalette.Item>
      </CommandPalette.Group>
    </CommandPalette.List>
  </CommandPalette.Content>
</CommandPalette.Root>`,
    a11y: ['Combobox + listbox pattern with `aria-activedescendant` and live result count announcements.'],
  },
  tour: {
    render: () => <TourPreview />,
    code: `const tour = useTour({ steps });
<Tour.Root tour={tour}>
  <Tour.Backdrop />
  <Tour.Spotlight />
  <Tour.Positioner>
    <Tour.Content>
      <Tour.Title />
      <Tour.Description />
      <Tour.Actions><Tour.ActionTrigger /></Tour.Actions>
    </Tour.Content>
  </Tour.Positioner>
</Tour.Root>`,
    a11y: ['Supports ArrowLeft/ArrowRight, Escape dismissal, polite step announcements, and focus trapping on dialogs.'],
  },
};

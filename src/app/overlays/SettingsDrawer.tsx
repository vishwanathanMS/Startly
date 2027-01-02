import { useRef, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Banner,
  Button,
  Divider,
  FormField,
  Icon,
  Input,
  Kbd,
  Link,
  Modal,
  ReorderableList,
  SegmentedControl,
  Select,
  SlideOver,
  Stack,
  Switch,
  Table,
  Tabs,
  Text,
  useTheme,
  useToast,
} from '@/components';
import { PAGE_SECTIONS_META, WIDGET_REGISTRY } from '@/widgets/registry';
import { useSettingsStore, type WidgetId } from '@/stores/settings.store';
import { useLinksStore } from '@/stores/links.store';
import { useTasksStore } from '@/stores/tasks.store';
import { useHabitsStore, type Habit } from '@/stores/habits.store';
import { useSnippetsStore, type Snippet } from '@/stores/snippets.store';
import { useScratchpadStore } from '@/stores/scratchpad.store';
import { useFocusStore } from '@/stores/focus.store';
import type { SearchEngineId } from '@/lib/url';
import type { ThemeMode } from '@/hooks/useTheme';

export interface SettingsDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultTab?: string;
  onReplayTour: () => void;
}

const ENGINE_LABELS: Record<SearchEngineId, string> = {
  google: 'Google',
  duckduckgo: 'DuckDuckGo',
  github: 'GitHub',
  perplexity: 'Perplexity',
  bing: 'Bing',
  youtube: 'YouTube',
};

const SHORTCUTS = [
  { keys: ['Ctrl', 'K'], action: 'Open command palette' },
  { keys: ['/'], action: 'Focus search input' },
  { keys: ['Ctrl', ','], action: 'Open settings drawer' },
  { keys: ['D'], action: 'Toggle light / dark theme' },
  { keys: ['T'], action: 'Focus add-task input' },
  { keys: ['Esc'], action: 'Close top overlay or tour' },
];

/**
 * Right SlideOver hosting all 6 Startly Settings tabs with live updates and JSON backup.
 */
export function SettingsDrawer({
  open,
  onOpenChange,
  defaultTab = 'general',
  onReplayTour,
}: SettingsDrawerProps) {
  const settings = useSettingsStore();
  const linksStore = useLinksStore();
  const tasksStore = useTasksStore();
  const habitsStore = useHabitsStore();
  const snippetsStore = useSnippetsStore();
  const scratchpadStore = useScratchpadStore();
  const focusStore = useFocusStore();
  const { mode, setMode } = useTheme();
  const toast = useToast();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importError, setImportError] = useState('');
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [confirmResetWidgetsOpen, setConfirmResetWidgetsOpen] = useState(false);

  const orderedWidgets = [...settings.widgets]
    .sort((a, b) => a.order - b.order)
    .map((cfg) => ({
      ...cfg,
      meta: WIDGET_REGISTRY.find((m) => m.id === cfg.id),
    }))
    .filter((w) => w.meta !== undefined);

  const handleExport = () => {
    const payload = {
      app: 'startly',
      schemaVersion: 3,
      exportedAt: new Date().toISOString(),
      data: {
        settings: {
          name: settings.name,
          city: settings.city,
          themeMode: mode,
          clock: settings.clock,
          defaultEngine: settings.defaultEngine,
          openInNewTab: settings.openInNewTab,
          density: settings.density,
          focusMinutes: settings.focusMinutes,
          widgets: settings.widgets,
          sections: settings.sections,
        },
        links: linksStore.links,
        tasks: tasksStore.tasks,
        habits: habitsStore.habits,
        snippets: snippetsStore.snippets,
        scratchpad: { text: scratchpadStore.text, updatedAt: scratchpadStore.updatedAt },
      },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `startly-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.show({ title: 'Backup exported', tone: 'success' });
  };

  const handleImportFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as {
        app?: string;
        data?: {
          settings?: Record<string, unknown>;
          links?: unknown[];
          tasks?: unknown[];
          habits?: unknown[];
          snippets?: unknown[];
          scratchpad?: { text?: string };
        };
      };
      if (parsed.app !== 'startly' || !parsed.data || typeof parsed.data !== 'object') {
        throw new Error('Invalid backup file — schema check failed.');
      }
      const rawSettings = parsed.data.settings;
      if (rawSettings && typeof rawSettings === 'object') {
        const patch: Partial<typeof settings> = {};
        if (typeof rawSettings.name === 'string') patch.name = rawSettings.name;
        if (typeof rawSettings.city === 'string') patch.city = rawSettings.city;
        if (rawSettings.clock === '12h' || rawSettings.clock === '24h') {
          patch.clock = rawSettings.clock;
        }
        if (
          rawSettings.defaultEngine === 'google' ||
          rawSettings.defaultEngine === 'duckduckgo' ||
          rawSettings.defaultEngine === 'github' ||
          rawSettings.defaultEngine === 'perplexity' ||
          rawSettings.defaultEngine === 'bing' ||
          rawSettings.defaultEngine === 'youtube'
        ) {
          patch.defaultEngine = rawSettings.defaultEngine;
        }
        if (typeof rawSettings.openInNewTab === 'boolean') {
          patch.openInNewTab = rawSettings.openInNewTab;
        }
        if (rawSettings.density === 'comfortable' || rawSettings.density === 'compact') {
          patch.density = rawSettings.density;
        }
        if (
          rawSettings.focusMinutes === 15 ||
          rawSettings.focusMinutes === 25 ||
          rawSettings.focusMinutes === 50
        ) {
          patch.focusMinutes = rawSettings.focusMinutes;
        }
        if (Array.isArray(rawSettings.widgets)) {
          const validIds = new Set<WidgetId>([
            'links',
            'tasks',
            'today',
            'scratchpad',
            'habits',
            'snippets',
          ]);
          patch.widgets = (rawSettings.widgets as typeof settings.widgets).filter((w) =>
            validIds.has(w.id),
          );
        }
        if (rawSettings.sections && typeof rawSettings.sections === 'object') {
          const sec = rawSettings.sections as Record<string, unknown>;
          patch.sections = {
            greeting:
              typeof sec.greeting === 'boolean' ? sec.greeting : settings.sections.greeting,
            search: typeof sec.search === 'boolean' ? sec.search : settings.sections.search,
            clockPill:
              typeof sec.clockPill === 'boolean' ? sec.clockPill : settings.sections.clockPill,
          };
        }
        if (
          rawSettings.themeMode === 'light' ||
          rawSettings.themeMode === 'dark' ||
          rawSettings.themeMode === 'system'
        ) {
          patch.themeMode = rawSettings.themeMode;
          setMode(rawSettings.themeMode);
        }
        settings.update(patch);
      }
      if (Array.isArray(parsed.data.links)) {
        linksStore.replaceAll(parsed.data.links as typeof linksStore.links);
      }
      if (Array.isArray(parsed.data.tasks)) {
        tasksStore.replaceAll(parsed.data.tasks as typeof tasksStore.tasks);
      }
      if (Array.isArray(parsed.data.habits)) {
        const validHabits = parsed.data.habits.filter(
          (item): item is Habit =>
            Boolean(item) &&
            typeof item === 'object' &&
            typeof (item as Habit).id === 'string' &&
            typeof (item as Habit).title === 'string',
        );
        habitsStore.replaceAll(validHabits);
      }
      if (Array.isArray(parsed.data.snippets)) {
        const validSnippets = parsed.data.snippets.filter(
          (item): item is Snippet =>
            Boolean(item) &&
            typeof item === 'object' &&
            typeof (item as Snippet).id === 'string' &&
            typeof (item as Snippet).title === 'string' &&
            typeof (item as Snippet).content === 'string',
        );
        snippetsStore.replaceAll(validSnippets);
      }
      if (typeof parsed.data.scratchpad?.text === 'string') {
        scratchpadStore.setText(parsed.data.scratchpad.text);
      }
      setImportError('');
      toast.show({ title: 'Backup imported', tone: 'success' });
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Unable to parse backup JSON.');
    } finally {
      event.target.value = '';
    }
  };

  const handleConfirmResetAll = () => {
    settings.resetAll();
    linksStore.seedDefaults();
    tasksStore.seedDefaults();
    habitsStore.seedDefaults();
    snippetsStore.seedDefaults();
    scratchpadStore.reset();
    focusStore.resetAll();
    setConfirmResetOpen(false);
    toast.show({ title: 'All data reset to defaults' });
  };

  return (
    <>
      <SlideOver.Root open={open} onOpenChange={onOpenChange}>
        <SlideOver.Portal>
          <SlideOver.Backdrop />
          <SlideOver.Content side="right" size="md">
            <SlideOver.Header>
              <div>
                <SlideOver.Title>Settings</SlideOver.Title>
                <SlideOver.Description>Customize widgets, theme, and data.</SlideOver.Description>
              </div>
              <SlideOver.Close iconOnly variant="ghost" size="sm" aria-label="Close settings">
                <Icon name="x" size={14} />
              </SlideOver.Close>
            </SlideOver.Header>
            <SlideOver.Body>
              <Tabs.Root defaultValue={defaultTab}>
                <Tabs.List aria-label="Settings tabs">
                  <Tabs.Trigger value="general">General</Tabs.Trigger>
                  <Tabs.Trigger value="appearance">Appearance</Tabs.Trigger>
                  <Tabs.Trigger value="widgets">Widgets</Tabs.Trigger>
                  <Tabs.Trigger value="data">Data</Tabs.Trigger>
                  <Tabs.Trigger value="shortcuts">Shortcuts</Tabs.Trigger>
                  <Tabs.Trigger value="about">About</Tabs.Trigger>
                </Tabs.List>

                <Tabs.Panel value="general">
                  <Stack gap={4}>
                    <FormField.Root>
                      <FormField.Label optional>Name</FormField.Label>
                      <Input
                        value={settings.name}
                        onChange={(e) => settings.update({ name: e.target.value })}
                        placeholder="Elena"
                      />
                    </FormField.Root>
                    <FormField.Root>
                      <FormField.Label optional>City</FormField.Label>
                      <Input
                        value={settings.city}
                        onChange={(e) => settings.update({ city: e.target.value })}
                        placeholder="San Francisco"
                      />
                    </FormField.Root>
                    <Stack gap={2}>
                      <Text size="sm" weight="medium">
                        Clock format
                      </Text>
                      <SegmentedControl.Root
                        size="sm"
                        aria-label="Clock format"
                        value={settings.clock}
                        onChange={(val) => settings.update({ clock: val as '12h' | '24h' })}
                      >
                        <SegmentedControl.Item value="12h">12h</SegmentedControl.Item>
                        <SegmentedControl.Item value="24h">24h</SegmentedControl.Item>
                      </SegmentedControl.Root>
                    </Stack>
                    <FormField.Root>
                      <FormField.Label>Default search engine</FormField.Label>
                      <Select.Root
                        value={settings.defaultEngine}
                        onChange={(val) => settings.update({ defaultEngine: val as SearchEngineId })}
                      >
                        <Select.Trigger>
                          <Select.Value>{ENGINE_LABELS[settings.defaultEngine]}</Select.Value>
                        </Select.Trigger>
                        <Select.Portal>
                          <Select.Positioner>
                            <Select.Content>
                              <Select.Item value="google">Google</Select.Item>
                              <Select.Item value="duckduckgo">DuckDuckGo</Select.Item>
                              <Select.Item value="github">GitHub</Select.Item>
                              <Select.Item value="perplexity">Perplexity</Select.Item>
                              <Select.Item value="bing">Bing</Select.Item>
                              <Select.Item value="youtube">YouTube</Select.Item>
                            </Select.Content>
                          </Select.Positioner>
                        </Select.Portal>
                      </Select.Root>
                    </FormField.Root>
                    <Switch
                      checked={settings.openInNewTab}
                      onCheckedChange={(v) => settings.update({ openInNewTab: v })}
                      label="Open links in new tab"
                      description="Applies to search results and Quick links."
                    />
                  </Stack>
                </Tabs.Panel>

                <Tabs.Panel value="appearance">
                  <Stack gap={4}>
                    <Stack gap={2}>
                      <Text size="sm" weight="medium">
                        Theme mode
                      </Text>
                      <SegmentedControl.Root
                        aria-label="Theme mode"
                        value={mode}
                        onChange={(val) => {
                          const next = val as ThemeMode;
                          setMode(next);
                          settings.update({ themeMode: next });
                        }}
                      >
                        <SegmentedControl.Item value="light">Light</SegmentedControl.Item>
                        <SegmentedControl.Item value="dark">Dark</SegmentedControl.Item>
                        <SegmentedControl.Item value="system">System</SegmentedControl.Item>
                      </SegmentedControl.Root>
                    </Stack>
                    <Stack gap={2}>
                      <Text size="sm" weight="medium">
                        Density
                      </Text>
                      <SegmentedControl.Root
                        aria-label="Density"
                        value={settings.density}
                        onChange={(val) =>
                          settings.update({ density: val as 'comfortable' | 'compact' })
                        }
                      >
                        <SegmentedControl.Item value="comfortable">
                          Comfortable
                        </SegmentedControl.Item>
                        <SegmentedControl.Item value="compact">Compact</SegmentedControl.Item>
                      </SegmentedControl.Root>
                    </Stack>
                  </Stack>
                </Tabs.Panel>

                <Tabs.Panel value="widgets">
                  <Stack gap={4}>
                    <ReorderableList.Root
                      order={orderedWidgets.map((w) => w.id)}
                      onReorder={(nextIds) => settings.setWidgetOrder(nextIds as WidgetId[])}
                      aria-label="Home widgets"
                    >
                      {orderedWidgets.map((item) => (
                        <ReorderableList.Item
                          key={item.id}
                          value={item.id}
                          label={item.meta!.title}
                        >
                          <Switch
                            checked={item.visible}
                            onCheckedChange={(v) => settings.setWidgetVisible(item.id, v)}
                            label={item.meta!.title}
                            description={item.meta!.description}
                          />
                          <ReorderableList.Actions />
                        </ReorderableList.Item>
                      ))}
                    </ReorderableList.Root>

                    <Divider label="Page sections" />
                    <Stack gap={3}>
                      {PAGE_SECTIONS_META.map((sec) => (
                        <Switch
                          key={sec.id}
                          checked={settings.sections[sec.id]}
                          onCheckedChange={(v) => settings.setSectionVisible(sec.id, v)}
                          label={sec.title}
                          description={sec.description}
                        />
                      ))}
                    </Stack>

                    <Divider />
                    <Button
                      variant="secondary"
                      onClick={() => setConfirmResetWidgetsOpen(true)}
                    >
                      Reset widgets to defaults
                    </Button>
                  </Stack>
                </Tabs.Panel>

                <Tabs.Panel value="data">
                  <Stack gap={4}>
                    <Text size="sm" tone="muted">
                      All data stays locally on this device. Export a JSON backup anytime.
                    </Text>
                    <Stack direction="row" gap={2}>
                      <Button
                        variant="secondary"
                        leftIcon={<Icon name="download" size={14} />}
                        onClick={handleExport}
                      >
                        Export JSON
                      </Button>
                      <Button
                        variant="secondary"
                        leftIcon={<Icon name="upload" size={14} />}
                        onClick={() => fileInputRef.current?.click()}
                      >
                        Import JSON
                      </Button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="application/json"
                        hidden
                        onChange={(e) => void handleImportFile(e)}
                      />
                    </Stack>
                    {importError ? (
                      <Banner.Root tone="danger">
                        <Banner.Icon />
                        <Banner.Content>
                          <Banner.Title>Import failed</Banner.Title>
                          <Banner.Description>{importError}</Banner.Description>
                        </Banner.Content>
                        <Banner.Close onClick={() => setImportError('')} />
                      </Banner.Root>
                    ) : null}
                    <Divider />
                    <Button variant="danger" onClick={() => setConfirmResetOpen(true)}>
                      Reset all data
                    </Button>
                  </Stack>
                </Tabs.Panel>

                <Tabs.Panel value="shortcuts">
                  <Table.Root compact>
                    <Table.Header>
                      <Table.Row>
                        <Table.Head>Shortcut</Table.Head>
                        <Table.Head>Action</Table.Head>
                      </Table.Row>
                    </Table.Header>
                    <Table.Body>
                      {SHORTCUTS.map((s) => (
                        <Table.Row key={s.action}>
                          <Table.Cell>
                            <Kbd keys={s.keys} />
                          </Table.Cell>
                          <Table.Cell>{s.action}</Table.Cell>
                        </Table.Row>
                      ))}
                    </Table.Body>
                  </Table.Root>
                </Tabs.Panel>

                <Tabs.Panel value="about">
                  <Stack gap={4}>
                    <Text size="sm">
                      <strong>Startly v2.0</strong> — Calm, editorial utility start page built
                      with a self-built React 19 component library. All rights reserved.
                    </Text>
                    <Stack direction="row" gap={2}>
                      <Button
                        variant="primary"
                        onClick={() => {
                          onOpenChange(false);
                          onReplayTour();
                        }}
                      >
                        Replay tour
                      </Button>
                      <Button asChild variant="secondary">
                        <RouterLink to="/components" onClick={() => onOpenChange(false)}>
                          View Components
                        </RouterLink>
                      </Button>
                    </Stack>
                    <Link
                      href="https://github.com/vishwanathanMS/Startly"
                      external
                      variant="muted"
                    >
                      Source repository
                    </Link>
                  </Stack>
                </Tabs.Panel>
              </Tabs.Root>
            </SlideOver.Body>
          </SlideOver.Content>
        </SlideOver.Portal>
      </SlideOver.Root>

      <Modal.Root open={confirmResetWidgetsOpen} onOpenChange={setConfirmResetWidgetsOpen}>
        <Modal.Portal>
          <Modal.Backdrop />
          <Modal.Content size="sm">
            <Modal.Header>
              <div>
                <Modal.Title>Reset widgets to defaults?</Modal.Title>
                <Modal.Description>
                  Restores default visibility and order for all widgets and page sections. Your saved
                  data is kept.
                </Modal.Description>
              </div>
            </Modal.Header>
            <Modal.Footer>
              <Modal.Close variant="secondary">Cancel</Modal.Close>
              <Button
                variant="primary"
                onClick={() => {
                  settings.resetWidgets();
                  setConfirmResetWidgetsOpen(false);
                  toast.show({ title: 'Widgets reset to defaults' });
                }}
              >
                Reset widgets
              </Button>
            </Modal.Footer>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>

      <Modal.Root open={confirmResetOpen} onOpenChange={setConfirmResetOpen}>
        <Modal.Portal>
          <Modal.Backdrop />
          <Modal.Content size="sm">
            <Modal.Header>
              <div>
                <Modal.Title>Reset all data?</Modal.Title>
                <Modal.Description>
                  This clears all custom shortcuts, tasks, notes, and focus history.
                </Modal.Description>
              </div>
            </Modal.Header>
            <Modal.Footer>
              <Modal.Close variant="secondary">Cancel</Modal.Close>
              <Button variant="danger" onClick={handleConfirmResetAll}>
                Reset data
              </Button>
            </Modal.Footer>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    </>
  );
}

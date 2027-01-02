import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Banner,
  Button,
  EmptyState,
  ErrorBoundary,
  Icon,
  WidgetGrid,
  useTheme,
  useToast,
  type WidgetGridItem,
} from '@/components';
import { useHotkeys } from '@/hooks/useHotkeys';
import { useTaskReminders } from '@/hooks/useTaskReminders';
import { localStorageAdapter } from '@/lib/storage';
import { WIDGET_REGISTRY } from '@/widgets/registry';
import { DailyHabitsWidget } from '@/widgets/DailyHabitsWidget';
import { QuickLinksWidget } from '@/widgets/QuickLinksWidget';
import { QuickTasksWidget } from '@/widgets/QuickTasksWidget';
import { ScratchpadWidget } from '@/widgets/ScratchpadWidget';
import { SnippetsVaultWidget } from '@/widgets/SnippetsVaultWidget';
import { TodaySummaryWidget } from '@/widgets/TodaySummaryWidget';
import { useSettingsStore, type WidgetId } from '@/stores/settings.store';
import { useHabitsStore } from '@/stores/habits.store';
import { useLinksStore, type QuickLink } from '@/stores/links.store';
import { useSnippetsStore } from '@/stores/snippets.store';
import { useTasksStore } from '@/stores/tasks.store';
import { AppHeader } from '../components/AppHeader';
import { GreetingSection } from '../components/GreetingSection';
import { SearchSection } from '../components/SearchSection';
import { LinkModal } from '../overlays/LinkModal';
import { SettingsDrawer } from '../overlays/SettingsDrawer';
import { AppCommandPalette } from '../overlays/AppCommandPalette';
import { FirstRunWizard } from '../overlays/FirstRunWizard';
import { HomeTour } from '../overlays/HomeTour';
import { useHomeTourController } from '../overlays/useHomeTourController';
import styles from './HomePage.module.scss';

/**
 * Main Startly v2 start page coordinating optional widgets, overlays, hotkeys, and Tour.
 */
export function HomePage() {
  const settings = useSettingsStore();
  const linkCount = useLinksStore((s) => s.links.length);
  const taskCount = useTasksStore((s) => s.tasks.length);
  const habitCount = useHabitsStore((s) => s.habits.length);
  const snippetCount = useSnippetsStore((s) => s.snippets.length);
  const { toggleTheme } = useTheme();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const searchInputRef = useRef<HTMLInputElement>(null);
  const taskInputRef = useRef<HTMLInputElement>(null);
  const settingsBtnRef = useRef<HTMLButtonElement>(null);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState('general');
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [editingLink, setEditingLink] = useState<QuickLink | null>(null);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [storageBannerDismissed, setStorageBannerDismissed] = useState(false);

  const tour = useHomeTourController();
  useTaskReminders();

  // Handle "Used in Startly" highlight deep-link without cancelling the clear timer
  useEffect(() => {
    const target = searchParams.get('highlight');
    if (!target) return;

    const widgetId = target.replace(/^widget-/, '') as WidgetId;
    const isCardWidget = settings.widgets.some((w) => w.id === widgetId);
    const isVisible = isCardWidget
      ? (settings.widgets.find((w) => w.id === widgetId)?.visible ?? false)
      : true;

    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('highlight');
    setSearchParams(nextParams, { replace: true });

    if (!isVisible) {
      toast.show({
        title: 'That widget is currently hidden',
        action: {
          label: 'Turn on',
          onClick: () => {
            setSettingsTab('widgets');
            setSettingsOpen(true);
          },
        },
      });
      return;
    }

    window.requestAnimationFrame(() => {
      setHighlightedId(widgetId);
      const el = document.getElementById(target);
      el?.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
    });
  }, [searchParams, setSearchParams, settings.widgets, toast]);

  useEffect(() => {
    if (!highlightedId) return;
    const clearTimer = window.setTimeout(() => setHighlightedId(null), 1500);
    return () => window.clearTimeout(clearTimer);
  }, [highlightedId]);

  const openSettings = (tab = 'general') => {
    setSettingsTab(tab);
    setSettingsOpen(true);
  };

  const openAddLink = () => {
    setEditingLink(null);
    setLinkModalOpen(true);
  };

  const openEditLink = (link: QuickLink) => {
    setEditingLink(link);
    setLinkModalOpen(true);
  };

  const tasksVisible = settings.widgets.find((w) => w.id === 'tasks')?.visible ?? false;

  useHotkeys([
    {
      combo: 'mod+k',
      handler: () => setPaletteOpen((prev) => !prev),
      allowInInput: true,
    },
    {
      combo: 'mod+,',
      handler: () => openSettings('general'),
      allowInInput: true,
    },
    {
      combo: 'd',
      handler: toggleTheme,
    },
    {
      combo: '/',
      handler: () => {
        if (settings.sections.search) {
          searchInputRef.current?.focus();
        }
      },
    },
    {
      combo: 't',
      handler: () => {
        if (tasksVisible) {
          taskInputRef.current?.focus();
        }
      },
    },
  ]);

  const visibleGridItems = useMemo<WidgetGridItem[]>(() => {
    return [...settings.widgets]
      .filter((w) => w.visible)
      .sort((a, b) => a.order - b.order)
      .map((cfg) => {
        const meta = WIDGET_REGISTRY.find((m) => m.id === cfg.id);
        const isHighlighted = highlightedId === cfg.id;

        let node: React.ReactNode = null;
        let weight = meta?.weight ?? 1;
        if (cfg.id === 'links') {
          const rows = Math.max(1, Math.ceil((linkCount + 1) / 3));
          weight = 0.76 + rows * 0.58;
          node = (
            <QuickLinksWidget
              onAddLink={openAddLink}
              onEditLink={openEditLink}
              highlighted={isHighlighted}
            />
          );
        } else if (cfg.id === 'tasks') {
          weight = 1.55 + taskCount * 0.45;
          node = <QuickTasksWidget inputRef={taskInputRef} highlighted={isHighlighted} />;
        } else if (cfg.id === 'today') {
          weight = 3.3;
          node = <TodaySummaryWidget highlighted={isHighlighted} />;
        } else if (cfg.id === 'scratchpad') {
          weight = 2.15;
          node = <ScratchpadWidget highlighted={isHighlighted} />;
        } else if (cfg.id === 'habits') {
          weight = 1.35 + habitCount * 0.42;
          node = <DailyHabitsWidget highlighted={isHighlighted} />;
        } else if (cfg.id === 'snippets') {
          weight = 1.35 + Math.min(snippetCount, 6) * 0.55;
          node = <SnippetsVaultWidget highlighted={isHighlighted} />;
        }

        return {
          id: cfg.id,
          weight,
          node: <ErrorBoundary resetKeys={[cfg.id]}>{node}</ErrorBoundary>,
        };
      });
  }, [habitCount, highlightedId, linkCount, settings.widgets, snippetCount, taskCount]);

  const hasAnySection = settings.sections.greeting || settings.sections.search;
  const storageDegraded = localStorageAdapter.isDegraded() && !storageBannerDismissed;

  return (
    <div className={styles.page}>
      <AppHeader
        onOpenSettings={() => openSettings('general')}
        settingsBtnRef={settingsBtnRef}
      />
      <main className={styles.main}>
        {storageDegraded ? (
          <Banner.Root tone="warning">
            <Banner.Icon />
            <Banner.Content>
              <Banner.Title>Storage unavailable</Banner.Title>
              <Banner.Description>
                Changes are kept in memory for this session.
              </Banner.Description>
            </Banner.Content>
            <Banner.Close onClick={() => setStorageBannerDismissed(true)} />
          </Banner.Root>
        ) : null}

        {hasAnySection ? (
          <div className={styles.hero}>
            {settings.sections.greeting ? <GreetingSection /> : null}
            {settings.sections.search ? <SearchSection inputRef={searchInputRef} /> : null}
          </div>
        ) : null}

        <WidgetGrid
          items={visibleGridItems}
          emptyState={
            hasAnySection ? (
              <EmptyState
                icon={<Icon name="layout-grid" size={24} />}
                title="No widgets turned on"
                description="Turn widgets back on anytime in Settings."
                action={
                  <Button variant="primary" onClick={() => openSettings('widgets')}>
                    Choose widgets
                  </Button>
                }
              />
            ) : null
          }
        />
      </main>

      {linkModalOpen ? (
        <LinkModal
          key={editingLink?.id ?? 'new'}
          open={linkModalOpen}
          onOpenChange={setLinkModalOpen}
          editingLink={editingLink}
        />
      ) : null}

      <SettingsDrawer
        key={settingsOpen ? `settings-${settingsTab}` : 'settings-closed'}
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        defaultTab={settingsTab}
        onReplayTour={() => tour.start()}
      />

      <AppCommandPalette
        key={paletteOpen ? 'palette-open' : 'palette-closed'}
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        onOpenSettings={openSettings}
        onStartTour={() => tour.start()}
      />

      <FirstRunWizard
        open={!settings.onboardingComplete}
        onComplete={(shouldStartTour) => {
          if (shouldStartTour) {
            window.setTimeout(() => tour.start(), 120);
          }
        }}
      />

      <HomeTour tour={tour} />
    </div>
  );
}

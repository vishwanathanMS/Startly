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
import { localStorageAdapter } from '@/lib/storage';
import { WIDGET_REGISTRY } from '@/widgets/registry';
import { QuickLinksWidget } from '@/widgets/QuickLinksWidget';
import { QuickTasksWidget } from '@/widgets/QuickTasksWidget';
import { WorldClockWidget } from '@/widgets/WorldClockWidget';
import { ScratchpadWidget } from '@/widgets/ScratchpadWidget';
import { TodaySummaryWidget } from '@/widgets/TodaySummaryWidget';
import { useSettingsStore, type WidgetId } from '@/stores/settings.store';
import type { QuickLink } from '@/stores/links.store';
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
        if (cfg.id === 'links') {
          node = (
            <QuickLinksWidget
              onAddLink={openAddLink}
              onEditLink={openEditLink}
              highlighted={isHighlighted}
            />
          );
        } else if (cfg.id === 'tasks') {
          node = <QuickTasksWidget inputRef={taskInputRef} highlighted={isHighlighted} />;
        } else if (cfg.id === 'worldClock') {
          node = <WorldClockWidget highlighted={isHighlighted} />;
        } else if (cfg.id === 'today') {
          node = <TodaySummaryWidget highlighted={isHighlighted} />;
        } else if (cfg.id === 'scratchpad') {
          node = <ScratchpadWidget highlighted={isHighlighted} />;
        }

        return {
          id: cfg.id,
          weight: meta?.weight ?? 1,
          node: <ErrorBoundary resetKeys={[cfg.id]}>{node}</ErrorBoundary>,
        };
      });
  }, [highlightedId, settings.widgets]);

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

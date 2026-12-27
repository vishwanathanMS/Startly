import { useMemo, useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import {
  Badge,
  Button,
  Card,
  CodeBlock,
  Divider,
  Grid,
  Heading,
  Icon,
  Meta,
  SearchInput,
  SegmentedControl,
  SlideOver,
  Stack,
  Text,
  ThemeProvider,
  ThemeToggle,
} from '@/components';
import { fuzzyMatch } from '@/lib/fuzzy';
import { localStorageAdapter } from '@/lib/storage';
import { tokens } from '@/styles/generated/tokens';
import { componentDocs, type ComponentDocMeta } from './registry';
import { COMPONENT_PREVIEWS } from './previews';
import styles from './ShowcaseLayout.module.scss';

const CATEGORY_ORDER: ComponentDocMeta['category'][] = [
  'foundations',
  'primitives',
  'forms',
  'surfaces',
  'overlays',
  'data',
  'widgets',
  'hooks',
];

const CATEGORY_LABELS: Record<ComponentDocMeta['category'], string> = {
  foundations: 'Foundations',
  primitives: 'Primitives',
  forms: 'Forms',
  surfaces: 'Surfaces & Layout',
  overlays: 'Overlays & Feedback',
  data: 'Data Display',
  widgets: 'Widgets',
  hooks: 'Hooks',
};

const USED_IN_LINKS: Record<string, { label: string; target: string }> = {
  button: { label: 'Quick tasks', target: '/?highlight=widget-tasks' },
  'link-tile': { label: 'Quick links', target: '/?highlight=widget-links' },
  'task-row': { label: 'Quick tasks', target: '/?highlight=widget-tasks' },
  'date-time-picker': { label: 'Quick tasks', target: '/?highlight=widget-tasks' },
  textarea: { label: 'Scratchpad', target: '/?highlight=widget-scratchpad' },
  'progress-ring': { label: 'Today summary', target: '/?highlight=widget-today' },
  'segmented-control': { label: 'Search block', target: '/?highlight=section-search' },
  'search-input': { label: 'Search block', target: '/?highlight=section-search' },
};

function SidebarNav({
  activeSlug,
  query,
  onNavigate,
}: {
  activeSlug?: string;
  query: string;
  onNavigate?: () => void;
}) {
  const filtered = useMemo(() => {
    if (!query.trim()) return componentDocs;
    return componentDocs.filter(
      (doc) =>
        fuzzyMatch(query, doc.title) !== null || fuzzyMatch(query, doc.category) !== null,
    );
  }, [query]);

  return (
    <Stack gap={4}>
      <RouterLink
        to="/components"
        className={styles.navLink}
        data-active={!activeSlug ? '' : undefined}
        onClick={onNavigate}
      >
        Overview
      </RouterLink>
      {CATEGORY_ORDER.map((category) => {
        const docs = filtered.filter((d) => d.category === category);
        if (docs.length === 0) return null;
        return (
          <div key={category} className={styles.categoryGroup}>
            <span className={styles.categoryLabel}>{CATEGORY_LABELS[category]}</span>
            {docs.map((doc) => (
              <RouterLink
                key={doc.slug}
                to={`/components/${doc.slug}`}
                className={styles.navLink}
                data-active={activeSlug === doc.slug ? '' : undefined}
                onClick={onNavigate}
              >
                {doc.title}
              </RouterLink>
            ))}
          </div>
        );
      })}
    </Stack>
  );
}

/**
 * Full 3-column lazy-loaded Components Showcase with scoped Light/Dark PreviewFrame and mobile SlideOver.
 */
export default function ShowcaseLayout() {
  const params = useParams();
  const navigate = useNavigate();
  const activeSlug = params['*']?.replace(/^\/+|\/+$/g, '') || undefined;

  const [query, setQuery] = useState('');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(
    () => localStorageAdapter.get('startly:v2:showcase-sidebar') === 'collapsed',
  );
  const [previewTheme, setPreviewTheme] = useState<'light' | 'dark'>('light');
  const [previewWidth, setPreviewWidth] = useState<'100%' | '768px' | '390px'>('100%');

  const toggleSidebar = () => {
    setCollapsed((prev) => {
      const next = !prev;
      localStorageAdapter.set('startly:v2:showcase-sidebar', next ? 'collapsed' : 'expanded');
      return next;
    });
  };

  const activeIndex = activeSlug
    ? componentDocs.findIndex((d) => d.slug === activeSlug)
    : -1;
  const activeDoc = activeIndex >= 0 ? componentDocs[activeIndex] : undefined;
  const prevDoc = activeIndex > 0 ? componentDocs[activeIndex - 1] : undefined;
  const nextDoc =
    activeIndex >= 0 && activeIndex < componentDocs.length - 1
      ? componentDocs[activeIndex + 1]
      : undefined;

  const usedIn = activeDoc ? USED_IN_LINKS[activeDoc.slug] : undefined;
  const activePreview = activeDoc ? COMPONENT_PREVIEWS[activeDoc.slug] : undefined;

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <Button
            iconOnly
            size="sm"
            variant="ghost"
            className={styles.menuBtn}
            aria-label="Open components menu"
            onClick={() => setMobileNavOpen(true)}
          >
            <Icon name="menu" size={16} />
          </Button>
          <Button
            asChild
            size="sm"
            variant="ghost"
            leftIcon={<Icon name="arrow-left" size={14} />}
          >
            <RouterLink to="/">Back to Startly</RouterLink>
          </Button>
        </div>

        <div className={styles.searchWrap}>
          <SearchInput
            size="sm"
            aria-label="Find a component"
            placeholder="Find a component…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            clearable
            onClear={() => setQuery('')}
          />
        </div>

        <ThemeToggle />
      </header>

      <div className={styles.body} data-collapsed={collapsed ? '' : undefined}>
        <aside className={styles.sidebar} aria-label="Component library">
          <Stack direction="row" justify="between" align="center">
            {!collapsed ? <Meta uppercase>Library</Meta> : null}
            <Button
              iconOnly
              size="sm"
              variant="ghost"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              onClick={toggleSidebar}
            >
              <Icon name={collapsed ? 'chevron-right' : 'chevron-left'} size={14} />
            </Button>
          </Stack>
          {!collapsed ? <SidebarNav activeSlug={activeSlug} query={query} /> : null}
        </aside>

        <main className={styles.content}>
          {!activeDoc ? (
            <Stack gap={6}>
              <Stack gap={2}>
                <Meta uppercase>Startly Design System</Meta>
                <Heading as="h1" size="display">
                  Components
                </Heading>
                <Text tone="muted">
                  Hand-built React 19 primitives, forms, surfaces, overlays, and Tour powering
                  Startly — styled with 3-tier W3C tokens, CSS cascade layers, and SCSS modules.
                </Text>
              </Stack>

              <Grid columns="auto-fit" minItemWidth="180px" gap={3}>
                <Card.Root>
                  <Meta uppercase>Documented</Meta>
                  <Heading as="h2" size="xl">
                    {componentDocs.length}
                  </Heading>
                </Card.Root>
                <Card.Root>
                  <Meta uppercase>Theme axes</Meta>
                  <Heading as="h2" size="xl">
                    2
                  </Heading>
                  <Text size="xs" tone="muted">
                    light/dark · density
                  </Text>
                </Card.Root>
                <Card.Root>
                  <Meta uppercase>A11y violations</Meta>
                  <Heading as="h2" size="xl">
                    0
                  </Heading>
                  <Text size="xs" tone="muted">
                    vitest-axe verified
                  </Text>
                </Card.Root>
              </Grid>

              <Divider label="Browse by category" />

              <Grid columns="auto-fit" minItemWidth="220px" gap={3}>
                {CATEGORY_ORDER.map((category) => {
                  const docs = componentDocs.filter((d) => d.category === category);
                  if (docs.length === 0) return null;
                  return (
                    <Card.Root key={category}>
                      <Stack gap={3}>
                        <Stack direction="row" justify="between" align="center">
                          <Heading as="h3" size="sm">
                            {CATEGORY_LABELS[category]}
                          </Heading>
                          <Badge tone="neutral">{docs.length}</Badge>
                        </Stack>
                        <Stack gap={1}>
                          {docs.map((doc) => (
                            <RouterLink
                              key={doc.slug}
                              to={`/components/${doc.slug}`}
                              className={styles.navLink}
                            >
                              {doc.title}
                            </RouterLink>
                          ))}
                        </Stack>
                      </Stack>
                    </Card.Root>
                  );
                })}
              </Grid>
            </Stack>
          ) : (
            <Stack gap={6}>
              <Stack gap={2}>
                <Stack direction="row" gap={2} align="center">
                  <Meta uppercase>{CATEGORY_LABELS[activeDoc.category]}</Meta>
                  <Badge tone="success">{activeDoc.status}</Badge>
                </Stack>
                <Heading as="h1" size="display">
                  {activeDoc.title}
                </Heading>
                <Text tone="muted">{activeDoc.description}</Text>
              </Stack>

              <div className={styles.previewBox} id="preview">
                <div className={styles.previewToolbar}>
                  <SegmentedControl.Root
                    size="sm"
                    aria-label="Preview theme"
                    value={previewTheme}
                    onChange={(v) => setPreviewTheme(v as 'light' | 'dark')}
                  >
                    <SegmentedControl.Item value="light">Light</SegmentedControl.Item>
                    <SegmentedControl.Item value="dark">Dark</SegmentedControl.Item>
                  </SegmentedControl.Root>
                  <SegmentedControl.Root
                    size="sm"
                    aria-label="Preview width"
                    value={previewWidth}
                    onChange={(v) => setPreviewWidth(v as '100%' | '768px' | '390px')}
                  >
                    <SegmentedControl.Item value="100%">Desktop</SegmentedControl.Item>
                    <SegmentedControl.Item value="768px">Tablet</SegmentedControl.Item>
                    <SegmentedControl.Item value="390px">Mobile</SegmentedControl.Item>
                  </SegmentedControl.Root>
                </div>
                <ThemeProvider scoped defaultMode={previewTheme} mode={previewTheme}>
                  <div
                    className={styles.previewStage}
                    data-constrained={previewWidth !== '100%' ? '' : undefined}
                    style={{ maxWidth: previewWidth }}
                  >
                    {activePreview ? (
                      <div key={activeDoc.slug}>{activePreview.render()}</div>
                    ) : (
                      <Text size="sm" tone="muted">
                        Preview unavailable for {activeDoc.title}.
                      </Text>
                    )}
                  </div>
                </ThemeProvider>
              </div>

              {activePreview?.code ? (
                <div id="usage">
                  <Stack gap={2}>
                    <Heading as="h2" size="sm">
                      Usage
                    </Heading>
                    <CodeBlock
                      title={`${activeDoc.title}.tsx`}
                      language="tsx"
                      code={activePreview.code}
                    />
                  </Stack>
                </div>
              ) : null}

              <Card.Root id="tokens">
                <Stack gap={2}>
                  <Heading as="h2" size="sm">
                    Tokens in active scope
                  </Heading>
                  <Meta>
                    --bg-page: {tokens[previewTheme]['--bg-page']} · --bg-card:{' '}
                    {tokens[previewTheme]['--bg-card']} · --accent:{' '}
                    {tokens[previewTheme]['--accent']}
                  </Meta>
                </Stack>
              </Card.Root>

              {usedIn ? (
                <Card.Root id="used-in">
                  <Stack direction="row" justify="between" align="center" wrap gap={3}>
                    <Stack gap={1}>
                      <Heading as="h2" size="sm">
                        Used in Startly
                      </Heading>
                      <Text size="sm" tone="muted">
                        See {activeDoc.title} live inside {usedIn.label}.
                      </Text>
                    </Stack>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => navigate(usedIn.target)}
                      rightIcon={<Icon name="arrow-right" size={14} />}
                    >
                      Highlight in {usedIn.label}
                    </Button>
                  </Stack>
                </Card.Root>
              ) : null}

              {activePreview?.a11y.length ? (
                <Card.Root id="accessibility">
                  <Stack gap={2}>
                    <Heading as="h2" size="sm">
                      Accessibility
                    </Heading>
                    <ul className={styles.a11yList}>
                      {activePreview.a11y.map((note) => (
                        <li key={note}>{note}</li>
                      ))}
                    </ul>
                  </Stack>
                </Card.Root>
              ) : null}

              <Divider />
              <Stack direction="row" justify="between" align="center">
                {prevDoc ? (
                  <Button
                    asChild
                    size="sm"
                    variant="secondary"
                    leftIcon={<Icon name="arrow-left" size={14} />}
                  >
                    <RouterLink to={`/components/${prevDoc.slug}`}>{prevDoc.title}</RouterLink>
                  </Button>
                ) : (
                  <span />
                )}
                {nextDoc ? (
                  <Button
                    asChild
                    size="sm"
                    variant="secondary"
                    rightIcon={<Icon name="arrow-right" size={14} />}
                  >
                    <RouterLink to={`/components/${nextDoc.slug}`}>{nextDoc.title}</RouterLink>
                  </Button>
                ) : null}
              </Stack>
            </Stack>
          )}
        </main>

        <nav className={styles.toc} aria-label="On this page">
          <span className={styles.tocTitle}>On this page</span>
          <div className={styles.tocList}>
            {activeDoc ? (
              <>
                <button
                  type="button"
                  className={styles.tocLink}
                  onClick={() => scrollToSection('preview')}
                >
                  Preview
                </button>
                {activePreview?.code ? (
                  <button
                    type="button"
                    className={styles.tocLink}
                    onClick={() => scrollToSection('usage')}
                  >
                    Usage
                  </button>
                ) : null}
                <button
                  type="button"
                  className={styles.tocLink}
                  onClick={() => scrollToSection('tokens')}
                >
                  Tokens
                </button>
                {usedIn ? (
                  <button
                    type="button"
                    className={styles.tocLink}
                    onClick={() => scrollToSection('used-in')}
                  >
                    Used in Startly
                  </button>
                ) : null}
                {activePreview?.a11y.length ? (
                  <button
                    type="button"
                    className={styles.tocLink}
                    onClick={() => scrollToSection('accessibility')}
                  >
                    Accessibility
                  </button>
                ) : null}
              </>
            ) : (
              <span className={styles.tocMuted}>Select a component</span>
            )}
          </div>
        </nav>
      </div>

      <SlideOver.Root open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
        <SlideOver.Portal>
          <SlideOver.Backdrop />
          <SlideOver.Content side="left" size="sm">
            <SlideOver.Header>
              <SlideOver.Title>Components</SlideOver.Title>
              <SlideOver.Close iconOnly variant="ghost" size="sm" aria-label="Close navigation">
                <Icon name="x" size={14} />
              </SlideOver.Close>
            </SlideOver.Header>
            <SlideOver.Body>
              <SidebarNav
                activeSlug={activeSlug}
                query={query}
                onNavigate={() => setMobileNavOpen(false)}
              />
            </SlideOver.Body>
          </SlideOver.Content>
        </SlideOver.Portal>
      </SlideOver.Root>
    </div>
  );
}

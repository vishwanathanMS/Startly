# Startly v2 — System & Repository Architecture

| | |
|---|---|
| **Status** | Draft v1.0 — ready for structure review before Step 2 (Stitch) & Step 3 (Implementation) |
| **Related Docs** | [startly.md](./startly.md) (Product Spec) · [components-api.md](./components-api.md) (Component APIs) · [test-plan.md](./test-plan.md) (Complete Test Cases) |
| **Build Strategy** | Clean-slate rewrite (wipe old `src/` UI; keep repo configs & GitHub Pages workflow) |

---

## 1. High-Level Architecture & Dependency Rules

Strict **one-way dependency flow** prevents circular imports and keeps the component library completely independent of Startly app logic.

```mermaid
flowchart TD
  TOKENS["tokens/*.json (W3C DTCG)"] -->|Style Dictionary| GEN["src/styles/generated/*<br/>(tokens.css, _tokens.scss, tokens.ts)"]
  GEN --> LIB["src/lib/* + src/hooks/*<br/>(pure utils, storage, position, events)"]
  GEN --> COMP["src/components/*<br/>(Self-built Library · forwardRef · Composite)"]
  LIB --> COMP
  COMP --> WIDGETS["src/widgets/*<br/>(Feature Widgets + Registry)"]
  STORES["src/stores/*<br/>(Zustand + StorageAdapter)"] --> WIDGETS
  LIB --> STORES
  COMP --> SHOWCASE["src/showcase/*<br/>(Lazy-loaded /#/components)"]
  GEN --> SHOWCASE
  WIDGETS --> APP["src/app/*<br/>(Shell, Home, Settings, Palette, Tour)"]
  STORES --> APP
  COMP --> APP
  APP -->|lazy import| SHOWCASE
```

### Hard Import Rules
- `src/components/*` **cannot** import from `src/stores/*`, `src/widgets/*`, `src/app/*`, or `src/showcase/*`.
- `src/lib/*` contains **zero React imports** (pure TypeScript, fast unit tests).
- `src/widgets/*` composes library components + Zustand stores; widgets never import each other directly (cross-widget reactions go through stores or `lib/events`).
- `src/showcase/*` is loaded via `React.lazy()` on `/#/components` so it adds **0 KB** to the Home route bundle.

---

## 2. Complete Repository Structure

```text
Startly/
├── .github/
│   └── workflows/
│       └── deploy.yml              # CI (lint, typecheck, test, build, e2e, LHCI) + Pages deploy
├── requirement/                    # Specs (not bundled into dist/)
│   ├── startly.md                  # Product & technical specification
│   ├── components-api.md           # Frozen component APIs (Indicates JSDoc, examples, Stitch handoff)
│   ├── architecture.md             # This document
│   └── test-plan.md                # Complete test-case matrix for tests/
├── tokens/                         # Single source of truth (W3C DTCG JSON, 3 tiers)
│   ├── primitives.json             # Tier 1: raw OKLCH ramps, spacing, radii, fonts, motion
│   ├── semantic.base.json          # Tier 2: shared semantic aliases (motion, radius, z-layers)
│   ├── semantic.light.json         # Tier 2: light mode colors & surfaces
│   ├── semantic.dark.json          # Tier 2: dark mode colors & surfaces
│   ├── density.json                # Orthogonal axis: comfortable vs compact
│   └── components.json             # Tier 3: optional component slots (button, card, tour)
├── scripts/
│   ├── build-tokens.mjs            # Style Dictionary -> generates src/styles/generated/*
│   └── test-report.mjs             # Aggregates Vitest JSON -> public/test-report.json
├── public/
│   ├── theme-bootstrap.js          # Tiny pre-paint theme script (zero FOUC, CSP-friendly)
│   └── test-report.json            # Generated at build time (powers Showcase TestBadge)
├── tests/                          # ALL unit, component, hook, a11y, and E2E tests
│   ├── setup.ts                    # jest-dom, vitest-axe, ResizeObserver/matchMedia mocks
│   ├── utils/
│   │   └── renderWithProviders.tsx # ThemeProvider (light/dark) + Toast.Provider + MemoryRouter
│   ├── lib/                        # Pure utility unit tests (computePosition, url, fuzzy, time, storage)
│   ├── hooks/                      # Hook tests (usePosition, useTour, useFocusTimer, useHotkeys, ...)
│   ├── components/                 # Complete test suite for every library component (<name>.test.tsx)
│   └── e2e/                        # Playwright E2E + axe + edge-position tests
│       ├── first-run-tour.spec.ts
│       ├── widgets.spec.ts
│       ├── settings.spec.ts
│       ├── command-palette.spec.ts
│       ├── showcase.spec.ts
│       └── overlays-edge.spec.ts
├── src/
│   ├── main.tsx                    # Entry point: imports styles/main.scss + renders App
│   ├── styles/
│   │   ├── generated/              # AUTO-GENERATED — never hand-edit!
│   │   │   ├── tokens.css          # @layer tokens (OKLCH + color-mix)
│   │   │   ├── _tokens.scss        # $token: var(--token) aliases for SCSS Modules
│   │   │   └── tokens.ts           # Typed token metadata (Showcase Tokens page)
│   │   ├── _breakpoints.scss       # Breakpoint map + @mixin below/above()
│   │   ├── _mixins.scss            # focus-ring, reduced-motion, touch-target, sr-only
│   │   ├── _index.scss             # @forward hub (`@use '@/styles' as *;`)
│   │   ├── reset.scss              # @layer reset
│   │   ├── base.scss               # @layer base
│   │   ├── fonts.scss              # @fontsource (Newsreader, Inter, JetBrains Mono)
│   │   └── main.scss               # Declares @layer reset, tokens, base, components, utilities;
│   ├── types/
│   │   └── common.ts               # Shared Size, Placement, PositionOffset, AnchorRef, etc.
│   ├── lib/                        # Pure TypeScript (no React)
│   │   ├── storage/
│   │   │   ├── adapter.ts          # StorageAdapter interface
│   │   │   └── localStorage.ts     # LocalStorageAdapter + in-memory fallback
│   │   ├── position/
│   │   │   ├── computePosition.ts  # Pure rect math (offset { x, y }, flip, shift, arrow)
│   │   │   └── computePosition.test.ts
│   │   ├── events.ts               # Typed event emitter (tasks:added, focus:completed, etc.)
│   │   ├── fuzzy.ts                # Fuzzy matcher + highlight ranges
│   │   ├── url.ts                  # URL detection, normalization, search engine builders
│   │   ├── time.ts                 # Intl.DateTimeFormat helpers, DST-safe offsets, mm:ss
│   │   ├── cn.ts                   # Minimal className joiner
│   │   └── mergeRefs.ts            # Helper combining forwardRef + internal refs
│   ├── hooks/                      # Reusable React hooks
│   │   ├── useStorage.ts
│   │   ├── useHotkeys.ts
│   │   ├── useTheme.ts
│   │   ├── useClock.ts
│   │   ├── useClickOutside.ts
│   │   ├── useMediaQuery.ts
│   │   ├── useFocusTrap.ts
│   │   ├── useDebounce.ts
│   │   ├── usePosition.ts          # React binding over lib/position + ResizeObserver/scroll
│   │   ├── useTour.ts              # Tour state machine (step effects, wait, timeout)
│   │   ├── useToast.ts
│   │   └── useFocusTimer.ts        # Absolute endsAt countdown timer
│   ├── components/                 # Reusable component library (1 folder per component)
│   │   ├── index.ts                # Barrel export of library components
│   │   ├── theme-provider/         # FD-2 (ThemeProvider + ThemeToggle)
│   │   ├── typography/             # FD-3 (Heading, Text, Meta)
│   │   ├── icon/                   # FD-4 (Icon)
│   │   ├── button/                 # PR-1 (Button — includes iconOnly, replaces IconButton)
│   │   ├── kbd/                    # PR-3 (Kbd)
│   │   ├── badge/                  # PR-4 (Badge)
│   │   ├── link/                   # PR-5 (Link)
│   │   ├── divider/                # PR-6 (Divider)
│   │   ├── status-dot/             # PR-7 (StatusDot)
│   │   ├── spinner/                # PR-8 (Spinner)
│   │   ├── skeleton/               # PR-8 (Skeleton)
│   │   ├── form-field/             # FM-3 (Composite: Root, Label, Control, Hint, Error)
│   │   ├── input/                  # FM-1 (Input)
│   │   ├── search-input/           # FM-2 (SearchInput)
│   │   ├── checkbox/               # FM-4 (Checkbox — native input)
│   │   ├── switch/                 # FM-5 (Switch)
│   │   ├── segmented-control/      # FM-6 (Composite: Root, Item)
│   │   ├── textarea/               # FM-7 (Textarea)
│   │   ├── select/                 # FM-8 (Composite: Root, Trigger, Value, Portal, ..., Search, Item)
│   │   ├── card/                   # SF-1 (Composite: Root, Header, Body, Footer)
│   │   ├── section-header/         # SF-2 (SectionHeader)
│   │   ├── stack/                  # SF-4 (Stack)
│   │   ├── grid/                   # SF-4 (Grid)
│   │   ├── widget-grid/            # SF-3 (WidgetGrid — weighted shortest-column)
│   │   ├── tabs/                   # SF-5 (Composite: Root, List, Trigger, Panel)
│   │   ├── accordion/              # SF-6 (Composite: Root, Item, Trigger, Content)
│   │   ├── reorderable-list/       # SF-8 (Composite: Root, Item, Actions)
│   │   ├── tooltip/                # OV-1 (Composite: Root, Trigger, Portal, Positioner, Content, Arrow)
│   │   ├── modal/                  # OV-2 (Composite: Root, ..., Header, Body, Footer, Close)
│   │   ├── toast/                  # OV-3 (Composite: Provider, Viewport, Root, Title, ..., Action)
│   │   ├── slide-over/             # OV-4 (Composite: Root, ..., Content, Header, Body, Footer)
│   │   ├── dropdown-menu/          # OV-5 (Composite: Root, Trigger, ..., Group, Item, Separator)
│   │   ├── context-menu/           # OV-5 (Composite: virtual anchor at pointer)
│   │   ├── popover/                # OV-6 (Composite: Root, Trigger, ..., Content, Arrow, Close)
│   │   ├── tour/                   # OV-7 (Composite: Root, Backdrop, Spotlight, Positioner, ...)
│   │   ├── command-palette/        # OV-8 (Composite: Root, Backdrop, Content, Input, List, ...)
│   │   ├── empty-state/            # OV-9 (EmptyState)
│   │   ├── banner/                 # OV-9 (Composite: Root, Icon, Content, Title, ..., Close)
│   │   ├── error-boundary/         # OV-10 (ErrorBoundary)
│   │   ├── link-tile/              # DD-1 (LinkTile)
│   │   ├── task-row/               # DD-2 (TaskRow)
│   │   ├── clock-tile/             # DD-3 (ClockTile)
│   │   ├── code-block/             # DD-4 (CodeBlock)
│   │   ├── table/                  # DD-5 (Composite: Root, Caption, Header, Body, Row, Head, Cell)
│   │   ├── progress-bar/           # DD-6 (ProgressBar)
│   │   └── progress-ring/          # DD-6 (ProgressRing)
│   │       # Each folder contains:
│   │       #   <Name>.tsx
│   │       #   <Name>.module.scss
│   │       #   <Name>.doc.tsx
│   │       #   index.ts
│   │       #   (All tests live in top-level tests/components/<name>.test.tsx)
│   │       # Post-v2.0 (P2 contracts frozen in components-api.md):
│   │       #   avatar/, slider/ (with integrated Tooltip), date-time-picker/, editable-widget-grid/
│   ├── stores/                     # Zustand stores persisted via StorageAdapter (startly:v2:*)
│   │   ├── settings.store.ts       # name, city, themeMode, clock, engine, density, widgets, sections
│   │   ├── links.store.ts          # pinned shortcuts + undo snapshot
│   │   ├── tasks.store.ts          # tasks + completedAt + emits tasks:added
│   │   ├── worldClock.store.ts     # up to 4 IANA entries
│   │   ├── scratchpad.store.ts     # debounced text autosave + visibility flush
│   │   ├── focus.store.ts          # active/recent sessions (30-day prune)
│   │   └── tour.store.ts           # completion status + version
│   ├── widgets/                    # Product widgets composed from src/components/*
│   │   ├── registry.ts             # Single metadata source (id, title, weight, defaultOrder, Component)
│   │   ├── quick-links/
│   │   ├── quick-tasks/
│   │   ├── world-clock/
│   │   ├── scratchpad/
│   │   └── today-summary/
│   ├── app/                        # Application shell & routes (NOT library components)
│   │   ├── App.tsx                 # Root HashRouter + Providers (Theme, Toast, ErrorBoundary)
│   │   ├── router.tsx              # /#/ -> Home, /#/components/* -> lazy Showcase
│   │   ├── components/
│   │   │   ├── AppHeader.tsx       # Logo, ClockPill, Components button, ThemeToggle, Settings
│   │   │   ├── ClockPill.tsx       # Isolated 1s clock (prevents tree re-renders)
│   │   │   ├── GreetingSection.tsx # Mono date/city + Newsreader greeting
│   │   │   └── SearchSection.tsx   # SegmentedControl engines + SearchInput
│   │   ├── overlays/
│   │   │   ├── SettingsDrawer.tsx  # SlideOver with 6 tabs (incl. ReorderableList Widgets tab)
│   │   │   ├── LinkModal.tsx       # Add/Edit shortcut modal
│   │   │   ├── AppCommandPalette.tsx # Global Ctrl+K commands wired to stores/visibility
│   │   │   ├── FirstRunWizard.tsx  # Welcome modal -> Widget picker -> sample data -> Tour
│   │   │   └── HomeTour.tsx        # 11-step conditional Startly tour script
│   │   └── pages/
│   │       └── HomePage.tsx        # Reads widgets/registry.ts + renders WidgetGrid
│   └── showcase/                   # Lazy-loaded documentation site (/#/components)
│       ├── registry.ts             # Auto-discovers via import.meta.glob('**/*.doc.tsx')
│       ├── ShowcaseLayout.tsx      # Page-level 3-col grid (mobile sidebar in SlideOver)
│       ├── ShowcaseHeader.tsx      # <- Back to Startly, Search trigger, ThemeToggle
│       ├── ShowcaseSidebar.tsx     # Collapsible category nav (persisted state)
│       ├── ShowcaseOverview.tsx    # Stats, categories, search
│       ├── ComponentDocPage.tsx    # Renders ComponentDoc template
│       ├── PreviewFrame.tsx        # Scoped ThemeProvider (light/dark) + width presets
│       ├── Playground.tsx          # Interactive prop controls from doc metadata
│       ├── PropsTable.tsx          # Renders Table from PropDoc[]
│       ├── UsedInList.tsx          # Deep-links back to Home widget (highlight / toast prompt)
│       ├── TestBadge.tsx           # Reads public/test-report.json
│       └── docs/                   # Foundations (Tokens, Typography, Icons) + Hooks (Positioning)
├── index.html                      # Loads /theme-bootstrap.js before #root
├── vite.config.ts                  # `@/` alias, dynamic GitHub Pages `base`
├── tsconfig.json / tsconfig.app.json # Strict TS (`strict`, `noUncheckedIndexedAccess`)
├── eslint.config.js                # ESLint 9 + import-order / a11y rules
├── vitest.config.ts                # jsdom + jest-dom + vitest-axe + coverage thresholds
├── playwright.config.ts            # E2E + axe configuration
└── package.json                    # Scripts: build:tokens, dev, build, lint, typecheck, test, e2e
```

---

## 3. Token & Styling Pipeline

```text
tokens/*.json (W3C DTCG)
      │
      ▼  npm run build:tokens (Style Dictionary)
┌──────────────────────────────────────────────────────────┐
│ src/styles/generated/tokens.css     (@layer tokens)      │  <-- Runtime themes (OKLCH + color-mix)
│ src/styles/generated/_tokens.scss   ($var: var(--var))   │  <-- Authoring syntax + typo safety
│ src/styles/generated/tokens.ts      (typed exports)      │  <-- Showcase Tokens page metadata
└──────────────────────────────────────────────────────────┘
      │
      ▼  Vite + sass (0 KB runtime JS)
@layer reset, tokens, base, components, utilities;
```

- **Global attributes on `<html>`:** `data-theme="light|dark"` and `data-density="comfortable|compact"` only (no `data-accent`, no `data-contrast`).
- **Scoped previews:** `PreviewFrame` wraps previewed components in `<ThemeProvider scoped>`, setting `data-theme` on a local `<div>` without touching `<html>`.
- **Pre-paint bootstrap:** `public/theme-bootstrap.js` reads `startly:v2:theme` + `prefers-color-scheme` and sets `data-theme` synchronously before first paint (eliminates light/dark flash).

---

## 4. Runtime Data Flow & Isolation

### State & Persistence
- Every store uses Zustand + `persist` routed through `lib/storage/localStorage.ts`.
- Keys are strictly namespaced `startly:v2:<store>` with a `schemaVersion` field for future schema evolution.
- **Data preservation on toggle (F14):** Hiding a widget in Settings unmounts its React tree (stopping timers/subscriptions) while leaving its store slice untouched.
- **Failure resilience:** If `localStorage` throws (quota/private mode), `LocalStorageAdapter` transparently degrades to in-memory storage and triggers a non-blocking `Banner`.

### Cross-Feature Event Bus (`lib/events.ts`)
Lightweight typed emitter decoupled from UI trees:
- `tasks:added` — listened to by `HomeTour` wait step (step 6).
- `focus:completed` — triggers completion `Toast` and updates `TodaySummary`.
- `theme:changed` — optional sync hook for Showcase demos.
- `tour:finished` — records completion metadata.

### Overlay Stacking & Portal Strategy
All overlays (`Modal`, `SlideOver`, `DropdownMenu`, `ContextMenu`, `Popover`, `Tooltip`, `Tour`, `Toast`) portal to `document.body` and follow fixed token z-layers:
`base (0) → sticky (100) → dropdown (200) → modal (300) → popover (350) → tooltip (400) → tour (500) → toast (600)`.

### Positioning Engine (`lib/position` → `usePosition`)
- Pure geometry function `computePosition(anchorRect, floatingSize, options)` accepts `offset: { x?: number; y?: number }`, `flip`, `shift`, `padding`, `arrowSize`, `arrowPadding`, `matchAnchorWidth`, and `boundary`.
- `usePosition` attaches `ResizeObserver`, window `resize`, and capture-phase scroll listeners (`requestAnimationFrame`-throttled) only while `open === true`, removing all listeners immediately on close.
- Supports virtual anchors (`{ getBoundingClientRect }`) for `ContextMenu` and `Tour` spotlight alignment.

---

## 5. Showcase Auto-Discovery Architecture

- Every component ships a co-located `<Name>.doc.tsx` exporting typed `ComponentDocMeta`.
- `src/showcase/registry.ts` loads docs via `import.meta.glob('../components/**/*.doc.tsx', { eager: true })` (plus `showcase/docs/*.doc.tsx` for Foundations & Hooks).
- Adding a new component automatically registers it in the sidebar, overview grid, search, and prev/next navigation without manual route wiring.
- Example code blocks import actual source files with Vite `?raw` so docs can never drift from real code.

---

## 6. Testing, Quality & CI/CD Pipeline

```mermaid
flowchart LR
  BT["build:tokens"] --> L["ESLint + Prettier check"]
  BT --> TC["tsc --noEmit (strict)"]
  BT --> UT["Vitest + Testing Library + vitest-axe<br/>(≥ 80% coverage components/ & hooks/)"]
  UT --> TR["test-report.mjs -> public/test-report.json"]
  TR --> B["vite build (check ≤ 150 KB gzip Home)"]
  B --> E2E["Playwright E2E + Axe (light & dark)<br/>+ overlay viewport edge tests"]
  B --> LH["Lighthouse CI (≥ 95 Perf/A11y/BP)"]
  E2E --> DEP["Deploy ./dist to GitHub Pages"]
  LH --> DEP
```

---

## 7. Files to Remove vs. Keep (Clean Slate Step 3)

| Action | Paths |
|---|---|
| **Delete** | Entire current `src/` UI (`App.tsx`, `App.css`, `index.css`, `main.tsx`, `assets/react.svg`, `components/{Clock,QuickLinks,QuoteWidget,SearchBar,Settings,TodoList,Weather}.*`), `public/vite.svg` |
| **Keep & extend** | `package.json`, `vite.config.ts` (add `@/` alias), `tsconfig*.json` (tighten strict flags), `eslint.config.js`, `.gitignore`, `.github/workflows/deploy.yml` (add lint/typecheck/test/e2e/LHCI gates), `requirement/` |

---

## 8. Execution Sequence (Master Roadmap)

1. **Step 1 (Done):** Finalize product spec, component APIs (JSDoc, `forwardRef`, composite pattern), theming pipeline, and architecture.
2. **Step 2 (Gate G1):** Generate & review Figma screens/variables in Stitch using `components-api.md` §10.
3. **Step 3 — Clean Slate & Foundation:** Wipe old `src/`, install dependencies (`sass`, `style-dictionary`, `react-router-dom`, `zustand`, `lucide-react`, `@fontsource/*`, `vitest`, `testing-library`, `vitest-axe`, `playwright`), set up token build, `@layer` + SCSS mixins, `HashRouter`, and barebones Showcase shell.
4. **Step 4 — Component Library (bottom-up):** Foundations → `lib/position` + hooks → Primitives → Forms → Surfaces → Data Display → Overlays → `Tour` (each with `.module.scss`, `.test.tsx` + axe, `.doc.tsx`).
5. **Step 5 — Startly App:** Stores + widget registry + 5 widgets + `AppHeader` + Settings `SlideOver` + CommandPalette + FirstRunWizard + 11-step `HomeTour` + "Used in Startly" deep-links.
6. **Step 6 — QA & Release (`v2.0.0`):** Screen-reader audit, Playwright E2E/axe, Lighthouse budgets, `README.md` (all rights reserved), `CHANGELOG.md`, GitHub Pages deploy.

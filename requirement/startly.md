# Startly v2 — Product & Technical Specification

| | |
|---|---|
| **Status** | Approved architecture v1.0 (ready for Stitch / Gate G1) |
| **Owner** | Vishwa |
| **Date** | 2026-12-25 |
| **Repo** | github.com/vishwanathanMS/Startly (React 19, TypeScript, Vite) |
| **Architecture Spec** | [architecture.md](./architecture.md) (folder structure, dependency graph, token & CI pipelines) |
| **Component API Spec** | [components-api.md](./components-api.md) (JSDoc, `forwardRef`, composite APIs, P0+P1+P2 frozen) |
| **Supersedes** | `startly-design-brief.md` |
| **Next steps** | Finalize API review → generate Figma via Stitch (G1) → wipe old `src/` & implement |

## 0. Decision Log (changes since the last plan)

| # | Decision | Effect on the spec |
|---|---|---|
| D1 | **No `DashboardLayout` component** | The Components showcase page uses a plain page-level grid (`ShowcasePage`), which is app code, not a library component. The home page uses `WidgetGrid`. |
| D2 | **No `Chip` or `Tag` component** | The search-engine selector becomes a `SegmentedControl`. Task tags (later phase) use `Badge`. `Tag` is dropped (O5 resolved). |
| D3 | **Add a feature `Tour` component** | Modeled on Ark UI's Tour: step types `tooltip`, `dialog`, `floating`, `wait`; spotlight; progress; skip; keyboard navigation; effects; target timeout. Built in-house, see Section 10. |
| D4 | Topbar and Sidebar are **app-specific**, not library components | `AppHeader` and `ShowcaseSidebar` live in `src/app` and `src/showcase`. |
| D5 | Top-bar **Components** button opens the showcase | Route `/#/components`. |
| D6 | **All overlays are hand-built** (Modal, Menu, Command palette, Tooltip, Popover, SlideOver, Toast, Tour) | No headless UI library and no positioning library (D13). |
| D7 | **3-Tier W3C DTCG Tokens + Style Dictionary + `@layer` + SCSS Modules** | JSON source of truth compiles to `tokens.css` (`@layer tokens`), `_tokens.scss` aliases (`$token: var(--token)`), and `tokens.ts`. Theme axes are `data-theme` + `data-density` only (no `data-accent`, no `data-contrast`). No CSS framework. |
| D8 | **Web demo only** (no Chrome extension in v2) | Extension packaging, `ChromeStorageAdapter` and browser-API widgets (Session telemetry) are out of scope. |
| D9 | **Today summary** fills the third slot of the Widgets column (replaces the Session card) | New `TodaySummary` widget (tasks done, time on focus) with an inline focus timer. Full Focus mode with stats stays P2. |
| D10 | Live demo hosted on **GitHub Pages** | Vite `base` path and a GitHub Actions deploy workflow. |
| D11 | **No license** (all rights reserved) | No `LICENSE` file; the README states all rights reserved. Others can view the code but have no legal permission to reuse it. |
| D12 | **Every widget is optional** | No mandatory widgets. Each is turned on or off and ordered in Settings > Widgets; the home page handles any combination, including none (F14). |
| D13 | **No `@floating-ui/dom`** | Anchored positioning for Tooltip, Popover, menus and Tour uses an in-house `usePosition` engine (Section 12.8). |

---

## 1. Overview

### 1.1 What Startly is
A fast, professional browser start page (new-tab dashboard) that helps a person plan their day, stay focused and reach anything quickly. It ships as a hosted web app (the live demo). A new-tab extension is out of scope for v2 (D8).

### 1.2 Why it exists (portfolio goal)
Startly is primarily a **portfolio project**. It has two audiences:

1. **Daily user:** someone who opens a browser dozens of times a day.
2. **Reviewer** (recruiter or hiring manager): someone who wants proof of component design, accessibility, architecture and testing discipline. They reach it through the **Components** button in the top bar.

### 1.3 Goals
- G1. A polished, genuinely useful start page that matches the approved reference UI (light and dark).
- G2. A **self-built component library** used by the product itself, with every component documented on a showcase page.
- G3. A **feature Tour** that onboards new users and doubles as a showpiece component.
- G4. Production-grade engineering: strict TypeScript, accessibility, tests, CI, deployment.

### 1.4 Non-goals (v2)
- No backend, accounts or cloud sync (planned as a later phase).
- No third-party UI component library. All overlays and the positioning engine are hand-built (D6, D13).
- No mobile app and no browser extension in v2. The layout is responsive.
- No `DashboardLayout`, `Chip` or `Tag` components (D1, D2).

### 1.5 Success criteria
| Metric | Target |
|---|---|
| Home route Lighthouse (performance, accessibility, best practices) | ≥ 95 each |
| Library components documented on the showcase | 100% of P0 + P1 |
| Automated accessibility (axe) violations | 0 on every showcase page, light and dark |
| Unit test coverage of `components/` and `hooks/` | ≥ 80% |
| First-run flow (name → widgets → tour → home) completable with keyboard only | Yes |
| Any combination of widgets on or off renders correctly, including none | Yes |
| Reviewer can go from home to any component's docs in ≤ 2 clicks | Yes |

---

## 2. Users and Key Journeys

| Persona | Needs | Key journey |
|---|---|---|
| **Daily user** | Fast access, today's tasks, focus | Open tab → see greeting + clock → search or click a link → check tasks |
| **New user** | Understand what's possible | First run → set name → Tour → land on populated home |
| **Reviewer** | See craft quickly | Open live demo → click **Components** → browse component pages → try playground → open a component's "Used in Startly" link back to the home page |

---

## 3. Scope and Prioritization

- **P0:** required for the first public release (MVP)
- **P1:** core quality; ships in v2.0
- **P2:** showpieces and extra widgets; ships after v2.0 if time is short

| Area | P0 | P1 | P2 |
|---|---|---|---|
| Shell | Router, header, theme switch | Settings slide-over | Workspaces |
| Home | Greeting, clock, search, Quick links, Quick tasks, World clock, Scratchpad | Today summary (inline focus timer) | Weather, Habits, Notes, full Focus mode with stats |
| Widgets | Registry, per-widget on/off, weighted column layout, empty state | Reorder in Settings, first-run widget picker | Drag-and-drop reorder, resize |
| Platform | Storage layer, tokens, light/dark | Command palette, hotkeys | Sync, drag-and-drop layout |
| Onboarding | First-run name prompt | **Tour** (home) | Tour (showcase page) |
| Showcase | Shell, ComponentDoc template, P0 pages | All P1 pages, Playground | Visual-regression, test badges |

---

## 4. Information Architecture and Navigation

### 4.1 Routes (HashRouter, works on static hosting such as GitHub Pages)

| Route | Screen | Notes |
|---|---|---|
| `/#/` | Home | Default |
| `/#/components` | Showcase overview | Lazy-loaded chunk |
| `/#/components/:slug` | Single component docs | e.g. `/components/tour` |

Overlays (no route): Settings slide-over, Command palette, Add/Edit-link modal, Tour.

### 4.2 Top bar (`AppHeader`, app-specific)
Left: **Logo**. Right, in order: **ClockPill**, **Components** button, **ThemeToggle**, **Settings** `Button` (`iconOnly`).

**Components button**
- Icon + label "Components"; tooltip "See how Startly is built".
- Navigates to `/#/components`.
- On the showcase page the same slot shows **← Back to Startly** (navigates to `/#/`).
- Active state when the current route starts with `/components`.

### 4.3 Global keyboard shortcuts

| Shortcut | Action | Scope |
|---|---|---|
| `Ctrl/Cmd + K` | Open command palette | Global |
| `/` | Focus search | Home, when Search is visible and not typing |
| `Ctrl/Cmd + ,` | Open settings | Global |
| `D` | Toggle light/dark | When not typing |
| `T` | Focus "add task" input | Home, when Quick tasks is visible and not typing |
| `G` then `C` | Go to Components | Global, when not typing (P2) |
| `Esc` | Close top overlay or Tour | Overlay |

Rule: single-letter shortcuts are ignored while focus is in an input, textarea, select or contenteditable, and when a modifier key is held.

---

## 5. Design System

### 5.1 Direction ("Editorial utility")
Flat and restrained. White cards with a 1px border, one deep-blue accent, no glassmorphism, no gradients, no heavy shadows. Source of truth: the approved "Browser Home" mockup.

### 5.2 Tokens (estimated from the mockup; finalize from Figma variables)

| Token | Light | Dark |
|---|---|---|
| `--bg-page` | `#F8F9FA` | `#0E1117` |
| `--bg-card` | `#FFFFFF` | `#161B22` |
| `--bg-subtle` | `#F3F4F6` | `#1C222B` |
| `--border` | `#D9DDF0` | `#262D3A` |
| `--text` | `#111318` | `#E6E8EE` |
| `--text-muted` | `#6B7280` | `#8B93A3` |
| `--accent` | `#0B2A8A` | `#6D8BFF` |
| `--on-accent` | `#FFFFFF` | `#0E1117` |
| `--live` | `#DC2626` | `#F87171` |
| `--success` / `--warning` / `--danger` | defined in Figma | defined in Figma |
| `--radius-card` / `--radius-sm` / `--radius-pill` | 12px / 8px / 999px | same |
| Spacing | 4, 8, 12, 16, 24, 32, 48 | same |
| Motion | 150 ms (hover), 200 ms (theme, overlays), `ease-out` | respects reduced motion |

Rules: components use generated **`$token` SCSS aliases** (which compile to CSS `var(--*)`) — never hex values and never raw SCSS color variables. Shared SCSS mixins (`_mixins.scss`) handle breakpoints, focus rings, reduced motion, and touch targets. All component styles live inside `@layer components` under `@layer reset, tokens, base, components, utilities;`. Both themes ship from day one. All text meets WCAG AA.

### 5.3 Typography

| Role | Face | Used for |
|---|---|---|
| Display | **Newsreader** (serif) | Greeting, page titles |
| UI | **Inter** (sans) | Everything else |
| Meta | **JetBrains Mono** (mono) | Date line, counts, clock, key hints, status |

Fonts are **self-hosted** (`@fontsource`) for performance and privacy (no third-party font requests).

### 5.4 Theming mechanism & token pipeline
- **Pipeline:** `tokens/*.json` (W3C DTCG 3-tier: `primitives`, `semantic.base`, `semantic.light`, `semantic.dark`, `density`, `components`) → **Style Dictionary** (`scripts/build-tokens.mjs`) → `src/styles/generated/tokens.css` (`@layer tokens`, OKLCH + `color-mix()` derived states), `_tokens.scss` (`$var: var(--var)` aliases for authoring + compile-time typo safety), and `tokens.ts` (typed map for Showcase & SVG charts).
- **Theme axes (v2.0):** `data-theme="light|dark"` and `data-density="comfortable|compact"` only (no `data-accent`, no `data-contrast`). Mode setting is `light | dark | system`.
- Same attributes work **scoped** on a container `<div>` inside Showcase `PreviewFrame`.
- An inline-free bootstrap (small script in `index.html`, allowed by CSP via hash or an external file) applies the theme before first paint to avoid a flash.
- `system` follows `prefers-color-scheme` and reacts live.
- 200 ms color transition, disabled when `prefers-reduced-motion`.

### 5.5 Iconography
Lucide icons, 16 / 20 px, wrapped in an `Icon` component. Icons inside rounded tiles for link tiles.

---

## 6. Screens

### 6.1 Home (desktop, ≥ 1024 px)

```
┌────────────────────────────────────────────────────────────────────────────┐
│ [Logo]                      [● 06:27 PM] [Components] [☀/☾] [⚙]             │  AppHeader
├────────────────────────────────────────────────────────────────────────────┤
│ THURSDAY, DEC 17 · SAN FRANCISCO                                           │  mono meta
│ Good morning, Elena                                                        │  serif display
│                                                                            │
│ ( Google | DuckDuckGo | GitHub | Perplexity )            Press / to focus  │  SegmentedControl
│ ┌────────────────────────────────────────────────────────────────────────┐ │
│ │ ⌕ Search with Google or enter a URL…                      [/] [Search] │ │  SearchInput
│ └────────────────────────────────────────────────────────────────────────┘ │
│                                                                            │
│ Quick links        7 pinned │ Quick tasks      2 of 5 done │ Widgets   3 active
│ ┌───────────┬───────────┐   │ [Add a task…       ] [+ Add] │ ┌ World clock ───┐
│ │ GitHub    │ Linear    │   │ ☐ Review Q4 RFC              │ │ NYC  LON  TYO  │
│ │ Figma     │ Notion    │   │ ☑ ~~Merge tokens PR~~        │ └────────────────┘
│ │ MDN Docs  │ HN        │   │ ☐ Prep slides                │ ┌ Today ─────────┐
│ │ Calendar  │ + Add     │   │ ☑ ~~Book flights~~           │ │ 2 done · 25m   │
│ └───────────┴───────────┘   │ ☐ Audit Lighthouse           │ └────────────────┘
│                             │ Saved locally  Clear completed│ ┌ Scratchpad ────┐
│                             │                              │ │ (auto-saved)   │
└────────────────────────────────────────────────────────────────────────────┘
```

> The wireframe shows the default state with every widget on. Any widget can be off (F14).

### 6.2 Home responsive behavior

| Width | Columns | Notes |
|---|---|---|
| ≥ 1024 | 3 | As above |
| 640 to 1023 | 2 | Widgets column flows below Quick tasks |
| < 640 | 1 | Search first, then Quick tasks, Quick links, Widgets; tour tooltips become bottom cards |

Cards never stretch to fill the viewport height; empty space below the grid is fine. Widgets are placed into columns by weighted shortest-column placement (F14), so the layout stays balanced with any subset enabled.

### 6.3 Components showcase (no DashboardLayout; page-level grid)

```
┌────────────────────────────────────────────────────────────────────────────┐
│ [← Back to Startly]   [ ⌕ Find a component…  Ctrl+K ]              [☀/☾]    │  ShowcaseHeader
├──────────────────┬──────────────────────────────────────────┬──────────────┤
│ Foundations      │ Button                                   │ On this page │
│ Primitives       │ One-line description                     │  Preview     │
│  · Button  ◀     │ ┌──────────────────────────────────────┐ │  Playground  │
│  · Badge         │ │ PreviewFrame   [Light|Dark] [Width]  │ │  Variants    │
│ Forms            │ └──────────────────────────────────────┘ │  Code        │
│ Layout           │ Playground: variant ▾  size ▾  disabled ☐│  Props       │
│ Overlays         │ Variants and states gallery              │  A11y        │
│  · Tour          │ Code (copy)                              │  Used in app │
│ Data display     │ Props table                              │  Tests       │
│ Widgets          │ Accessibility notes                      │              │
│ Hooks            │ Used in Startly → QuickTasks, …          │              │
│ [‹ collapse]     │ ‹ Previous            Next ›             │              │
└──────────────────┴──────────────────────────────────────────┴──────────────┘
```

- **< 1100 px:** the right "On this page" column is hidden.
- **< 900 px:** the left sidebar becomes a `SlideOver` opened by a menu button.
- Sidebar collapse state persists.

### 6.4 Overlays
Settings slide-over, Command palette, Add/Edit-link modal, Toast stack, Tour. Specified in Section 8.

---

## 7. Component Inventory

Priority: P0 / P1 / P2. "Used in" lists where the component appears in Startly (shown on its showcase page).

### 7.1 Foundations
| ID | Item | Pri | Notes |
|---|---|---|---|
| FD-1 | Design tokens page | P0 | Colors, type, spacing, radius, motion in both themes |
| FD-2 | `ThemeProvider` + `ThemeToggle` | P0 | Light / Dark / System; persisted |
| FD-3 | Typography (`Text`, `Heading`, `Meta`) | P0 | Serif, sans, mono roles |
| FD-4 | `Icon` | P0 | Lucide wrapper, size and label rules |

### 7.2 Primitives
| ID | Component | Pri | Used in |
|---|---|---|---|
| PR-1 | `Button` (`primary`, `secondary`, `ghost`, `danger`; `iconOnly` square/round; `asChild`) | P0 | Search, Add, Settings, tile menus, close, Modal footers |
| PR-3 | `Kbd` | P0 | Search hint, palette, shortcuts |
| PR-4 | `Badge` | P1 | Counts, task tags (later) |
| PR-5 | `Link` | P1 | "Clear completed", footers |
| PR-6 | `Divider` | P1 | Cards, menus |
| PR-7 | `StatusDot` | P0 | Clock pill |
| PR-8 | `Spinner`, `Skeleton` | P1 | Loading states |
| PR-9 | `Avatar` | P2 | Profile |

### 7.3 Forms
| ID | Component | Pri | Used in |
|---|---|---|---|
| FM-1 | `Input` | P0 | Add task, modals |
| FM-2 | `SearchInput` (with `Kbd` hint) | P0 | Search block, palette |
| FM-3 | `FormField` (label, hint, error) | P0 | Modals, settings |
| FM-4 | `Checkbox` | P0 | TaskRow |
| FM-5 | `Switch` | P0 | Settings widget toggles |
| FM-6 | `SegmentedControl` | P0 | Search engines, theme mode |
| FM-7 | `Textarea` | P0 | Scratchpad |
| FM-8 | `Select` | P1 | Settings, World clock city |
| FM-9 | `Slider`, `DateTimePicker` | P2 | Focus timer, tasks (later) |

### 7.4 Surfaces and layout
| ID | Component | Pri | Used in |
|---|---|---|---|
| SF-1 | `Card` | P0 | All widgets |
| SF-2 | `SectionHeader` (label left, mono meta right) | P0 | All widgets |
| SF-3 | `WidgetGrid` (3 / 2 / 1 columns, weighted placement, any subset of widgets) | P0 | Home |
| SF-4 | `Stack`, `Grid` helpers | P0 | Everywhere |
| SF-5 | `Tabs` | P1 | Settings, showcase code/preview |
| SF-6 | `Accordion` | P1 | Showcase props, FAQ |
| SF-7 | Drag-and-resize grid mode | P2 | Edit layout |
| SF-8 | `ReorderableList` (up/down buttons, keyboard accessible; drag later) | P1 | Settings > Widgets |

### 7.5 Overlays and feedback
| ID | Component | Pri | Used in |
|---|---|---|---|
| OV-1 | `Tooltip` | P0 | Components button, icons |
| OV-2 | `Modal` | P0 | Add/Edit link, confirmations |
| OV-3 | `Toast` | P0 | Undo delete, copy |
| OV-4 | `SlideOver` | P1 | Settings, showcase sidebar (mobile) |
| OV-5 | `DropdownMenu`, `ContextMenu` | P1 | Link tile actions |
| OV-6 | `Popover` | P1 | World clock add, helpers |
| OV-7 | **`Tour`** | P1 | First-run onboarding, replay |
| OV-8 | `CommandPalette` | P1 | Global |
| OV-9 | `EmptyState`, `Banner` | P1 | Widgets |
| OV-10 | `ErrorBoundary` | P1 | Per-widget isolation |

### 7.6 Data display
| ID | Component | Pri | Used in |
|---|---|---|---|
| DD-1 | `LinkTile` | P0 | QuickLinks |
| DD-2 | `TaskRow` | P0 | QuickTasks |
| DD-3 | `ClockTile` | P0 | WorldClock |
| DD-4 | `CodeBlock` (copy button) | P0 | Showcase |
| DD-5 | `Table` | P1 | Props table |
| DD-6 | `ProgressBar`, `ProgressRing` | P1 | Tasks, Tour progress, focus timer |

> **Deferred:** `Heatmap` and `Sparkline` are removed from v2 scope (future backlog).

### 7.7 Feature widgets (composed from the above)

Every widget below is registered in `widgets/registry.ts` and is **optional** (F14).
| ID | Widget | Pri |
|---|---|---|
| WG-1 | `QuickLinks` | P0 |
| WG-2 | `QuickTasks` | P0 |
| WG-3 | `WorldClock` | P0 |
| WG-4 | `Scratchpad` | P0 |
| WG-5 | `TodaySummary` (tasks done, focus time, inline focus timer) | P1 |
| WG-6 | `HabitTracker`, `Notes`, `Weather`, full Focus mode | P2 |

### 7.8 Hooks and utilities
`useStorage`, `useHotkeys`, `useTheme`, `useClock`, `useClickOutside`, `usePosition`, `useMediaQuery`, `useFocusTrap`, `useDebounce`, `useTour`, `useToast`, `useFocusTimer`, plus `lib/position` (anchored positioning engine, Section 12.8), `lib/fuzzy` (palette scoring), `lib/url` (URL detection), `lib/time` (Intl helpers).

### 7.9 Showcase-only pieces (not part of the library)
`ShowcasePage`, `ShowcaseHeader`, `ShowcaseSidebar`, `ComponentDoc`, `Playground`, `PreviewFrame`, `PropsTable` (uses `Table`), `UsedInList`, `TestBadge`.

---

## 8. Feature Specifications

Each feature lists behavior and acceptance criteria (AC).

### F1. Theme switch (light / dark / system)
- Toggle in the header cycles via menu or click: Light, Dark. Settings > Appearance offers the 3-way `SegmentedControl` (Light, Dark, System). `D` shortcut toggles light/dark.
- AC: choice persists; no flash on load; `system` updates live; all screens pass contrast in both themes; transition 200 ms and off under reduced motion.

### F2. Greeting, date line, clock pill
- Mono date line: `WEEKDAY, MON DD · CITY` (city from settings; hidden if empty). Serif greeting: "Good morning|afternoon|evening, {name}" (before 12:00 / before 17:00 / otherwise). Clock pill with red `StatusDot` and time (12h/24h setting), updating each second (minute-level re-render for the greeting).
- AC: falls back to "Good morning" without a name; clock stays correct across tab sleep; clock pill is not announced every second to screen readers (`aria-hidden` on seconds or `role="timer"` off).

### F3. Search block
- Engines: Google, DuckDuckGo, GitHub, Perplexity (settings can add Bing, YouTube). Selected via `SegmentedControl` (radio-group semantics). Default engine in settings.
- Input behavior: Enter or Search button runs the search; if input looks like a URL, open it directly. `/` focuses the input (hint "Press / to focus"). Empty submit does nothing and keeps focus.
- Bang shortcuts (P1): `!yt`, `!gh`, `!mdn`, `!npm` switch engine for that query.
- AC: opens in the same tab by default (setting for new tab); engine choice persists; URL detection unit-tested (with and without scheme, localhost, IP, invalid input).

### F4. Quick links (`QuickLinks`)
- 2-column grid of `LinkTile` (icon tile, name, domain). Dashed **Add shortcut** tile opens the Add/Edit `Modal`. Right-click or "⋯" menu: Edit, Delete (with Toast "Undo"). Header meta: `{n} pinned`.
- Icon: Lucide icon name or emoji, with a first-letter fallback. No favicon fetching (avoids third-party requests).
- Data: see Section 13. Default 8 links for new users.
- AC: add, edit, delete, undo work by keyboard; URL validated (adds `https://` if missing); duplicates allowed; empty state offers "Add your first shortcut"; reorder via drag is P2.

### F5. Quick tasks (`QuickTasks`)
- Input + Add button; Enter adds. `TaskRow` with `Checkbox`; completed tasks show strike-through and stay in list; "Clear completed" link; header meta `{done} of {total} done`; footer "Saved locally".
- AC: whitespace-only input is rejected with an inline message; toggle and delete keyboard-accessible; adding emits an app event (`tasks:added`) used by the Tour wait step; Undo toast after "Clear completed"; counts update immediately.
- Later (P2): due dates, priority, tags, natural-language add, full Tasks view.

### F6. World clock (`WorldClock`)
- Up to 4 `ClockTile`s (default NYC, LON, TYO) with mono times, updating each minute. Add/remove a city through a `Popover` with a curated IANA zone list.
- AC: uses `Intl.DateTimeFormat` only (no API); correct across DST; respects 12/24h.

### F7. Scratchpad (`Scratchpad`)
- Mono `Textarea`, debounced autosave (500 ms), "Auto-saved" status text.
- AC: no data loss on tab close (flush on `visibilitychange`); handles ≥ 100 KB text.

### F8. Today summary (`TodaySummary`) with inline focus timer
- Card titled "Today" with mono date meta. Two stats side by side: **Tasks done** (count completed today) and **Focus** (time on focus today, e.g. `1h 25m`).
- Inline focus timer below the stats: `ProgressRing` showing remaining time (`mm:ss`), **Start / Pause / Reset** buttons, and a `SegmentedControl` for length (15 / 25 / 50 min; default from settings, 25).
- On completion: a Toast "Focus session complete" and the ring fills. While running, the document title shows the remaining time.
- Rules: "done today" = tasks whose `completedAt` falls on the current local date (rolls over at local midnight). "Focus time" = elapsed focus seconds recorded today across sessions, including stopped ones.
- AC: the timer uses an absolute `endsAt` timestamp (not an interval counter), so it stays accurate when the tab is throttled or reloaded and resumes a running session after reload; only one session runs at a time; screen readers get start, pause and complete announcements through a polite live region (never per-second updates); stats update live when tasks are completed; empty state reads "No focus time yet. Start a session."; sessions older than 30 days are pruned.
- Out of scope (P2): break timer, weekly stats, full-screen focus mode.

### F9. Settings (`SlideOver`)
Tabs: **General** (name, city, 12/24h, default engine, open-in-new-tab) · **Appearance** (mode, density) · **Widgets** (toggle, reorder, reset; see F14) · **Data** (export JSON, import JSON, reset) · **Shortcuts** · **About** (version, replay tour).
- AC: changes apply live; import validates schema and rejects bad files with a clear message; reset asks for confirmation in a `Modal`.

### F10. Command palette (`CommandPalette`)
- Opens with `Ctrl/Cmd+K`. Groups: **Navigate** (quick links, Components pages), **Tasks** ("Add task: …"), **Actions** (toggle theme, open settings, take the tour, go to Components). Fuzzy match with highlight; arrow keys, Enter, Esc.
- AC: ARIA combobox/listbox pattern with `aria-activedescendant`; last query not persisted; opens in under 50 ms; focus returns to the previous element on close.

### F11. Feature Tour (`Tour`)
Full spec in Section 10.

### F12. Components showcase
Full spec in Section 11.

### F13. First run
1. Welcome `Modal`: ask name (optional) and mode (Light / Dark / System).
2. **Choose widgets:** a checklist of every widget and page section with a one-line description each (all on by default). Changeable later in Settings > Widgets.
3. Populate sample data only for the widgets that were kept on (default links, sample tasks).
4. Auto-start the Tour once (skippable); steps for widgets that are off are skipped.
- AC: returning users never see this; "Replay tour" is in Settings > About and the command palette; the widget choices are applied before the home page first renders.

### F14. Widget visibility and layout
- **Principle:** no widget is mandatory. Every home element is controlled from Settings > Widgets and can be turned off, including all of them.
- **Controllable items:** the five cards (Quick links, Quick tasks, World clock, Scratchpad, Today summary) and the three page sections (Greeting, Search block, Clock pill). All default to on. The header's Logo, Components button, Theme toggle and Settings button are always present.
- **Settings > Widgets tab:** a `ReorderableList` of the cards, each row with a `Switch`, name, one-line description and up/down buttons; a "Page sections" group with three `Switch`es; **Reset to defaults** (confirmation `Modal`). Changes apply live.
- **Data is kept:** turning a widget off only hides it. Its data (links, tasks, notes, focus history) is retained and returns when it is turned back on. Only Settings > Data > Reset deletes data.
- **Layout:** `WidgetGrid` takes the visible widgets in their saved order and places each into the currently shortest column, using a per-widget `weight` (Quick links 3, Quick tasks 3, Today summary 1.5, Scratchpad 1.5, World clock 1). With the default order this reproduces the reference layout (Quick links, Quick tasks, and a stacked third column). Column count follows Section 6.2. DOM and tab order follow the columns left to right, which matches the visual order.
- **Empty states:** no cards visible → `EmptyState` "No widgets turned on" with a **Choose widgets** button that opens Settings > Widgets. Greeting, Search and Clock pill off → the page shows only the header; Settings stays reachable from the header button and `Ctrl/Cmd+,`.
- **Dependencies follow visibility:** `T` works only when Quick tasks is visible and `/` only when Search is visible; command-palette commands from a hidden widget are not offered; hidden widgets are not mounted (no timers, no listeners). Today summary reads from the tasks and focus stores, so it still works when Quick tasks is hidden.
- **Registry:** each widget is declared once in `widgets/registry.ts` as `{ id, title, description, icon, weight, defaultVisible, defaultOrder, Component }`. Settings, the first-run picker, the grid and the Tour all read from it, so adding a widget needs no changes elsewhere.
- **Tour:** steps declare `enabled?: () => boolean`; steps for hidden widgets are dropped when the tour starts, and progress counts only the steps that remain.
- AC: any combination of the eight toggles renders without errors; toggling back and forth never loses data; reorder works by keyboard; state persists and survives export/import; hidden widgets run no timers or subscriptions; if the user turns off the widget they were interacting with, focus moves to the Settings trigger; an `ErrorBoundary` isolates each widget.
---

## 9. Component API Conventions

- Every component uses `React.forwardRef` with explicit `displayName`, typed props with full `/** ... */` JSDoc comments, and `className` passthrough. Use semantic HTML first, ARIA second.
- Multi-part components follow the **composite (compound) pattern** (`Tabs.Root`, `Tabs.List`, `Tabs.Trigger`, `Tabs.Panel`; `Card.Root`/`Header`/`Body`/`Footer`; `Modal.*`; `Tour.*`, etc.) sharing context per root.
- Variants via props (`variant`, `size`), never by overriding styles from outside.
- State attributes for styling and tests: `data-state`, `data-disabled`, `data-invalid`.
- Controlled and uncontrolled forms where relevant (`value` / `defaultValue`, `onChange`).
- Folder layout per component: `Button.tsx`, `Button.module.scss`, `Button.doc.tsx`, `index.ts` (all tests live in `tests/components/<name>.test.tsx`; see [test-plan.md](./test-plan.md)).

### 9.1 Key prop sketches

| Component | Key props |
|---|---|
| `Button` | `variant: 'primary' \| 'secondary' \| 'ghost' \| 'danger'`, `size: 'sm' \| 'md'`, `iconOnly` (requires `aria-label`), `shape`, `asChild`, `loading`, `leftIcon`, `disabled` |
| `Input` / `SearchInput` | `value`, `onChange`, `invalid`, `leading`, `trailing`, `kbdHint` |
| `Checkbox` / `Switch` | `checked`, `onCheckedChange`, `disabled`, `label` |
| `SegmentedControl` | `options`, `value`, `onChange`, `aria-label` |
| `Card` / `SectionHeader` | `title`, `meta` (mono text), `actions` |
| `Modal` | `open`, `onOpenChange`, `title`, `description`, `initialFocusRef`, `size` |
| `SlideOver` | same as `Modal` plus `side: 'left' \| 'right'` |
| `Tooltip` | `content`, `placement`, `delay` (default 500 ms) |
| `DropdownMenu` | `items`, `onSelect`, `align` |
| `Toast` | `show({ title, action?, duration })`; stack max 3 |
| `Tabs` | `items`, `value`, `onChange`, `orientation` |
| `CommandPalette` | `open`, `onOpenChange`, `commands`, `onSelect` |

### 9.2 Accessibility contract per overlay

All overlays are hand-built (D6) following the WAI-ARIA Authoring Practices patterns; each has keyboard and screen-reader tests.

| Component | Requirements |
|---|---|
| `Modal` / `SlideOver` | `role="dialog"`, `aria-modal`, labelled title, focus trap, Esc closes, scroll lock, focus returns to trigger |
| `Tooltip` | Opens on hover and focus, `aria-describedby`, Esc dismisses, never the only carrier of essential info |
| `DropdownMenu` | `role="menu"`, roving focus, typeahead, arrow keys, Esc |
| `Tabs` | `role="tablist"`, arrow-key navigation, automatic activation |
| `Toast` | `aria-live="polite"`, pauses on hover/focus, action reachable by keyboard |
| `CommandPalette` | Combobox + listbox pattern, `aria-activedescendant`, announce result count |
| `Tour` | See Section 10.8 |

---

## 10. Tour Component Specification

Modeled on Ark UI's Tour (anatomy, step types, effects, events), implemented in-house with our own styling and tests.

### 10.1 Anatomy (compound component)

```tsx
const tour = useTour({ steps, keyboardNavigation: true })

<Tour.Root tour={tour}>
  <Tour.Backdrop />
  <Tour.Spotlight />
  <Tour.Positioner>
    <Tour.Content>
      <Tour.Arrow><Tour.ArrowTip /></Tour.Arrow>
      <Tour.Title />
      <Tour.Description />
      <Tour.ProgressText />
      <Tour.CloseTrigger />
      <Tour.Actions>
        <Tour.ActionTrigger />
      </Tour.Actions>
    </Tour.Content>
  </Tour.Positioner>
</Tour.Root>
```

### 10.2 Step types

| Type | Behavior | Target |
|---|---|---|
| `tooltip` | Content anchored to a target element, with arrow and spotlight | Required |
| `dialog` | Centered modal card (welcome, completion) | None |
| `floating` | Fixed-position card, not tied to an element | None |
| `wait` | No UI; waits for a condition, then calls `next()` | Optional |

### 10.3 Step definition

```ts
type StepType = 'tooltip' | 'dialog' | 'floating' | 'wait'

interface TourStep {
  id: string
  type: StepType
  enabled?: () => boolean                // step is skipped when this returns false at start
  title?: string
  description?: string
  target?: () => HTMLElement | null     // tooltip steps
  placement?: Placement                  // e.g. 'bottom-start'
  arrow?: boolean                        // default true (tooltip only)
  backdrop?: boolean                     // default true (not for wait)
  actions?: StepAction[]                 // footer buttons
  effect?: (ctx: { next(): void; show(): void; update(d: Partial<TourStep>): void })
           => void | (() => void)        // runs before the step opens; may return cleanup
}

type StepAction = {
  label: string
  action: 'next' | 'prev' | 'skip' | 'finish'
  variant?: 'primary' | 'secondary' | 'ghost'
}
```

Rules:
- `show()` is not allowed in a `wait` step (throws in dev).
- `update()` lets an effect change title or description after async work, then `show()`.
- A step's `effect` cleanup always runs when the step closes.

### 10.4 Hook options and API

`useTour` options: `steps`, `keyboardNavigation` (default `true`), `targetTimeout` (default 3000 ms, `Infinity` allowed), `scrollToTargetFn`, `onStepChange({ stepId, stepIndex })`, `onStatusChange({ status })`, `persistKey?` (stores completion).

Status values: `idle`, `running`, `completed`, `skipped`, `dismissed`, `not-found`.

Returned API:

| Member | Description |
|---|---|
| `open`, `status` | Whether the tour is running; current status |
| `step`, `stepIndex`, `totalSteps` | Current step details |
| `firstStep`, `lastStep`, `hasNextStep`, `hasPrevStep` | Position flags |
| `start(id?)` | Start at first step or a specific step |
| `next()`, `prev()`, `skip()` | Navigation; `prev()` skips over `wait` steps |
| `setStep(id)`, `setSteps(steps)` | Jump or replace steps |
| `addStep`, `removeStep`, `updateStep` | Mutate steps at runtime |
| `isValidStep(id)`, `isCurrentStep(id)` | Queries |
| `getProgressText()` | e.g. `"3 of 11"` (wait steps are not counted) |
| `getProgressPercent()` | 0 to 100 |

### 10.5 Behavior details
- **Target resolution:** when a tooltip step activates, resolve `target()`; if `null`, watch the DOM (`MutationObserver`) until it appears or `targetTimeout` elapses, then set status `not-found` and close.
- **Scrolling:** target scrolls into view before the step shows (default nearest; `scrollToTargetFn` overrides). After a scroll, spotlight and positioner snap without animation (`data-instant`).
- **Spotlight:** a rounded rectangle around the target with 8 px padding, driven by CSS variables `--spotlight-x`, `--spotlight-y`, `--spotlight-width`, `--spotlight-height`. Updates on resize, scroll and layout change (`ResizeObserver` + `requestAnimationFrame`).
- **Backdrop:** full-viewport dim layer with a cutout over the spotlight so the target stays clickable during `wait` steps. Backdrop click does nothing (Esc and Close are the exits).
- **Positioning:** the in-house `usePosition` engine (offset, flip, shift, arrow; Section 12.8) for `tooltip` steps; CSS variables `--x`, `--y`, `--transform-origin`.
- **Mobile (< 640 px):** tooltip steps render as a bottom card; spotlight still shown.
- **Theming:** dark/light via tokens; backdrop opacity token `--tour-backdrop`.
- **Layers:** backdrop, spotlight and content use CSS variable `--tour-layer` so they sit above modals but below toasts.

### 10.6 Data attributes (stable hooks for styling and tests)
`data-scope="tour"`, `data-part` (`backdrop`, `spotlight`, `positioner`, `content`, `arrow`, `title`, `description`, `progress-text`, `close-trigger`, `action-trigger`), `data-state="open|closed"`, `data-type` (step type), `data-placement`, `data-step` (step id), `data-instant`.

### 10.7 Keyboard
| Key | Action |
|---|---|
| `→` / `Enter` on Next | Next step |
| `←` | Previous step |
| `Esc` | Close the tour (status `dismissed`) |
| `Tab` | Cycles inside the step content (focus trap for `dialog` and `floating`) |

### 10.8 Accessibility
- Step content has `role="dialog"` (`aria-modal="false"` for tooltips, `true` for dialogs), labelled by the title, described by the description.
- Focus moves into the step content when it opens and returns to the previously focused element when the tour ends.
- Step changes announce through a polite live region: "Step 3 of 11: Search".
- Spotlight and backdrop are `aria-hidden`.
- Respects `prefers-reduced-motion` (no animated spotlight travel).
- Fully usable without a pointer.

### 10.9 Startly home tour script

| # | Type | Target | Title | Notes |
|---|---|---|---|---|
| 1 | `dialog` | none | Welcome to Startly | Actions: Start tour, Skip |
| 2 | `tooltip` | search block | Search or jump anywhere | Mentions `/` |
| 3 | `wait` | search input | (try it) | Advances when the input receives focus |
| 4 | `tooltip` | Quick links card | Pin your favorite sites | Add via the dashed tile |
| 5 | `tooltip` | Quick tasks input | Plan your day | Hint: add one task |
| 6 | `wait` | tasks store | (try it) | Advances on `tasks:added` event; user can still press Next |
| 7 | `tooltip` | Settings button | Make it yours | Every widget is optional: turn them on or off in Settings > Widgets |
| 8 | `tooltip` | ThemeToggle | Light or dark | Mentions `D` |
| 9 | `tooltip` | Components button | See how Startly is built | Links to showcase |
| 10 | `floating` | none | Command palette | "Press Ctrl+K anywhere" |
| 11 | `dialog` | none | You're all set | Actions: Finish, Open Components |

Steps are conditional on widget visibility (F14): steps 2 and 3 need Search, step 4 needs Quick links, steps 5 and 6 need Quick tasks; the others always run. Every step has a **Skip tour** action. Completion is stored under `startly:v2:tour` (`status`, `completedAt`, `version`). A new `version` can re-offer the tour once.

Optional (P2): a 4-step showcase tour (sidebar, preview, playground, "Used in Startly").

### 10.10 Tour acceptance criteria
- Runs every included step with keyboard only.
- Steps for widgets turned off in Settings are skipped through `enabled()` and progress counts only included steps; `not-found` remains the fallback if a target still disappears.
- Resize and scroll keep the spotlight aligned.
- `wait` steps clean up listeners.
- Unit tests for step navigation, effects, timeout and cleanup; Playwright test for the full first-run flow.

---

## 11. Components Showcase Specification

### 11.1 Purpose
Prove the library: each component is documented, interactive, accessible and traceable to real usage in Startly.

### 11.2 Pages
- **Overview (`/components`)**: intro, counts (components, tests, a11y checks), category cards, search.
- **Component page (`/components/:slug`)**: standard template below.
- **Foundations pages**: Tokens, Typography, Icons, Theming.
- **Hooks section**: one page per hook with example and signature.

### 11.3 `ComponentDoc` template

| Section | Content |
|---|---|
| Header | Name, one-line description, category, status (Stable / Beta), Prev/Next |
| Preview | `PreviewFrame` with Light/Dark toggle (scoped to the preview) and width presets |
| Playground | Controls generated from prop metadata (select, switch, text, number) |
| Variants and states | Static gallery: default, hover, focus, disabled, loading, error, empty |
| Code | Real source of each example (imported with `?raw`), copy button |
| Props | `Table` from `PropDoc[]` (name, type, default, description) |
| Accessibility | Keyboard map, ARIA roles, known limitations |
| Used in Startly | Links to the screens and widgets where it is used (data from the registry) |
| Tests | `TestBadge` showing passed/total from a build-time report |

### 11.4 Registry
Each `Component.doc.tsx` default-exports metadata:

```ts
interface ComponentDocMeta {
  slug: string
  title: string
  category: 'foundations' | 'primitives' | 'forms' | 'surfaces' | 'overlays' | 'data' | 'widgets' | 'hooks'
  status: 'stable' | 'beta'
  description: string
  props: PropDoc[]
  examples: { title: string; Component: React.FC; source: string }[]
  a11y: string[]
  usedIn: { label: string; route: string; anchor?: string }[]
}
```
Loaded with `import.meta.glob('../components/**/*.doc.tsx', { eager: true })`; the sidebar and search are generated from it, so adding a component requires no manual routing.

### 11.5 Tour documentation page (examples to include)
Step types, Progress, Skip, Keyboard navigation, Events, Wait for click, Wait for input, Wait for element, Async step. Plus a **Launch demo tour** button that runs a mini tour over the page itself.

### 11.6 Acceptance criteria
- Every P0 and P1 component has a page with all sections filled.
- "Used in Startly" links navigate to the home page and briefly highlight the target (outline for 1.5 s, off under reduced motion). If the target widget is turned off, a Toast offers to turn it on (action: open Settings > Widgets).
- Search finds components by name and category in under 50 ms.
- Page chunk is lazy-loaded; home bundle is unaffected.
- Axe passes on every page in both themes.

---

## 12. Technical Architecture

### 12.1 Stack

| Concern | Choice |
|---|---|
| Framework / build | React 19, TypeScript (strict), Vite |
| Routing | `react-router-dom` with `HashRouter` |
| State | Zustand with `persist` to our storage adapter |
| Styling | 3-Tier W3C DTCG JSON Tokens → Style Dictionary (`tokens.css`, `_tokens.scss` aliases, `tokens.ts`) + `@layer` + SCSS Modules (`sass`); no CSS framework (D7) |
| Positioning | In-house `usePosition` engine (D13); no positioning library |
| Icons / fonts | `lucide-react`; `@fontsource/*` (self-hosted) |
| Testing | Vitest, Testing Library, `jest-dom`, `vitest-axe`, Playwright |
| Quality | ESLint (existing), Prettier, `tsc --noEmit`, Lighthouse CI |

### 12.2 Folder structure

```
tokens/           W3C DTCG JSON (primitives, semantic.base/light/dark, density, components)
scripts/          build-tokens.mjs (Style Dictionary), test-report.ts (public/test-report.json)
src/
  app/            router, providers, AppHeader, pages/Home, onboarding
  components/     library: button/ (Button.tsx, Button.module.scss, .test.tsx, .doc.tsx, index.ts), ...
  widgets/        registry.ts, QuickLinks, QuickTasks, WorldClock, Scratchpad, TodaySummary
  showcase/       ShowcasePage, ShowcaseHeader, ShowcaseSidebar, ComponentDoc, Playground, registry
  hooks/          useStorage, useHotkeys, useTheme, useClock, ...
  stores/         settings, links, tasks, scratchpad, clocks, focus, tour
  lib/            storage adapters, position, fuzzy, url, time, events
  styles/         generated/ (tokens.css, _tokens.scss, tokens.ts), _breakpoints.scss, _mixins.scss, _index.scss, reset.scss, base.scss, fonts.scss, main.scss
  types/
```

### 12.3 Storage abstraction
`StorageAdapter { get, set, remove, subscribe }` with `LocalStorageAdapter` in v2. The interface is kept so another backend (for example cloud sync) can be added later. Keys are namespaced `startly:v2:<store>` and each store carries a `schemaVersion` for future migrations. **Clean slate:** v2 is built from scratch and removes the legacy v1 UI with no v1 `localStorage` migration.

### 12.4 Event bus
A tiny typed emitter in `lib/events` for cross-feature signals (`tasks:added`, `theme:changed`, `focus:completed`, `tour:finished`) used by the Tour's wait steps and the showcase.

### 12.5 Error handling
Every widget sits in an `ErrorBoundary` with an `EmptyState` fallback, so one failing widget never blanks the page. Storage failures degrade to in-memory state with a non-blocking `Banner`.

### 12.6 Build and hosting
Static Vite build deployed to **GitHub Pages** (D10). `vite.config.ts` sets `base: '/Startly/'` (adjust if a custom domain is used). HashRouter means no SPA fallback rewrites are needed. A GitHub Actions workflow (`deploy.yml`) builds on pushes to `master` after CI passes and publishes `dist` to Pages.

### 12.7 Security and privacy
All data stays on the device. No analytics. No third-party requests from the web build except search navigation the user initiates. Import validation rejects unknown shapes.


### 12.8 Positioning engine (`lib/position`, `usePosition`)
Replaces `@floating-ui/dom` (D13). Used by Tooltip, Popover, DropdownMenu, ContextMenu, Select and Tour.

- **Pure core:** `computePosition(anchorRect, floatingSize, options) → { x, y, placement, arrow }` with no DOM access, so it is unit-testable with plain numbers.
- **Options:** `placement` (`top | bottom | left | right` × `start | center | end`), `offset` (`{ x?: number; y?: number }`), `flip` (try the opposite side, then the others, keep the one with the most visible area), `shift` (slide along the cross axis to stay inside the boundary, with padding), `arrow` (size and padding, clamped inside rounded corners), `boundary` (viewport by default, or a container), `matchAnchorWidth` (Select).
- **Hook:** `usePosition({ anchor, floating, ...options })` returns inline styles (`position: fixed` with `transform: translate(x, y)`), the resolved placement (for `data-placement`) and arrow coordinates. It renders through a portal on `document.body` to avoid clipping and stacking problems.
- **Auto-update:** recomputes on window resize, scroll of any scrollable ancestor (capture listener, throttled with `requestAnimationFrame`), `ResizeObserver` on anchor and floating element, and anchor movement. Listeners are removed when the overlay closes.
- **Virtual anchors:** any `{ getBoundingClientRect }` object works, used for ContextMenu (pointer position) and the Tour spotlight.
- **Edge cases handled and tested:** anchor scrolled out of view, zero-size anchor, floating element larger than the viewport (clamp and allow internal scroll), anchor inside transformed or scrolled containers, anchor removed while open, rapid placement changes, page zoom. RTL is P2.
- **Not used:** CSS anchor positioning (browser support is not sufficient yet); it may be added later as progressive enhancement.
- **Tests:** table-driven unit tests for `computePosition` (all 12 placements, flip and shift at each viewport edge, arrow clamping), component tests with mocked rects, and a Playwright test per overlay near a viewport edge.
- **Showcase:** a "Positioning" page under Hooks with an interactive playground (drag the anchor around the viewport) as a showpiece.

---

## 13. Data Models

```ts
interface QuickLink { id: string; name: string; url: string; icon: { kind: 'lucide' | 'emoji'; value: string }; order: number }
interface Task { id: string; title: string; done: boolean; createdAt: number; completedAt?: number }
interface WorldClockEntry { id: string; label: string; timeZone: string }   // IANA zone
interface Scratchpad { text: string; updatedAt: number }
interface Settings {
  name: string; city: string; themeMode: 'light' | 'dark' | 'system'
  clock: '12h' | '24h'; defaultEngine: 'google' | 'duckduckgo' | 'github' | 'perplexity' | 'bing' | 'youtube'
  openInNewTab: boolean; density: 'comfortable' | 'compact'; focusMinutes: 15 | 25 | 50
  widgets: { id: 'links' | 'tasks' | 'worldClock' | 'scratchpad' | 'today'; visible: boolean; order: number }[]
  sections: { greeting: boolean; search: boolean; clockPill: boolean }
}
interface FocusSession { id: string; startedAt: number; plannedSec: number; elapsedSec: number; status: 'running' | 'paused' | 'completed' | 'stopped'; endsAt?: number }
interface TourState { status: 'idle' | 'running' | 'completed' | 'skipped' | 'dismissed'; completedAt?: number; version: number }
```

Export format: one JSON file `{ app: 'startly', schemaVersion, exportedAt, data: { ... } }`.

---

## 14. Accessibility Requirements (global)

- WCAG 2.2 AA: contrast, focus visibility (2 px ring using accent), target size ≥ 24 px (44 px on touch).
- Everything operable by keyboard; logical tab order; skip link to main content.
- Landmarks: `header`, `main`, `nav` (showcase), `aside`.
- Respect `prefers-reduced-motion` and `prefers-color-scheme`.
- Live regions for toasts, tour step changes and palette result counts.
- No information conveyed by color alone (task state also uses the checkbox and strike-through).
- Automated (axe in unit and E2E tests) plus a manual screen-reader pass (NVDA or VoiceOver) before release.

---

## 15. Performance Budgets

| Item | Budget |
|---|---|
| Home route JS (gzip) | ≤ 150 KB |
| Showcase route | Lazy chunk, loaded only on `/components` |
| Home LCP / CLS | Within Lighthouse "good" thresholds; CLS = 0 |
| Interaction latency (palette open, theme switch) | < 100 ms |
| Fonts | `font-display: swap`, subset to Latin |
| Re-renders | Clock updates isolated to its own component |

---

## 16. Testing Strategy

| Layer | Tool | What |
|---|---|---|
| Unit | Vitest | `lib/*` (URL detection, fuzzy, time, position), stores, migrations |
| Component | Testing Library | Render, variants, keyboard, ARIA, controlled and uncontrolled behavior |
| Accessibility | `vitest-axe`, Playwright axe | Every component test and every showcase page, light and dark |
| E2E | Playwright | First run → Tour; add/edit/delete link (+undo); add/complete/clear tasks; theme persists; Components round-trip; palette; settings export/import; focus session start, pause, complete (fake timers); widgets on/off and reorder, including all off |
| Visual (P2) | Playwright screenshots | Showcase pages, light and dark |
| Performance | Lighthouse CI | Budgets in Section 15 |

Coverage target ≥ 80% for `components/` and `hooks/`. A test report JSON feeds the showcase `TestBadge`.

---

## 17. Workflow, CI and Deployment

- **Branching:** short-lived `feat/<name>` branches, one component or feature per PR, squash merge, Conventional Commits.
- **PR checklist:** tests added, showcase doc page added, light and dark screenshots, axe clean, no hardcoded colors, bundle size checked.
- **CI (GitHub Actions, extend existing workflow):** install → lint → typecheck → unit tests → build → Playwright E2E → Lighthouse CI. All required to merge.
- **Deploy:** GitHub Pages via an Actions workflow on pushes to `master` (D10); live demo URL in the README.
- **Versioning:** SemVer; `CHANGELOG.md` per release.

---

## 18. Implementation Plan

Rough effort assumes part-time work (about 10 to 12 hours per week); adjust after Phase 0.

| Gate | Condition |
|---|---|
| **G0** | This spec approved |
| **G1** | Figma file generated via Stitch and reviewed (tokens finalized) |

### Phase 0: Foundation (~1 week)
- [ ] Wipe old v1 `src/` UI and unused template assets (keep repo configs & `requirement/`)
- [ ] Router (HashRouter) and routes, lazy showcase chunk
- [ ] W3C `tokens/*.json`, Style Dictionary (`build-tokens.mjs`), `generated/*` (`tokens.css`, `_tokens.scss`, `tokens.ts`), SCSS mixins, `@layer` setup, self-hosted fonts, ThemeProvider, no-flash bootstrap
- [ ] Storage adapters, stores skeleton (clean slate, `startly:v2:*`)
- [ ] CI extended (lint, typecheck, test, build)
- [ ] `ShowcasePage` shell, `ComponentDoc` template, registry
- [ ] `AppHeader` with **Components** button and back link
- **Exit:** blank home and an empty showcase navigate both ways; theme switch works.

### Phase 1: Primitives and forms (~1.5 weeks)
- [ ] Button (incl. iconOnly & asChild), Kbd, StatusDot, Icon, Typography
- [ ] Input, SearchInput, FormField, Checkbox, Switch, SegmentedControl, Textarea
- [ ] Card, SectionHeader, Stack/Grid, WidgetGrid, ProgressRing
- [ ] Each with tests and a showcase page
- **Exit:** P0 primitives documented; axe clean.

### Phase 2: Home rebuild (~1.5 weeks)
- [ ] Widget registry (`widgets/registry.ts`), weighted `WidgetGrid`, empty state
- [ ] Greeting, date line, ClockPill
- [ ] Search block (engines, URL detection, `/` focus)
- [ ] QuickLinks, QuickTasks, WorldClock, Scratchpad
- [ ] TodaySummary with inline focus timer (`useFocusTimer`, focus store)
- [ ] Responsive behavior; empty states
- **Exit:** home matches the Figma in light and dark.

### Phase 3: Overlays and settings (~2.5 weeks, includes the positioning engine)
- [ ] `lib/position` + `usePosition` (pure core, tests, Positioning showcase page), built first because every anchored overlay depends on it
- [ ] Tooltip, Modal, Toast, SlideOver, Tabs, DropdownMenu, ContextMenu, Popover
- [ ] Add/Edit link modal with undo toast; Settings slide-over (all tabs; Widgets tab with `ReorderableList`)
- [ ] ErrorBoundary, EmptyState, Banner
- **Exit:** every overlay passes the accessibility contract (Section 9.2).

### Phase 4: Tour and command palette (~2 weeks)
- [ ] `useTour` state machine, parts, spotlight, positioning
- [ ] Step types, effects, wait steps, timeout, mobile card
- [ ] Startly home tour (11 steps, conditional on visible widgets) + first-run flow with widget picker + replay
- [ ] CommandPalette with fuzzy search and hotkeys
- **Exit:** full first-run E2E passes; Tour docs page complete.

### Phase 5: Showcase completion (~1.5 weeks)
- [ ] Playground controls, code snippets via `?raw`, props tables
- [ ] "Used in Startly" links and highlight
- [ ] Overview page, search, test report badge
- **Exit:** 100% of P0 and P1 documented.

### Phase 6: Release (~1 week)
- [ ] Accessibility audit with screen reader; Lighthouse budgets
- [ ] README (demo GIF, decisions), CHANGELOG, deploy, v2.0.0 tag
- **Exit:** success criteria in Section 1.5 met.

### Phase 7: Post-release (P2)
Weather, full Focus mode with stats, Habits, Notes, drag-and-resize layout, workspaces, sync, visual regression, showcase tour.

---

## 19. Figma / Stitch Handoff

### 19.1 Screens to generate (each in light and dark)
1. Home, desktop / tablet / mobile, plus states: all widgets on, some off (for example only Quick tasks and Scratchpad), none on (`EmptyState`)
2. Home: first-run welcome modal
3. Tour: dialog step, tooltip step (with spotlight), wait step hint, floating step, mobile bottom card
4. Command palette (empty, results, no results)
5. Settings slide-over (every tab; the Widgets tab with toggles, reorder buttons and page-section switches)
6. Add/Edit link modal; delete with undo toast; confirmation modal
7. Components showcase: overview, component page (Button as sample), Tour page, mobile with sidebar slide-over
8. Component library sheet: every P0 and P1 component with all variants and states

### 19.2 Conventions
- Frame names: `Home/Desktop/Light`, `Showcase/Component/Dark`, etc.
- Figma **variables** map 1:1 to the CSS tokens in Section 5.2 (`bg/page`, `text/muted`, `accent/default`).
- Component names match code names (`Button`, `SegmentedControl`, `Tour/Tooltip`); variants map to props (`variant`, `size`, `state`).
- Auto-layout and 8 px spacing scale; no gradients, no shadows beyond 1px borders.

### 19.3 Stitch prompting tips
Paste Sections 5, 6 and 8 as shared context, generate one screen per prompt, and attach the "Browser Home" reference. After each result, check dark-mode contrast and that no `Chip` or dashboard sidebar crept in.

---

## 20. Risks and Open Decisions

### 20.1 Decisions

**Resolved**

| ID | Question | Decision |
|---|---|---|
| O1 | How to build Modal, Menu, Command palette | Hand-build all, including positioning (D6, D13) |
| O2 | Styling approach | 3-Tier W3C DTCG JSON Tokens → Style Dictionary (`tokens.css`, `_tokens.scss` aliases, `tokens.ts`) + `@layer` + SCSS Modules; `data-theme` + `data-density` only (D7) |
| O3 | Distribution | Web demo only (D8) |
| O4 | Hosting | GitHub Pages (D10) |
| O5 | Drop `Tag` as well as `Chip`? | Yes (`Badge` for tags, `SegmentedControl` for engines) |
| O6 | Showcase sidebar on mobile | `SlideOver` (`side="left"`) |
| O7 | Third Widgets-column card | Today summary with inline focus timer (D9) |
| O8 | License | None, all rights reserved (D11) |
| O9 | Greeting, Search block and Clock pill optional? | Yes |
| O10 | Default widget set for a brand-new user | All five cards on |
| Fonts | Self-hosted font pairing | Newsreader (display) + Inter (UI) + JetBrains Mono (meta) |
| v1 migration | Migrate legacy v1 `localStorage`? | No (clean-slate rewrite) |

### 20.2 Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Scope too large | Never ships | Phased plan; P2 is optional; ship v2.0 after Phase 6 |
| Hand-built overlays have accessibility gaps | Weakens the portfolio claim | Test with axe and a screen reader; follow ARIA patterns in Section 9.2 |
| Custom positioning engine has edge-case bugs | Misplaced tooltips and menus | Pure `computePosition` with table-driven tests, Playwright edge tests, one shared hook so fixes land everywhere |
| Tour breaks when layout changes | Broken onboarding | Stable `data-tour` selectors, `not-found` handling, E2E test |
| v1 data migration loses user data | Data loss | Audit v1 keys; non-destructive migration (keep v1 keys until confirmed) |
| Figma differs from tokens estimated by eye | Rework | Treat Section 5.2 as provisional; finalize at G1 |

---

## 21. Definition of Done

**For a component:** typed API · keyboard and ARIA behavior · light and dark · tokens only · unit and axe tests passing · showcase page complete (preview, playground, code, props, a11y, "Used in Startly") · reviewed PR.

**For a feature:** acceptance criteria met · E2E path covered · responsive checked at 3 widths · empty, loading and error states · works in the web build.

**For release v2.0:** all P0 and P1 items done · success criteria (Section 1.5) met · README (with an all-rights-reserved notice) and CHANGELOG written · live demo published.

---

## Appendix A. Glossary
- **Showcase:** the `/components` pages that document the library.
- **Widget:** a feature card on the home page built from library components.
- **Wait step:** a Tour step with no UI that advances when a condition is met.
- **Spotlight:** the highlighted cutout around a Tour target.

## Appendix B. Reference
Ark UI Tour documentation (anatomy, step types, effects, API) was used as the model for Section 10: https://ark-ui.com/docs/components/tour

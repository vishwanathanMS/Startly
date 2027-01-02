# AGENTS.md — Startly v2

This file is read automatically in every session. Follow the **Spec & Approval Gate** strictly and use the **Repository Guide** below as your primary source of truth before scanning source files.

---

## 1. Spec & Approval Gate (Mandatory)

Whenever the user asks for a spec, plan, RFC, or design **before implementation**:

- **Only** create or update the requested spec/document file (specs live in `requirement/`, lowercase kebab-case, e.g., `requirement/<feature>-spec.md`).
- **Answering clarifying questions is NOT approval to implement.**
- Do **not** edit application code, create implementation task checklists, run builds, or begin deep implementation prep until the user explicitly approves the finalized spec (e.g., `"Approved"`, `"Go ahead"`, `"Start implementing"`).
- After updating a spec with the user's answers, **stop** and ask for final explicit approval before writing any code.
- If the user asks a quick question or requests a doc-only change, keep changes strictly scoped to what was asked.

---

## 2. Project Overview & Constraints

**Startly v2** is a calm, editorial, local-first browser start page and **self-built React 19 component library** with a live showcase route (`/#/components`).

Hard constraints:
- **Zero third-party UI or positioning libraries** — all overlays, controls, and anchored positioning (`src/lib/position` + `usePosition`) are built in-house.
- **Local-first & private** — all data persists in `localStorage` under `startly:v2:*` with in-memory fallback via `startlyStateStorage`. No backend or auth.
- **Every widget is optional** — users can toggle and reorder all widgets and page sections without losing data.
- **Strict TypeScript + zero ESLint warnings** (`eslint . --max-warnings=0`).
- **Accessibility** — components and widgets must pass `vitest-axe` checks in both `light` and `dark` themes.
- **Path alias**: `@/` maps to `./src/` (configured in `vite.config.ts`).

---

## 3. Tech Stack & Scripts

- **Core**: React 19, TypeScript 5.9 (strict), Vite 7, Zustand 5, React Router DOM 7 (`HashRouter`), Sass / SCSS Modules, `lucide-react`, self-hosted `@fontsource/newsreader`, `@fontsource/inter`, `@fontsource/jetbrains-mono`.
- **Tokens**: Style Dictionary 5 (`tokens/*.json` → `scripts/build-tokens.mjs` → `src/styles/generated/*`).
- **Testing**: Vitest 4 + Testing Library + `vitest-axe` (unit/a11y), Playwright (E2E).

| Command | Purpose |
|---|---|
| `npm run build:tokens` | Compiles `tokens/*.json` → `src/styles/generated/{tokens.css,tokens.ts,_tokens.scss}` |
| `npm run dev` | Generates tokens and starts Vite dev server |
| `npm run typecheck` | Strict `tsc -b --noEmit` |
| `npm run lint` | `eslint . --max-warnings=0` |
| `npm run test` | Runs Vitest suite (`vitest run`) |
| `npm run test:coverage` | Runs Vitest with V8 coverage |
| `npm run test:e2e` | Runs Playwright tests (`tests/e2e/`) |
| `npm run build` | `build:tokens && tsc -b && vite build` |

---

## 4. Directory Map

```text
requirement/          Product, architecture, API, test, and feature specs (kebab-case .md)
tokens/               W3C DTCG JSON token sources (primitives, semantic.{base,light,dark}, density, components)
scripts/
  build-tokens.mjs    Compiles tokens/*.json into src/styles/generated/*
src/
  main.tsx            Entry point
  app/
    App.tsx           Root shell: ThemeProvider, Toast.Provider (maxVisible=3), density effect, focus:completed toast
    router.tsx        HashRouter: '/' -> HomePage, '/components/*' -> lazy ShowcaseLayout
    pages/            HomePage.tsx (+ .module.scss) — wires sections, WidgetGrid, hotkeys, overlays, Tour
    components/       App-specific shell UI: AppHeader, GreetingSection, SearchSection, StartlyLogo
    overlays/         LinkModal, SettingsDrawer (6 tabs + JSON backup), AppCommandPalette, FirstRunWizard, HomeTour, useHomeTourController
  components/         Self-built UI library (barrel-exported via src/components/index.ts)
  widgets/            Home widgets + registry.ts (WIDGET_REGISTRY, PAGE_SECTIONS_META)
  stores/             Zustand persisted stores + storage.ts (startlyStateStorage wrapper)
  hooks/              Shared hooks (useClock, useDebounce, useFocusTimer, useFocusTrap, useHotkeys, useMediaQuery, usePosition, useScrollLock, useTaskReminders, useTheme, useToast, useTour, useClickOutside)
  lib/                Pure utilities (cn, events, fuzzy, mergeRefs, overlayStack, time, url, position/, storage/)
  styles/             SCSS layers/mixins/reset/base/fonts + generated/ (DO NOT edit generated/ directly)
  showcase/           Components showcase (/#/components) with auto-discovery registry & previews
  types/              Shared TypeScript types (common.ts)
tests/
  setup.ts            Vitest setup
  components/         Library component & axe tests
  hooks/              Hook tests
  lib/                Utility & store tests (incl. stores.test.ts)
  showcase/           Showcase tests
  utils/              Test helpers (e.g., renderWithProviders)
  e2e/                Playwright specs (command-palette, first-run-tour, modal-scroll-lock, overlays-edge, responsive-a11y, settings, showcase, tabs-scrollbar, widgets)
```

---

## 5. Stores & Persistence Keys

All stores use Zustand `persist` with `createJSONStorage(() => startlyStateStorage)` (`src/stores/storage.ts`, backed by `localStorageAdapter` with graceful in-memory fallback).

| Store file | Key | Notes |
|---|---|---|
| `src/stores/settings.store.ts` | `startly:v2:settings` (v3) | `name`, `city`, `themeMode`, `clock` (`12h`/`24h`), `defaultEngine`, `openInNewTab`, `density` (`comfortable`/`compact`), `focusMinutes` (`15`/`25`/`50`), `widgets: WidgetConfig[]`, `sections: SectionVisibility`, `onboardingComplete`. |
| `src/stores/links.store.ts` | `startly:v2:links` (v2) | `links`, `lastRemoved` (Undo support), `seedDefaults`, `replaceAll`, `reset`. |
| `src/stores/tasks.store.ts` | `startly:v2:tasks` (v1) | `tasks` (optional `reminderAt`/`remindedAt`, `completedAt`), `lastCleared` (Undo support), emits `tasks:added` event. |
| `src/stores/habits.store.ts` | `startly:v2:habits` (v1) | `habits` (`lastCompletedDate` auto-resets daily at local midnight), `lastRemoved` (Undo support), `seedDefaults`, `replaceAll`, `reset`. |
| `src/stores/snippets.store.ts` | `startly:v2:snippets` (v1) | `snippets` (`title`, `content`, optional `tag`), `lastRemoved` (Undo support), `seedDefaults`, `replaceAll`, `reset`. |
| `src/stores/focus.store.ts` | `startly:v2:focus` (v1) | `sessions` (pruned to 30 days), `activeSession` (drift-free `endsAt`), emits `focus:completed` event. |
| `src/stores/scratchpad.store.ts` | `startly:v2:scratchpad` | Monospace note text with `updatedAt`; widget debounces autosave (500ms) and flushes on `visibilitychange`. |

`SettingsDrawer.tsx` handles JSON backup export/import (`app: 'startly'`, `schemaVersion: 3`, backward-compatible with v2) and `Reset all`. Any new persisted store should be added to export, backward-compatible import, and `handleConfirmResetAll`.

---

## 6. Active Widgets & Checklist for Adding New Widgets

Currently registered in `src/widgets/registry.ts` (`WidgetId = 'links' | 'tasks' | 'today' | 'scratchpad' | 'habits' | 'snippets'`):
- `links` — `QuickLinksWidget.tsx` (pinned shortcuts grid, context/dropdown menu, Undo delete)
- `tasks` — `QuickTasksWidget.tsx` + `TaskReminderPopover.tsx` (daily checklist, reminders, Undo clear)
- `today` — `TodaySummaryWidget.tsx` (completed tasks today, focus total, inline 15/25/50m drift-free timer)
- `scratchpad` — `ScratchpadWidget.tsx` (auto-saved monospace textarea)
- `habits` — `DailyHabitsWidget.tsx` (pure daily checklist auto-resetting at local midnight, rename modal, Undo delete)
- `snippets` — `SnippetsVaultWidget.tsx` (searchable reusable snippets, tag filter, expand preview, one-click copy, `Ctrl+K` integration)

Page sections (`PAGE_SECTIONS_META`): `greeting`, `search`, `clockPill`.

**Touchpoints when adding a new widget:**
1. `src/stores/settings.store.ts` — extend `WidgetId`, update `DEFAULT_WIDGETS`, bump `persist` version & `migrate` (append missing defaults so existing users keep their saved order/visibility).
2. `src/widgets/registry.ts` — add entry to `WIDGET_REGISTRY` (`id`, `title`, `description`, `weight`).
3. `src/stores/<name>.store.ts` — persisted Zustand store using `startlyStateStorage`.
4. `src/widgets/<Name>Widget.tsx` (+ optional `.module.scss`) — root `Card.Root` with `id="widget-<id>"` and `highlighted` prop (for `/?highlight=widget-<id>` deep-links).
5. `src/app/pages/HomePage.tsx` — mount inside `visibleGridItems` with dynamic `weight`.
6. `src/app/overlays/SettingsDrawer.tsx` — include in JSON export/import (`validIds` + backward-compatible parsing) and `Reset all`.
7. `src/app/overlays/AppCommandPalette.tsx` — wire quick actions if applicable.
8. `tests/` — update `tests/e2e/settings.spec.ts` widget labels list, add store/migration/component/`vitest-axe` tests.

Note: `FirstRunWizard.tsx` reads `WIDGET_REGISTRY` automatically — no manual edit needed there.

---

## 7. Component Library Quick Reference (`@/components`)

Barrel-exported from `src/components/index.ts`. All interactive primitives use `forwardRef`; multi-part components use composite namespaces (e.g., `Card.Root/Header/Body/Footer`, `Modal.Root/Trigger/Portal/Backdrop/Content/Header/Title/Description/Body/Footer/Close`, `Tabs.*`, `DropdownMenu.*`, `ContextMenu.*`, `Tooltip.*`, `Popover.*`, `Select.*`, `SegmentedControl.*`, `SlideOver.*`, `CommandPalette.*`, `Banner.*`, `FormField.*`, `Tour.*`).

- **Foundations & Primitives**: `ThemeProvider`/`useTheme`, `Heading`/`Text`/`Meta`, `Icon` (tree-shaken Lucide wrapper — only icons registered in `ICON_MAP` inside `src/components/icon/Icon.tsx` are valid; sizes `14 | 16 | 20 | 24`), `Button` (`variant`, `size`, `iconOnly`, `asChild`, `leftIcon`), `Kbd`, `Badge` (`tone`: `neutral|accent|success|warning|danger`, `variant`: `subtle|outline|solid`), `Link`, `Divider`, `StatusDot`, `Spinner`, `Skeleton`.
- **Forms**: `FormField`, `Input`, `SearchInput` (`kbdHint`, `clearable`, `onClear`), `Checkbox` (`onCheckedChange`, `label`, `description`, `strikethroughOnCheck`), `Switch`, `SegmentedControl`, `Textarea` (`mono`), `Select`, `DateTimePicker`.
- **Surfaces & Layout**: `Card`, `SectionHeader` (`title`, `meta`), `Stack`, `Grid`, `WidgetGrid`, `Tabs`, `Accordion`, `ReorderableList`.
- **Data Display**: `LinkTile`, `TaskRow`, `CodeBlock`, `Table`, `ProgressBar` (`value`, `max`, `label`, `showValue`, `tone`), `ProgressRing`.
- **Overlays & Feedback**: `EmptyState` (`compact`), `Banner`, `ErrorBoundary`, `Tooltip`, `Modal`, `SlideOver`, `Toast`/`useToast`, `Popover`, `DropdownMenu`, `ContextMenu`, `CommandPalette`, `Tour`.

---

## 8. Styling, Tokens & Utilities

- **CSS Layers**: `@layer reset, tokens, base, components, utilities;`
- **Theme & Density Axes**: `data-theme="light" | "dark"` and `data-density="comfortable" | "compact"` on `<html>`.
- **Generated tokens** (`src/styles/generated/_tokens.scss` — do not edit manually; run `npm run build:tokens` after changing `tokens/*.json`):
  - Fonts: `$font-display` (Newsreader), `$font-sans` (Inter), `$font-mono` (JetBrains Mono)
  - Scale: `$text-xs`..`$text-3xl`, `$space-1/2/3/4/6/8/12`, `$radius-xs/sm/card/pill`
  - Surfaces & borders: `$bg-page`, `$bg-card`, `$bg-subtle`, `$bg-elevated`, `$bg-hover`, `$bg-active`, `$border`, `$border-strong`
  - Text & accents: `$text`, `$text-muted`, `$text-subtle`, `$accent`, `$accent-hover`, `$accent-subtle`, `$accent-on`, `$live`, `$success`, `$warning`, `$danger`, `$focus-ring`
  - Density tokens: `$card-pad`, `$card-gap`, `$control-height-sm`, `$control-height-md`, `$row-gap`
- **Mixins** (`src/styles/_mixins.scss`): `focus-ring`, `reduced-motion`, `touch-target($min: 44px)`, `sr-only`.
- **Key helpers in `src/lib/`**:
  - `time.ts`: `formatTime`, `formatDateLine`, `getGreeting`, `formatDurationMMSS`, `formatFocusTotal`, `toLocalDateKey`, `formatReminderLabel`
  - `url.ts`: `SearchEngineId` (`google | duckduckgo | github | perplexity | bing | youtube`), `isLikelyUrl`, `normalizeUrl`, `resolveSearchUrl` (supports `!yt`, `!gh`, `!mdn`, `!npm`, `!ddg`, `!g`), `getDomainLabel`, `getFaviconUrl`
  - `events.ts`: `emitEvent`, `onEvent` (typed app event bus: `tasks:added`, `focus:completed`)
  - `cn.ts`, `fuzzy.ts`, `mergeRefs.ts`, `overlayStack.ts`

---

## 9. Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl/Cmd + K` | Toggle command palette |
| `/` | Focus search input (when visible) |
| `Ctrl/Cmd + ,` | Open settings drawer |
| `D` | Toggle light / dark theme |
| `T` | Focus add-task input (when visible) |
| `Esc` | Close top overlay or tour |

---

## 10. GitHub PR & CLI Rules (Windows PowerShell)

- **Always use `--body-file`** (never inline multiline `--body "..."` or `--body $var`) when calling `gh` / `gh.cmd` for PRs, issues, or comments. On Windows, `.cmd` wrappers truncate multiline arguments at the first newline, leaving only the heading.
- After creating or editing a PR, **verify the rendered body** with `gh pr view <number> --json body` to confirm nothing was truncated.
- Always fetch `origin/master` and create a fresh feature branch before opening a PR (do not reuse an already-merged branch).

---

## 11. Reference Docs

- `requirement/startly.md` — Product & technical specification
- `requirement/architecture.md` — System & folder architecture
- `requirement/components-api.md` — Component API contracts
- `requirement/test-plan.md` — Complete test plan
- `requirement/habits-and-snippets-spec.md` — Approved feature spec (Daily Habits & Snippets Vault)

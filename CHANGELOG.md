# Changelog

All notable changes to Startly are documented here.

## [2.0.0] - 2026-12-26

### Added
- Clean-slate rewrite in React 19, TypeScript (strict), Vite, Zustand, and `HashRouter`.
- **3-Tier W3C DTCG Token Pipeline** (`tokens/*.json` → `scripts/build-tokens.mjs` → `tokens.css`, `_tokens.scss` aliases, `tokens.ts`) with `@layer reset, tokens, base, components, utilities;` and orthogonal `data-theme` + `data-density` axes.
- Self-hosted fonts: **Newsreader** (display), **Inter** (UI), **JetBrains Mono** (meta/tabular).
- **Self-built Component Library (`src/components/`):** Foundations (`ThemeProvider`/`ThemeToggle`, `Heading`, `Text`, `Meta`, `Icon`), Primitives (`Button` w/ `iconOnly` & `asChild`, `Kbd`, `Badge`, `Link`, `Divider`, `StatusDot`, `Spinner`, `Skeleton`), Forms (`FormField`, `Input`, `SearchInput`, `Checkbox`, `Switch`, `SegmentedControl`, `Textarea`, `Select`), Surfaces (`Card`, `SectionHeader`, `Stack`, `Grid`, `WidgetGrid`, `Tabs`, `Accordion`, `ReorderableList`), Data Display (`LinkTile`, `TaskRow`, `ClockTile`, `CodeBlock`, `Table`, `ProgressBar`, `ProgressRing`), and Overlays (`EmptyState`, `Banner`, `ErrorBoundary`, `Tooltip`, `Modal`, `SlideOver`, `Toast`, `Popover`, `DropdownMenu`, `ContextMenu`, `CommandPalette`, `Tour`).
- Pure positioning engine (`lib/position` + `usePosition`) supporting `{ x, y }` offsets, flip, shift, arrow clamping, virtual anchors, and `matchAnchorWidth`.
- Complete Home app (`AppHeader`, `ClockPill`, `GreetingSection`, `SearchSection`, all 5 optional widgets, `TodaySummary` drift-free focus timer, `SettingsDrawer` w/ 6 tabs + JSON export/import/reset, `AppCommandPalette`, `FirstRunWizard`, 11-step conditional `HomeTour`).
- Lazy-loaded 3-column Components Showcase (`/#/components`) with auto-discovery, search, mobile `SlideOver`, scoped Light/Dark `PreviewFrame`, and "Used in Startly" deep-link highlighting.
- Full test suite in `tests/` (59 files, 137 tests) with `vitest-axe` light & dark accessibility checks.
- GitHub Actions CI gate (`build:tokens`, `typecheck`, `lint`, `test`, `build`) prior to GitHub Pages deploy.

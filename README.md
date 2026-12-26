# Startly v2

A calm, editorial utility browser start page and **self-built React 19 component library** with zero third-party UI or positioning libraries.

- **Live Demo:** https://vishwanathanms.github.io/Startly/
- **Components Showcase:** Click **Components** in the top bar (`/#/components`)

---

## Highlights

- **Self-built Component Library (`src/components/`):** 44+ typed, `forwardRef`-enabled components using composite APIs (`Tabs.Root`/`List`/`Trigger`/`Panel`, `Modal.*`, `Select.*`, `DropdownMenu.*`, `Tour.*`, etc.) with `vitest-axe` accessibility tests in both light and dark themes.
- **Custom Positioning Engine (`src/lib/position` & `usePosition`):** Pure geometry engine supporting all 12 placements, `{ x, y }` offsets, flip, shift, arrow clamping, `matchAnchorWidth`, virtual pointer anchors, and `ResizeObserver`/scroll tracking — no `@floating-ui/dom`.
- **Showpiece `Tour` Component (`src/components/tour/` & `useTour`):** Ark UI-modeled onboarding tour with `tooltip`, `dialog`, `floating`, and `wait` steps, CSS-variable spotlight cutout, effects & cleanup, `MutationObserver` target timeout, mobile bottom card, and conditional visibility filtering.
- **3-Tier W3C DTCG Design Tokens + `@layer` + SCSS Modules:** JSON tokens (`tokens/`) compile via `npm run build:tokens` into `tokens.css` (`@layer tokens`), `_tokens.scss` (`$token: var(--token)` typo-safe aliases), and typed `tokens.ts`. Orthogonal axes: `data-theme` (`light | dark`) and `data-density` (`comfortable | compact`).
- **Every Widget Is Optional:** Toggle and reorder all 5 widgets (`QuickLinks`, `QuickTasks`, `WorldClock`, `TodaySummary` w/ drift-free inline focus timer, `Scratchpad`) and 3 page sections (`Greeting`, `Search`, `ClockPill`) without losing data.
- **Local-first & Private:** All data stays in `localStorage` (`startly:v2:*`) with graceful in-memory fallback and JSON import/export. Self-hosted fonts (`Newsreader`, `Inter`, `JetBrains Mono`) via `@fontsource`.

---

## Scripts

| Command | Description |
|---|---|
| `npm run build:tokens` | Compiles `tokens/*.json` → `src/styles/generated/*` |
| `npm run dev` | Generates tokens and starts the Vite dev server |
| `npm run typecheck` | Runs strict `tsc -b --noEmit` |
| `npm run lint` | Runs ESLint 9 across the repo |
| `npm run test` | Runs Vitest + Testing Library + `vitest-axe` suites (`tests/`) |
| `npm run build` | Builds tokens, typechecks, and produces the static `dist/` bundle |

---

## Architecture & Docs

- [Product & Technical Spec](requirement/startly.md)
- [System & Folder Architecture](requirement/architecture.md)
- [Component API Contracts](requirement/components-api.md)
- [Complete Test Plan](requirement/test-plan.md)

---

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl/Cmd + K` | Open command palette |
| `/` | Focus search (when visible) |
| `Ctrl/Cmd + ,` | Open settings drawer |
| `D` | Toggle light / dark theme |
| `T` | Focus add-task input (when visible) |
| `Esc` | Close top overlay or tour |

---

## License

**All rights reserved.** Copyright © 2026 Vishwa. This repository is published for portfolio review; viewing is permitted, but copying, modifying, or redistributing the source without explicit written permission is not authorized.

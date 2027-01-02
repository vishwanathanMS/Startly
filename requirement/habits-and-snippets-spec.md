# Startly v2 — New Widgets Specification (`Daily Habits` & `Snippets Vault`)

| | |
|---|---|
| **Status** | Approved — implementing |
| **Date** | 2027-01-02 |
| **Scope** | Two new optional home widgets: `Daily Habits` (`habits`) and `Snippets Vault` (`snippets`) |
| **Constraints** | Local-first (`localStorage`), zero new third-party UI/positioning/chart libraries, existing W3C DTCG design tokens & `@/components` library |

---

## 1. Goals & Principles

- Match Startly’s calm, editorial utility aesthetic (`Newsreader`, `Inter`, `JetBrains Mono`, existing SCSS `_tokens.scss`).
- Keep both widgets **100% optional** — toggleable and reorderable in **Settings > Widgets** and included in `FirstRunWizard`.
- Persist data locally via Zustand `persist` + `startlyStateStorage` (graceful in-memory fallback when `localStorage` is unavailable).
- Include both stores in **Settings > Data** JSON export/import (backward-compatible with `schemaVersion: 2` backups) and **Reset all**.
- Maintain zero `vitest-axe` violations in both light and dark themes, plus full keyboard navigation.

---

## 2. Widget 1: Daily Habits (`id: 'habits'`)

### 2.1 Purpose
A simple daily habit checklist: add recurring habits, check them off when done today, and let them automatically reset (uncheck) every day at local midnight.

### 2.2 UI & Interactions
- **Header (`SectionHeader`)**: Title `"Daily habits"`, meta `"{doneToday} / {total} today"` (e.g., `2 / 3 today`).
- **Progress summary**: Compact `ProgressBar` showing today’s completion ratio (hidden when there are no habits).
- **Inline add form**:
  - Single-line `Input` (`placeholder="Add a habit…"`) + `"Add"` `Button`.
  - Trims whitespace, rejects empty titles with inline `FormField.Error`, caps at a sensible max length (e.g., 60 chars).
  - Supports `Enter` to submit.
- **Habit list** (each row — clean, pure daily checklist):
  - **Today checkbox**: `Checkbox` (with `strikethroughOnCheck`) toggling completion for today’s local `YYYY-MM-DD` key.
  - **Title**: Truncates gracefully on narrow widths.
  - **Row menu (`DropdownMenu`)**: **Rename** (opens small `Modal`), **Delete** (with `Undo` toast).
- **Empty state**: `EmptyState` (`compact`) — `"No habits yet"` / `"Add a daily habit above. Checked items reset every morning."`
- **Footer**: `<Meta>Resets daily · Saved locally</Meta>`
- **Automatic daily reset**: Uses `useClock('minute')` + `toLocalDateKey(now.getTime())`. Because completion is checked against *today's* local date key (`lastCompletedDate === todayKey`), every habit automatically unchecks at local midnight with no refresh or manual reset required.

### 2.3 Data Model & Store (`src/stores/habits.store.ts`)
Storage key: `startly:v2:habits` (`version: 1`)

```ts
export interface Habit {
  id: string;
  title: string;
  /** Local YYYY-MM-DD key when last checked off; auto-resets when date advances. */
  lastCompletedDate?: string;
  createdAt: number;
  order: number;
}

interface HabitsState {
  habits: Habit[];
  lastRemoved: Habit | null;
  addHabit: (title: string) => Habit;
  renameHabit: (id: string, title: string) => void;
  toggleHabitToday: (id: string, todayKey: string) => void;
  removeHabit: (id: string) => Habit | null;
  restoreLastRemoved: () => void;
  replaceAll: (habits: Habit[]) => void;
  seedDefaults: () => void;
  reset: () => void;
}
```

- **Default items (confirmed)**: Ships with 3 starter habits (`"Read 20 minutes"`, `"Drink water"`, `"Move / stretch 15m"`).

### 2.4 Styling & Components
- Reused from `@/components`: `Card`, `SectionHeader`, `ProgressBar`, `FormField`, `Input`, `Button`, `Checkbox`, `DropdownMenu`, `Modal` (for rename), `EmptyState`, `Stack`, `Meta`, `Icon`, `useToast`.
- New stylesheet: `src/widgets/DailyHabitsWidget.module.scss` (strictly using `_tokens.scss` vars for spacing, radii, surface, accent, border, and focus rings).

---

## 3. Widget 2: Snippets Vault (`id: 'snippets'`)

### 3.1 Purpose
A searchable, local-only shelf for reusable text snippets (shell commands, canned replies, templates, URLs, hex codes) with one-click copy and clean separation from the freeform **Scratchpad**.

### 3.2 UI & Interactions
- **Header (`SectionHeader`)**: Title `"Snippets"`, meta `"{count} saved"` + compact `"+ Add"` icon/text `Button` (opens Add/Edit `Modal`).
- **Search / filter bar**:
  - `SearchInput` (`placeholder="Filter snippets…"`) shown when `snippets.length >= 2` (or always visible — subtle & compact). Matches title, tag, and content case-insensitively (reuses `fuzzy` helper or simple `.toLowerCase().includes()`).
  - **Tag filter (confirmed)**: Compact clickable tag pills (or `All` + tags) when tags exist.
- **Snippet list** (each item):
  - **Title** + optional **tag `Badge`** (e.g., `git`, `email`, `css`).
  - **Monospace preview**: Single-line (or clamped 2-line) preview of `content` in `JetBrains Mono`; clicking expands/toggles full preview or opens edit modal.
  - **One-click Copy button**: Calls `navigator.clipboard.writeText(snippet.content)` (with hidden `<textarea>` + `execCommand('copy')` fallback if Clipboard API is unavailable).
    - Briefly swaps icon `copy` → `check` for `1500ms`, announces `"Copied {title}"` via `aria-live="polite"`, and shows a toast.
    - Shows an error toast if clipboard access fails.
  - **Item menu (`DropdownMenu`)**: **Copy**, **Edit** (opens modal), **Delete** (with `Undo` toast).
- **Add / Edit Modal (`Modal`)**:
  - `Title` (`Input`, required, e.g., `"Standup template"`).
  - `Tag` (`Input`, optional, short single label e.g., `"work"`, `"cli"`).
  - `Content` (`Textarea`, `mono`, required, preserves newlines/indentation).
  - Subtle privacy note: `<Meta>Stored locally in your browser — avoid saving passwords or API keys.</Meta>`
- **Empty states**:
  - No snippets saved: `EmptyState` (`compact`) with `"Add snippet"` button.
  - Filter returns 0 matches: compact `"No matching snippets"` with `"Clear filter"` link/button.
- **Command Palette (`Ctrl+K`) integration (confirmed)**:
  - When `snippets` widget is visible, surface matching snippets inside `AppCommandPalette` so pressing `Ctrl+K` → snippet → `Enter` copies it immediately from anywhere on Home.

### 3.3 Data Model & Store (`src/stores/snippets.store.ts`)
Storage key: `startly:v2:snippets` (`version: 1`)

```ts
export interface Snippet {
  id: string;
  title: string;
  content: string;
  /** Optional short label (trimmed, lowercased display/filter tag). */
  tag?: string;
  createdAt: number;
  updatedAt: number;
  order: number;
}

interface SnippetsState {
  snippets: Snippet[];
  lastRemoved: Snippet | null;
  addSnippet: (input: { title: string; content: string; tag?: string }) => Snippet;
  updateSnippet: (id: string, patch: Partial<Pick<Snippet, 'title' | 'content' | 'tag'>>) => void;
  removeSnippet: (id: string) => Snippet | null;
  restoreLastRemoved: () => void;
  replaceAll: (snippets: Snippet[]) => void;
  seedDefaults: () => void;
  reset: () => void;
}
```

- **Default items (confirmed)**: Ships with 2 starter snippets (`"Git Undo Last Commit"` with tag `git`, and `"Meeting Follow-Up"` with tag `email`).

### 3.4 Styling & Components
- Reused from `@/components`: `Card`, `SectionHeader`, `SearchInput`, `Input`, `Textarea`, `Badge`, `Button`, `DropdownMenu`, `Modal`, `FormField`, `EmptyState`, `Stack`, `Meta`, `Text`, `Icon`, `useToast`.
- New stylesheet: `src/widgets/SnippetsVaultWidget.module.scss` (strictly using `_tokens.scss`).

---

## 4. Integration & Migration Plan

### 4.1 Registry & Settings Store
- **`src/stores/settings.store.ts`**:
  - Extend `WidgetId`:
    ```ts
    export type WidgetId = 'links' | 'tasks' | 'today' | 'scratchpad' | 'habits' | 'snippets';
    ```
  - Update `DEFAULT_WIDGETS` with `habits` (`visible: true`, `order: 4`) and `snippets` (`visible: true`, `order: 5`).
  - Bump `persist` `version: 2` → `version: 3`.
  - Update `migrate`: preserve user’s existing saved order & visibility for known widgets, filter unknown IDs, and **append any missing widgets from `DEFAULT_WIDGETS`** so existing users receive the new widget toggles seamlessly.
- **`src/widgets/registry.ts`**:
  - Add definitions for `habits` (`title: 'Daily habits'`, `weight: 2`) and `snippets` (`title: 'Snippets vault'`, `weight: 2.2`).

### 4.2 Home Layout (`src/app/pages/HomePage.tsx`)
- Render `DailyHabitsWidget` and `SnippetsVaultWidget` inside the existing `ErrorBoundary` wrapper and `visibleGridItems` pipeline.
- Dynamic `WidgetGrid` weights so columns stay balanced:
  - `habits`: `1.2 + habitCount * 0.42`
  - `snippets`: `1.3 + Math.min(snippetCount, 6) * 0.55`
- Support `/?highlight=widget-habits` and `/?highlight=widget-snippets` automatically via `id="widget-habits"` and `id="widget-snippets"`.

### 4.3 Backup Export / Import & Reset (`src/app/overlays/SettingsDrawer.tsx`)
- Export `schemaVersion: 3` adding:
  - `data.habits`: `habitsStore.habits`
  - `data.snippets`: `snippetsStore.snippets`
- Import:
  - Keep accepting `schemaVersion: 2` (and files without `habits` / `snippets`) without error.
  - Validate `validIds` includes `'habits'` and `'snippets'`.
  - Validate imported array entries lightly (object with required string fields) before calling `replaceAll`.
- **Reset all**: reset `habitsStore` and `snippetsStore` to their starter defaults (matching `linksStore` and `tasksStore`).

### 4.4 Command Palette (`src/app/overlays/AppCommandPalette.tsx`)
- Add a `"Snippets"` group when `snippets` widget is visible: selecting an item copies its content to clipboard and shows a toast.

---

## 5. Files to Create / Modify

**New files**
- `src/lib/clipboard.ts` — safe clipboard write helper with fallback
- `src/stores/habits.store.ts` — persisted habits Zustand store
- `src/stores/snippets.store.ts` — persisted snippets Zustand store
- `src/widgets/DailyHabitsWidget.tsx` + `DailyHabitsWidget.module.scss`
- `src/widgets/SnippetsVaultWidget.tsx` + `SnippetsVaultWidget.module.scss`
- `tests/widgets/habits-and-snippets.test.tsx` — component + `vitest-axe` (light & dark) tests
- *(Optional)* `tests/e2e/habits-snippets.spec.ts` — Playwright end-to-end checks

**Modified files**
- `src/stores/settings.store.ts` — `WidgetId`, `DEFAULT_WIDGETS`, `version: 3` migration
- `src/widgets/registry.ts` — register `habits` & `snippets`
- `src/app/pages/HomePage.tsx` — wire widgets & weights
- `src/app/overlays/SettingsDrawer.tsx` — backup/import (`schemaVersion: 3`) + reset
- `src/app/overlays/AppCommandPalette.tsx` — optional snippet copy group
- `tests/lib/stores.test.ts` — migration + habits/snippets store unit tests
- `tests/e2e/settings.spec.ts` — add `'Daily habits'` and `'Snippets vault'` label assertions

---

## 6. Verification Plan

1. **Unit & accessibility tests**: `npm run test` — store CRUD, Undo restore, `settings.store` v2→v3 migration, daily midnight auto-reset (`lastCompletedDate !== todayKey`), clipboard mock & error path, `vitest-axe` in light & dark themes.
2. **Typecheck & lint**: `npm run typecheck && npm run lint`.
3. **Production build**: `npm run build`.
4. **E2E tests** *(if Playwright browsers are available)*: verify persistence across reload, Settings toggle/reorder, Undo toast, and mobile viewport layout.

---

## 7. Confirmed Decisions (Awaiting Final Approval)

- **Default visibility:** Both **Daily Habits** and **Snippets Vault** are **enabled by default** on Home (toggleable/reorderable in Settings > Widgets).
- **Daily Habits tracking:** Pure daily checklist — add habits, check today’s checkbox (`strikethroughOnCheck`), and auto-reset every day at local midnight (no streak badges, no `"Best streak"` footer, no 7-day dots).
- **Starter items:** **3 sample habits** + **2 sample snippets**.
- **Snippets Vault features:** Optional **tags**, **in-widget filter**, and **Ctrl+K Command Palette copy**.

> Please review and reply **"Approved"** (or note any changes) to begin implementation.

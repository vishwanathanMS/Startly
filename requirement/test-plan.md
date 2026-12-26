# Startly v2 — Complete Test Plan (`tests/`)

| | |
|---|---|
| **Status** | v1.0 — blueprint for all unit, component, a11y, and E2E test suites |
| **Related Docs** | [startly.md](./startly.md) · [components-api.md](./components-api.md) · [architecture.md](./architecture.md) |
| **Test Runner** | Vitest + React Testing Library + `@testing-library/jest-dom` + `vitest-axe` + Playwright |
| **Coverage Target** | `≥ 80%` for `src/components/` and `src/hooks/`; **0 axe violations** light & dark |

---

## 1. Test Folder Structure

All tests live inside the top-level **`tests/`** directory (mirroring `src/`):

```text
tests/
├── setup.ts                         # jest-dom, vitest-axe matchers, ResizeObserver/matchMedia mocks
├── utils/
│   └── renderWithProviders.tsx      # ThemeProvider (light/dark) + Toast.Provider + MemoryRouter helper
├── lib/
│   ├── computePosition.test.ts      # Pure geometry (all 12 placements, offset {x,y}, flip, shift, arrow)
│   ├── url.test.ts                  # URL detection, localhost/IP, scheme prefix, search builders
│   ├── fuzzy.test.ts                # Scoring order, highlight ranges, empty/no-match
│   ├── time.test.ts                 # Intl formatting, DST offsets, 12h/24h, mm:ss
│   ├── events.test.ts               # Subscribe/emit/unsubscribe, typed payloads
│   └── storage.test.ts              # LocalStorageAdapter CRUD, quota error -> in-memory fallback
├── hooks/
│   ├── usePosition.test.tsx         # Portal styles, virtual anchors, ResizeObserver, scroll cleanup
│   ├── useHotkeys.test.tsx          # Global shortcuts, ignored in input/textarea/contenteditable
│   ├── useFocusTrap.test.tsx        # Tab cycling, initialFocusRef, focus restore on unmount
│   ├── useClickOutside.test.tsx     # Inside vs outside pointer, disabled state
│   ├── useDebounce.test.tsx         # Delay batching, unmount cleanup
│   ├── useClock.test.tsx            # Fake timers second/minute updates, tab sleep drift safety
│   ├── useFocusTimer.test.tsx       # Absolute endsAt countdown, reload resume, pause/reset, complete
│   └── useTour.test.tsx             # Step nav, wait steps, effects/cleanup, targetTimeout, enabled()
├── components/
│   ├── theme-provider.test.tsx
│   ├── typography.test.tsx
│   ├── icon.test.tsx
│   ├── button.test.tsx
│   ├── kbd.test.tsx
│   ├── badge.test.tsx
│   ├── link.test.tsx
│   ├── divider.test.tsx
│   ├── status-dot.test.tsx
│   ├── spinner.test.tsx
│   ├── skeleton.test.tsx
│   ├── form-field.test.tsx
│   ├── input.test.tsx
│   ├── search-input.test.tsx
│   ├── checkbox.test.tsx
│   ├── switch.test.tsx
│   ├── segmented-control.test.tsx
│   ├── textarea.test.tsx
│   ├── select.test.tsx
│   ├── card.test.tsx
│   ├── section-header.test.tsx
│   ├── stack-grid.test.tsx
│   ├── widget-grid.test.tsx
│   ├── tabs.test.tsx
│   ├── accordion.test.tsx
│   ├── reorderable-list.test.tsx
│   ├── tooltip.test.tsx
│   ├── modal.test.tsx
│   ├── toast.test.tsx
│   ├── slide-over.test.tsx
│   ├── dropdown-menu.test.tsx
│   ├── context-menu.test.tsx
│   ├── popover.test.tsx
│   ├── tour.test.tsx
│   ├── command-palette.test.tsx
│   ├── empty-state.test.tsx
│   ├── banner.test.tsx
│   ├── error-boundary.test.tsx
│   ├── link-tile.test.tsx
│   ├── task-row.test.tsx
│   ├── clock-tile.test.tsx
│   ├── code-block.test.tsx
│   ├── table.test.tsx
│   ├── progress-bar.test.tsx
│   ├── progress-ring.test.tsx
│   # Post-v2.0 (P2):
│   ├── avatar.test.tsx
│   ├── slider.test.tsx
│   └── date-time-picker.test.tsx
└── e2e/
    ├── first-run-tour.spec.ts       # Full keyboard-only Welcome -> Widget Picker -> 11-step Tour
    ├── widgets.spec.ts              # QuickLinks CRUD+undo, QuickTasks, WorldClock, Scratchpad, TodaySummary timer
    ├── settings.spec.ts             # All 6 tabs, toggle all widgets off/on, reorder, import/export JSON
    ├── command-palette.spec.ts      # Ctrl+K open, fuzzy filter, add task, navigate Components
    ├── showcase.spec.ts             # Round-trip home <-> /#/components, search, PreviewFrame, Used-in highlight
    └── overlays-edge.spec.ts        # Tooltip, Popover, Select, DropdownMenu, ContextMenu near viewport edges
```

---

## 2. Universal Baseline Applied to Every Component Test

Every file in `tests/components/*.test.tsx` covers:
1. **Ref forwarding:** `ref.current` attaches to the expected DOM element (including every composite sub-part).
2. **ClassName & prop passthrough:** custom `className` and `data-*` attributes merge cleanly without overriding internal styles.
3. **Axe accessibility:** zero `vitest-axe` violations in **both light and dark** themes.
4. **Controlled & uncontrolled parity** (for stateful components).

---

## 3. Component-by-Component Test Cases

### Foundations
- **`theme-provider.test.tsx`:** default `system` matches `prefers-color-scheme`; live media query update; `toggleTheme` flips explicit mode & persists to `storageKey`; `scoped` updates wrapper `data-theme` without touching `<html>`; `ThemeToggle` dynamic `aria-label`, click, tooltip hint `'D'`.
- **`typography.test.tsx`:** `Heading` `as` decouples semantic tag from visual `size`, `font` default rules; `Text` `truncate` & tone attrs; `Meta` `uppercase` & `<time>` tag.
- **`icon.test.tsx`:** decorative icon sets `aria-hidden="true"`; `label` exposes `role="img"` + `aria-label`; size prop maps to width/height.

### Primitives
- **`button.test.tsx`:** all 4 variants × 2 sizes; `type="button"` default; `loading` renders `Spinner`, sets `aria-busy`, blocks clicks; `active` sets `aria-pressed`; `iconOnly` square/round geometry + `aria-label`; `asChild` renders anchor/child preserving ref & click; `disabled` blocks activation.
- **`kbd.test.tsx`:** single key child vs `keys={['Ctrl', 'K']}` grouped output; size attrs.
- **`badge.test.tsx`:** all 5 tones × 3 variants × 2 sizes.
- **`link.test.tsx`:** variants; `external` adds `target="_blank"`, `rel="noopener noreferrer"`, and screen-reader hint; `asChild` composes with RouterLink.
- **`divider.test.tsx`:** `role="separator"`, `aria-orientation`; horizontal label rendered.
- **`status-dot.test.tsx`:** tones, sizes, `pulse` class/attr, `aria-hidden` vs `label`.
- **`spinner.test.tsx`:** sizes, `role="status"` / accessible label.
- **`skeleton.test.tsx`:** `text` multi-line count, `rect`/`circle` inline dimensions, `aria-hidden="true"`.
- **`avatar.test.tsx` (P2):** image load, `onError` falls back to initials, explicit `fallback` overrides auto-initials.

### Forms
- **`form-field.test.tsx`:** auto-generated `useId` binds `<label htmlFor>` to `<input id>`; `Hint` and `Error` linked in `aria-describedby`; `invalid` sets `aria-invalid`; `required` & `optional` indicator.
- **`input.test.tsx`:** controlled/uncontrolled typing; `leading`/`trailing` slots; `invalid` & `disabled` attrs; inherits `FormField` context.
- **`search-input.test.tsx`:** `type="search"`; `kbdHint` hides when focused/filled; `clearable` clear button resets & refocuses; `submitLabel` triggers `onSubmitClick`.
- **`checkbox.test.tsx`:** native `<input type="checkbox">` inside `<label>`; Space toggles; `indeterminate` sets DOM `indeterminate` property + `data-state="indeterminate"`; `strikethroughOnCheck`; `disabled` ignores clicks.
- **`switch.test.tsx`:** `role="switch"`, `aria-checked`; Space/Enter toggle; description rendered; `disabled`.
- **`segmented-control.test.tsx`:** `role="radiogroup"` / `role="radio"` / `aria-checked`; roving tabindex; `ArrowLeft`/`ArrowRight`/`Home`/`End` skip disabled segments.
- **`textarea.test.tsx`:** `mono` styling, `invalid`, `autoResize` grows with scrollHeight up to `maxRows`.
- **`select.test.tsx`:** opens on click/ArrowDown/Enter; `Select.Search` filters options & shows `Select.Empty`; Arrow keys/Home/End/typeahead navigate; Enter selects & closes restoring focus; `Esc` closes without changing value; `disabled` item skipped; matches trigger width.
- **`slider.test.tsx` (P2):** `role="slider"`, `aria-valuemin/max/now/valuetext`; Arrows (±step), Shift+Arrow (±10×step), Home/End; `onChange` vs `onChangeEnd`; `tooltip="never"` never renders, `"active"` shows on hover/focus/drag & hides on blur, `"always"` stays visible; `formatValue` applied to tooltip & ARIA.
- **`date-time-picker.test.tsx` (P2):** calendar grid navigation; `minDate`/`maxDate` disable out-of-range days; `clearable` resets to null; `time`/`datetime` steppers; `Esc` restores focus.

### Surfaces & Layout
- **`card.test.tsx`:** composite `Header`/`Body`/`Footer`; semantic `as` prop; `variant="dashed"`; `highlighted` attr.
- **`section-header.test.tsx`:** renders `title`, mono `meta`, and `actions` slot.
- **`stack-grid.test.tsx`:** `direction`, `gap`, `align`, `justify`, `wrap`; `Grid` fixed columns vs `auto-fit` `minItemWidth`.
- **`widget-grid.test.tsx`:** empty list renders `emptyState`; weighted shortest-column balance across default 5 widgets and arbitrary subsets; column count reacts to media queries (3/2/1).
- **`tabs.test.tsx`:** `tablist`/`tab`/`tabpanel` ARIA wiring (`aria-controls`/`aria-labelledby`/`aria-selected`); horizontal & vertical arrow navigation; `Home`/`End`; `keepMounted` preserves hidden panel state.
- **`accordion.test.tsx`:** `single` collapsible true/false; `multiple` opens several; `disabled` item ignored; ArrowUp/ArrowDown/Home/End move focus between triggers.
- **`reorderable-list.test.tsx`:** move up/down updates `order` callback; top button disabled on first, bottom disabled on last; focus stays on moved button; polite live region announces new position.

### Overlays & Feedback
- **`tooltip.test.tsx`:** delayed open on hover/focus (fake timers); `aria-describedby` linked; closes on blur/mouseleave/`Esc`; `shortcut` renders `Kbd`; `disabled` suppresses; `offset: { x, y }` forwarded to `usePosition`.
- **`modal.test.tsx`:** `role="dialog"`, `aria-modal="true"`, labelled title/description; focus trap cycles Tab/Shift+Tab; `initialFocusRef`; backdrop click & `Esc` obey flags; restores focus to trigger; body scroll locked.
- **`toast.test.tsx`:** `useToast().show` enqueues; caps at `maxVisible` (3); pauses timer on hover/focus; `action` invokes callback & dismisses; `dismiss` & `dismissAll`; polite `aria-live` (`role="alert"` for urgent danger).
- **`slide-over.test.tsx`:** `side="left"` & `"right"` data attrs; shares dialog focus trap, scroll lock, `Esc`, restore focus contract.
- **`dropdown-menu.test.tsx`:** opens on click/ArrowDown; `role="menu"` / `menuitem` / `separator`; Arrow keys/Home/End/typeahead; skips disabled items; Enter/Space calls `onSelect` & closes restoring focus; `Esc` closes.
- **`context-menu.test.tsx`:** right-click opens at virtual pointer anchor coords; `Shift+F10` opens; `disabled` suppresses; menu keyboard nav matches `DropdownMenu`.
- **`popover.test.tsx`:** `aria-expanded` / `aria-haspopup="dialog"`; outside click & `Esc` close restoring focus; `modal={true}` traps focus.
- **`tour.test.tsx`:** renders `dialog`, `tooltip` (with spotlight & arrow), `floating`, and `wait` (no card UI); `enabled: () => false` filtered out & progress reflects remaining steps; `prev()` skips `wait`; `effect` runs & cleans up on exit; `show()` throws in dev on `wait`; missing target waits `targetTimeout` then sets `not-found`; Arrow/Esc keyboard nav; live-region step announcement.
- **`command-palette.test.tsx`:** combobox + listbox + `aria-activedescendant`; fuzzy filters & highlights; dynamic items; Enter executes & resets query; `Esc` closes & restores focus; announces result count; empty message.
- **`empty-state.test.tsx`:** icon, title, description, action, compact mode.
- **`banner.test.tsx`:** `info`/`success` use `role="status"`; `warning`/`danger` use `role="alert"`; `Banner.Close` invokes handler.
- **`error-boundary.test.tsx`:** catches thrown child error, displays default `EmptyState` + Retry; Retry resets; `resetKeys` auto-resets; custom fallback & `onError`.

### Data Display
- **`link-tile.test.tsx`:** Lucide icon, emoji, and first-letter fallback; domain label extracted; `openInNewTab` sets `rel="noopener noreferrer"`; `variant="add"` renders dashed button calling `onClick`; `menu` slot renders.
- **`task-row.test.tsx`:** checkbox toggles `(taskId, nextDone)`; completed shows strike-through; delete button triggers `onDelete(taskId)` & stays reachable on focus-within; `badges`/`meta` slots.
- **`clock-tile.test.tsx`:** renders label, tabular time, offset; `onRemove` button calls handler.
- **`code-block.test.tsx`:** displays title/language/code; copy button writes to clipboard mock, swaps icon, announces "Copied".
- **`table.test.tsx`:** semantic `<table>`/`<thead>`/`<tbody>`/`<th scope="col">`; `striped`, `compact`, `align`, `mono` attrs; horizontal scroll wrapper.
- **`progress-bar.test.tsx`:** `role="progressbar"`, `aria-valuenow/min/max`; `showValue` percentage; `indeterminate` omits `aria-valuenow`.
- **`progress-ring.test.tsx`:** arc `stroke-dashoffset` matches value/max; centered children rendered; accessible label.

---

## 4. `lib/` & `hooks/` Test Highlights

- **`computePosition.test.ts`:** table-driven tests across all 12 placements, `offset: { x, y }`, flip at all 4 viewport edges, shift clamping, arrow clamping inside rounded corners, `matchAnchorWidth`, zero-size anchor, floating larger than viewport.
- **`url.test.ts`:** `https://`, `http://`, bare domains, `localhost:3000`, IPv4, queries with spaces (search, not URL), `!bang` shortcuts.
- **`useFocusTimer.test.tsx`:** fake timers advance via absolute `endsAt` (survives simulated reload and tab throttling), pause stores remaining seconds, reset clears, completion fires callback once.
- **`storage.test.ts`:** read/write/remove/subscribe, corrupt JSON recovery, `QuotaExceededError` degrades to in-memory fallback.

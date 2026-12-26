# Startly v2 — Component Library API Contract & Stitch Handoff

| | |
|---|---|
| **Status** | v1.2 — lean APIs, `Indicates` JSDoc, usage examples, full Stitch handoff |
| **Source Specs** | [startly.md](./startly.md) · [architecture.md](./architecture.md) · [test-plan.md](./test-plan.md) |
| **Build Strategy** | Clean slate from scratch (old v1 `src/` UI removed; no v1 `localStorage` migration) |
| **Scope Frozen** | **P0 + P1** (v2.0) and **P2** (`Avatar`, `Slider`, `DateTimePicker`, `EditableWidgetGrid` post-v2.0). `Heatmap` and `Sparkline` removed (future backlog). |
| **Typography Locked** | Display: **Newsreader** · UI: **Inter** · Meta: **JetBrains Mono** (`@fontsource`, self-hosted) |
| **Styling & Theming** | **3-Tier W3C DTCG JSON Tokens → Style Dictionary → `tokens.css` + `_tokens.scss` aliases + `tokens.ts` + CSS `@layer` + SCSS Modules** |
| **Theme Axes (v2.0)** | `data-theme="light \| dark"` + `data-density="comfortable \| compact"` only (**no** `data-accent`, **no** `data-contrast`) |

---

## 0. Global API Conventions

1. **`React.forwardRef` everywhere.** Every component and every DOM-rendering composite sub-part uses `forwardRef` with explicit `displayName` (`TabsTrigger.displayName = 'Tabs.Trigger'`).
2. **JSDoc `Indicates` prefix rule.** Every exported interface, type, and prop uses `/** Indicates ... */`.
3. **Lean props only & never redeclare native HTML props.** Only props genuinely used by Startly or core accessibility/composition are included. Never redeclare native attributes (e.g., `aria-label`, `children`, `className`, `id`, `disabled`, `required`) on interfaces that already extend `React.*HTMLAttributes` / `React.SVGAttributes`. Only override a native prop via `Omit` when its type genuinely differs (e.g., `onChange`, `defaultValue`, `size`).
4. **Composite (compound) pattern.** Multi-part components export a namespace (`Tabs.Root`, `Tabs.List`, `Tabs.Trigger`, `Tabs.Panel`, etc.) sharing context per root.
5. **Callback naming:**
   - Text inputs (`Input`, `SearchInput`, `Textarea`): native `onChange: React.ChangeEventHandler<...>`
   - Boolean controls (`Checkbox`, `Switch`): `onCheckedChange?: (checked: boolean) => void`
   - Pickers (`SegmentedControl`, `Select`, `Tabs`, `Accordion`, `Slider`, `DateTimePicker`): `onChange?: (value: T) => void`
   - Overlays (`Modal`, `SlideOver`, `Tooltip`, `Popover`, `DropdownMenu`, `ContextMenu`, `CommandPalette`): `onOpenChange?: (open: boolean) => void`
6. **Styling & layers:** `@layer reset, tokens, base, components, utilities;`. Components use generated `$token` SCSS aliases (`var(--*)`) inside `@layer components`; never hardcode hex values or store theme colors in raw SCSS `$variables`.
7. **Component folder contract:**
   - Source: `src/components/<name>/<Name>.tsx`, `<Name>.module.scss`, `<Name>.doc.tsx`, `index.ts`
   - Tests: `tests/components/<name>.test.tsx` (complete matrix in [test-plan.md](./test-plan.md))

### Common Shared Types

```ts
/** Indicates the standard compact or medium size scale. */
type Size = 'sm' | 'md';

/** Indicates the extended size scale for larger surfaces or indicators. */
type ExtendedSize = 'sm' | 'md' | 'lg';

/** Indicates the preferred placement of a floating overlay relative to its anchor. */
type Placement =
  | 'top' | 'top-start' | 'top-end'
  | 'bottom' | 'bottom-start' | 'bottom-end'
  | 'left' | 'left-start' | 'left-end'
  | 'right' | 'right-start' | 'right-end';

/** Indicates horizontal and vertical pixel offsets applied between anchor and floating element. */
interface PositionOffset {
  /** Indicates horizontal pixel offset. @default 0 */
  x?: number;
  /** Indicates vertical pixel offset. @default 6 */
  y?: number;
}

/** Indicates a non-DOM virtual anchor used for pointer-based positioning. */
interface VirtualElement {
  /** Indicates a function returning the anchor bounding rectangle in viewport coordinates. */
  getBoundingClientRect: () => DOMRect;
}

/** Indicates either a DOM element ref or a virtual coordinate anchor. */
type AnchorRef = React.RefObject<HTMLElement | null> | VirtualElement;
```

---

## 1. Foundations (FD)

### 1.1 Design Tokens (`tokens/*.json` → Style Dictionary) — **FD-1 · P0**

- **Tier 1 (`primitives.json`):** Raw OKLCH ramps, spacing (`4..48px`), radii (`4/8/12/999px`), font families, motion durations.
- **Tier 2 (`semantic.base.json`, `semantic.light.json`, `semantic.dark.json`, `density.json`):** Semantic roles swapped by `data-theme` (`light | dark`) and `data-density` (`comfortable | compact`).
- **Tier 3 (`components.json`):** Optional component slots (`--btn-bg-primary`, `--btn-height-md`, `--card-padding`).
- **Outputs (`npm run build:tokens`):** `src/styles/generated/tokens.css` (`@layer tokens`), `_tokens.scss` (`$token: var(--token)`), `tokens.ts` (Showcase Tokens page metadata).
- **Provisional palette (finalize in Figma at G1):** Light `#F8F9FA` page / `#FFFFFF` card / `#F3F4F6` subtle / `#D9DDF0` border / `#111318` text / `#6B7280` muted / `#0B2A8A` accent / `#DC2626` live. Dark `#0E1117` page / `#161B22` card / `#1C222B` subtle / `#262D3A` border / `#E6E8EE` text / `#8B93A3` muted / `#6D8BFF` accent / `#F87171` live.

---

### 1.2 `ThemeProvider` & `ThemeToggle` — **FD-2 · P0**

```ts
/** Indicates the user-selectable theme preference. */
type ThemeMode = 'light' | 'dark' | 'system';

/** Indicates the resolved active color scheme after applying system preference. */
type ResolvedTheme = 'light' | 'dark';

/** Indicates configuration props for ThemeProvider. */
interface ThemeProviderProps {
  /** Indicates the subtree receiving theme context and attributes. */
  children: React.ReactNode;
  /** Indicates the uncontrolled initial theme mode. @default 'system' */
  defaultMode?: ThemeMode;
  /** Indicates the controlled theme mode. */
  mode?: ThemeMode;
  /** Indicates a callback fired when the theme mode changes. */
  onModeChange?: (mode: ThemeMode) => void;
  /** Indicates the storage key used to persist global mode. @default 'startly:v2:theme' */
  storageKey?: string;
  /** Indicates whether data-theme is applied to a wrapper element instead of <html>. @default false */
  scoped?: boolean;
}

/** Indicates the context value exposed by useTheme. */
interface ThemeContextValue {
  /** Indicates the active theme preference. */
  mode: ThemeMode;
  /** Indicates the effective rendered theme. */
  resolvedTheme: ResolvedTheme;
  /** Indicates a function that updates the theme preference. */
  setMode: (mode: ThemeMode) => void;
  /** Indicates a function that toggles between explicit light and dark themes. */
  toggleTheme: () => void;
}

/** Indicates configuration props for ThemeToggle, built on icon-only Button. */
interface ThemeToggleProps extends Omit<ButtonProps, 'iconOnly' | 'leftIcon' | 'rightIcon' | 'children'> {
  /** Indicates whether the shortcut tooltip ('D') is displayed. @default true */
  tooltip?: boolean;
}
```

```tsx
<ThemeProvider defaultMode="system">
  <AppHeader>
    <ThemeToggle />
  </AppHeader>
</ThemeProvider>

{/* Scoped preview inside Showcase PreviewFrame */}
<ThemeProvider scoped defaultMode="dark">
  <Button variant="primary">Dark Preview</Button>
</ThemeProvider>
```

---

### 1.3 Typography: `Heading`, `Text`, `Meta` — **FD-3 · P0**

```ts
/** Indicates configuration props for semantic headings (Newsreader / Inter). */
interface HeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
  /** Indicates the semantic HTML heading tag. @default 'h2' */
  as?: 'h1' | 'h2' | 'h3' | 'h4';
  /** Indicates the visual type scale independent of the heading tag. */
  size?: 'display' | 'xl' | 'lg' | 'md' | 'sm';
  /** Indicates the font family role. Defaults to 'display' for display/xl and 'sans' otherwise. */
  font?: 'display' | 'sans';
  /** Indicates the semantic text color tone. @default 'default' */
  tone?: 'default' | 'muted';
}

/** Indicates configuration props for body copy and UI labels. */
interface TextProps extends React.HTMLAttributes<HTMLElement> {
  /** Indicates the rendered HTML element. @default 'p' */
  as?: 'p' | 'span' | 'div' | 'label';
  /** Indicates the font size scale. @default 'base' */
  size?: 'xs' | 'sm' | 'base' | 'lg';
  /** Indicates the font weight. @default 'normal' */
  weight?: 'normal' | 'medium' | 'semibold';
  /** Indicates the semantic text color tone. @default 'default' */
  tone?: 'default' | 'muted' | 'subtle' | 'accent' | 'danger' | 'success';
  /** Indicates whether overflowing text truncates with an ellipsis. @default false */
  truncate?: boolean;
}

/** Indicates configuration props for monospace tabular metadata text. */
interface MetaProps extends React.HTMLAttributes<HTMLElement> {
  /** Indicates the rendered HTML element. @default 'span' */
  as?: 'span' | 'div' | 'time';
  /** Indicates the mono font size scale. @default 'xs' */
  size?: 'xs' | 'sm';
  /** Indicates whether text is uppercased with wide letter-spacing. @default false */
  uppercase?: boolean;
  /** Indicates the semantic text color tone. @default 'muted' */
  tone?: 'muted' | 'default' | 'subtle';
}
```

```tsx
<Meta uppercase>Thursday, Dec 25 · San Francisco</Meta>
<Heading as="h1" size="display">Good morning, Elena</Heading>
<Text size="sm" tone="muted" truncate>Saved locally in this browser</Text>
```

---

### 1.4 `Icon` — **FD-4 · P0**

```ts
/** Indicates the supported icon sizes aligned to the 4px spacing scale. */
type IconSize = 14 | 16 | 20 | 24;

/** Indicates configuration props for the Lucide icon wrapper. */
interface IconProps extends React.SVGAttributes<SVGSVGElement> {
  /** Indicates the registered Lucide icon name. */
  name: LucideIconName;
  /** Indicates the width and height in pixels. @default 16 */
  size?: IconSize;
  /** Indicates an accessible label. When omitted, the icon is aria-hidden. */
  label?: string;
}
```

```tsx
<Icon name="search" size={16} />
<Icon name="settings" size={20} label="Settings" />
```

---

## 2. Primitives (PR)

### 2.1 `Button` *(includes icon-only mode; replaces `IconButton`)* — **PR-1 · P0**

```ts
/** Indicates the visual emphasis variant of a Button. */
type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

/** Indicates base props shared by text and icon-only Buttons. */
interface ButtonBaseProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Indicates the visual emphasis variant. @default 'secondary' */
  variant?: ButtonVariant;
  /** Indicates the height and padding scale. @default 'md' */
  size?: Size;
  /** Indicates whether a loading Spinner is shown and interaction is blocked. @default false */
  loading?: boolean;
  /** Indicates pressed state for toggle-style buttons (sets aria-pressed). */
  active?: boolean;
  /** Indicates whether Button merges its props onto its single child element. @default false */
  asChild?: boolean;
}

/** Indicates props for a standard text Button with optional leading/trailing icons. */
interface TextButtonProps extends ButtonBaseProps {
  /** Indicates standard text-button mode. @default false */
  iconOnly?: false;
  /** Indicates whether the button spans the full container width. @default false */
  fullWidth?: boolean;
  /** Indicates an optional icon rendered before the label. */
  leftIcon?: React.ReactNode;
  /** Indicates an optional icon rendered after the label. */
  rightIcon?: React.ReactNode;
}

/** Indicates props for a square or round icon-only Button (inherits aria-label & children from ButtonHTMLAttributes; pass aria-label for accessibility). */
interface IconOnlyButtonProps extends ButtonBaseProps {
  /** Indicates icon-only square or round geometry. */
  iconOnly: true;
  /** Indicates corner geometry for icon-only buttons. @default 'square' */
  shape?: 'square' | 'round';
  /** Indicates leftIcon is disallowed in icon-only mode. */
  leftIcon?: never;
  /** Indicates rightIcon is disallowed in icon-only mode. */
  rightIcon?: never;
  /** Indicates fullWidth is disallowed in icon-only mode. */
  fullWidth?: never;
}

/** Indicates the discriminated props union for text and icon-only Buttons. */
type ButtonProps = TextButtonProps | IconOnlyButtonProps;
```

```tsx
<Button variant="primary" leftIcon={<Icon name="plus" />}>Add task</Button>
<Button variant="danger" loading>Resetting…</Button>
<Button iconOnly shape="round" variant="ghost" aria-label="Settings">
  <Icon name="settings" />
</Button>
<Button asChild variant="secondary">
  <a href="#/components">Components</a>
</Button>
```

---

### 2.2 `Kbd` — **PR-3 · P0**

```ts
/** Indicates configuration props for rendering keyboard shortcut keycaps. */
interface KbdProps extends React.HTMLAttributes<HTMLElement> {
  /** Indicates the visual size scale. @default 'sm' */
  size?: Size;
  /** Indicates a sequence of key labels rendered as grouped keycaps. */
  keys?: string[];
}
```

```tsx
<Kbd>/</Kbd>
<Kbd keys={['Ctrl', 'K']} />
```

---

### 2.3 `Badge` — **PR-4 · P1**

```ts
/** Indicates the semantic color tone for a Badge. */
type BadgeTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger';

/** Indicates configuration props for inline status pills, counts, and task tags. */
interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Indicates the semantic color tone. @default 'neutral' */
  tone?: BadgeTone;
  /** Indicates the surface fill style. @default 'subtle' */
  variant?: 'subtle' | 'outline' | 'solid';
  /** Indicates the visual size scale. @default 'sm' */
  size?: Size;
}
```

```tsx
<Badge tone="success">Stable</Badge>
<Badge variant="outline" tone="accent">Work</Badge>
```

---

### 2.4 `Link` — **PR-5 · P1**

```ts
/** Indicates configuration props for styled anchor links. */
interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Indicates the visual color variant. @default 'default' */
  variant?: 'default' | 'muted' | 'accent' | 'subtle';
  /** Indicates whether the link opens safely in a new tab with an external indicator. @default false */
  external?: boolean;
  /** Indicates whether props merge onto the single child element (e.g., RouterLink). @default false */
  asChild?: boolean;
}
```

```tsx
<Link href="#/components/button" variant="accent">View Button docs</Link>
<Link href="https://ark-ui.com" external>Ark UI Tour</Link>
```

---

### 2.5 `Divider` — **PR-6 · P1**

```ts
/** Indicates configuration props for structural separators. */
interface DividerProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates whether the separator runs horizontally or vertically. @default 'horizontal' */
  orientation?: 'horizontal' | 'vertical';
  /** Indicates an optional monospace label centered on a horizontal divider. */
  label?: string;
}
```

```tsx
<Divider />
<Divider label="Page sections" />
```

---

### 2.6 `StatusDot` — **PR-7 · P0**

```ts
/** Indicates the semantic color tone for a StatusDot. */
type StatusDotTone = 'live' | 'success' | 'warning' | 'danger' | 'neutral' | 'accent';

/** Indicates configuration props for a compact circular status dot. */
interface StatusDotProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Indicates the indicator color tone. @default 'live' */
  tone?: StatusDotTone;
  /** Indicates dot diameter ('sm' 6px, 'md' 8px). @default 'sm' */
  size?: 'sm' | 'md';
  /** Indicates whether a subtle pulse animation is active (off under reduced motion). @default false */
  pulse?: boolean;
  /** Indicates an accessible label. When omitted, dot is aria-hidden. */
  label?: string;
}
```

```tsx
<StatusDot tone="live" pulse label="Live time" />
<StatusDot tone="success" />
```

---

### 2.7 `Spinner` — **PR-8 · P1**

```ts
/** Indicates configuration props for an indeterminate loading spinner. */
interface SpinnerProps extends React.SVGAttributes<SVGSVGElement> {
  /** Indicates spinner diameter ('sm' 14px, 'md' 18px, 'lg' 24px). @default 'md' */
  size?: ExtendedSize;
  /** Indicates the accessible label when rendered standalone. @default 'Loading' */
  label?: string;
}
```

```tsx
<Spinner size="md" label="Loading showcase…" />
```

---

### 2.8 `Skeleton` — **PR-8 · P1**

```ts
/** Indicates configuration props for loading placeholder shapes. */
interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates the placeholder geometry. @default 'text' */
  shape?: 'text' | 'rect' | 'circle';
  /** Indicates explicit CSS width. */
  width?: number | string;
  /** Indicates explicit CSS height. */
  height?: number | string;
  /** Indicates the number of lines rendered when shape is 'text'. @default 1 */
  lines?: number;
}
```

```tsx
<Skeleton shape="text" lines={3} />
<Skeleton shape="rect" width="100%" height={120} />
```

---

### 2.9 `Avatar` — **PR-9 · P2** *(post-v2.0)*

```ts
/** Indicates configuration props for user image avatars with initials fallback. */
interface AvatarProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Indicates the image URL. Falls back to initials when missing or failed. */
  src?: string;
  /** Indicates descriptive alt text used for accessibility and fallback initials. */
  alt: string;
  /** Indicates custom fallback initials overriding auto-derived text. */
  fallback?: string;
  /** Indicates avatar diameter ('sm' 24px, 'md' 32px, 'lg' 40px). @default 'md' */
  size?: ExtendedSize;
}
```

```tsx
<Avatar src="/elena.jpg" alt="Elena Morales" size="md" />
<Avatar alt="Elena Morales" fallback="EM" />
```

---

## 3. Forms (FM)

### 3.1 `FormField` *(Composite)* — **FM-3 · P0**

```ts
/** Indicates context props for FormField.Root connecting label, control, hint, and error IDs. */
interface FormFieldRootProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates validation error state propagated to child controls. @default false */
  invalid?: boolean;
  /** Indicates whether the associated control is required. @default false */
  required?: boolean;
  /** Indicates disabled styling and propagation to child controls. @default false */
  disabled?: boolean;
}

/** Indicates props for FormField.Label bound to the field control ID. */
interface FormFieldLabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  /** Indicates whether a muted '(optional)' suffix is displayed. @default false */
  optional?: boolean;
}

/** Indicates props for FormField.Hint helper text linked via aria-describedby. */
interface FormFieldHintProps extends React.HTMLAttributes<HTMLParagraphElement> {}

/** Indicates props for FormField.Error message linked via aria-describedby. */
interface FormFieldErrorProps extends React.HTMLAttributes<HTMLParagraphElement> {}
```

```tsx
<FormField.Root invalid={Boolean(error)} required>
  <FormField.Label>Shortcut URL</FormField.Label>
  <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://github.com" />
  <FormField.Hint>Adds https:// automatically if omitted.</FormField.Hint>
  {error && <FormField.Error>{error}</FormField.Error>}
</FormField.Root>
```

---

### 3.2 `Input` — **FM-1 · P0**

```ts
/** Indicates configuration props for single-line text inputs. */
interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  /** Indicates input height and font size scale. @default 'md' */
  size?: Size;
  /** Indicates validation error state (sets aria-invalid). @default false */
  invalid?: boolean;
  /** Indicates optional content rendered inside the left edge of the input frame. */
  leading?: React.ReactNode;
  /** Indicates optional content rendered inside the right edge of the input frame. */
  trailing?: React.ReactNode;
}
```

```tsx
<Input placeholder="Add a task…" value={title} onChange={(e) => setTitle(e.target.value)} />
<Input leading={<Icon name="globe" />} trailing={<Kbd>/</Kbd>} placeholder="Enter URL…" />
```

---

### 3.3 `SearchInput` — **FM-2 · P0**

```ts
/** Indicates configuration props for search inputs with shortcut hint and optional submit button. */
interface SearchInputProps extends Omit<InputProps, 'type' | 'leading' | 'trailing'> {
  /** Indicates shortcut key text shown when empty and unfocused. */
  kbdHint?: string;
  /** Indicates whether a clear icon-only Button appears when non-empty. @default false */
  clearable?: boolean;
  /** Indicates a callback fired when the clear button is clicked. */
  onClear?: () => void;
  /** Indicates an optional inline submit Button label. */
  submitLabel?: string;
  /** Indicates a callback fired when the inline submit Button is clicked. */
  onSubmitClick?: () => void;
}
```

```tsx
<SearchInput
  value={query}
  onChange={(e) => setQuery(e.target.value)}
  placeholder="Search with Google or enter a URL…"
  kbdHint="/"
  clearable
  onClear={() => setQuery('')}
  submitLabel="Search"
  onSubmitClick={runSearch}
/>
```

---

### 3.4 `Checkbox` — **FM-4 · P0**

```ts
/** Indicates boolean or tri-state indeterminate checkbox selection. */
type CheckedState = boolean | 'indeterminate';

/** Indicates configuration props for native-backed Checkbox. */
interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'checked' | 'defaultChecked' | 'onChange' | 'size'> {
  /** Indicates controlled checked state. */
  checked?: CheckedState;
  /** Indicates uncontrolled initial checked state. @default false */
  defaultChecked?: boolean;
  /** Indicates a callback fired with the next boolean checked state. */
  onCheckedChange?: (checked: boolean) => void;
  /** Indicates validation error state (sets aria-invalid). @default false */
  invalid?: boolean;
  /** Indicates the clickable visible label. */
  label?: React.ReactNode;
  /** Indicates secondary muted text displayed beneath the label. */
  description?: React.ReactNode;
  /** Indicates whether checked label text receives line-through styling. @default false */
  strikethroughOnCheck?: boolean;
}
```

```tsx
<Checkbox
  checked={task.done}
  onCheckedChange={(done) => toggleTask(task.id, done)}
  label="Audit Lighthouse score"
  strikethroughOnCheck
/>
```

---

### 3.5 `Switch` — **FM-5 · P0**

```ts
/** Indicates configuration props for binary toggle Switch (role="switch"). */
interface SwitchProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onChange' | 'role' | 'aria-checked'> {
  /** Indicates controlled on/off state. */
  checked?: boolean;
  /** Indicates uncontrolled initial state. @default false */
  defaultChecked?: boolean;
  /** Indicates a callback fired when the switch toggles. */
  onCheckedChange?: (checked: boolean) => void;
  /** Indicates the visible label paired with the switch. */
  label?: React.ReactNode;
  /** Indicates secondary muted description text beneath the label. */
  description?: React.ReactNode;
}
```

```tsx
<Switch
  checked={openInNewTab}
  onCheckedChange={setOpenInNewTab}
  label="Open links in new tab"
  description="Applies to search results and Quick links."
/>
```

---

### 3.6 `SegmentedControl` *(Composite)* — **FM-6 · P0**

```ts
/** Indicates configuration props for SegmentedControl.Root (role="radiogroup"; inherits aria-label from HTMLAttributes). */
interface SegmentedControlRootProps<T extends string = string> extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** Indicates the controlled selected segment value. */
  value?: T;
  /** Indicates the uncontrolled initial segment value. */
  defaultValue?: T;
  /** Indicates a callback fired when selection changes. */
  onChange?: (value: T) => void;
  /** Indicates the control height scale. @default 'md' */
  size?: Size;
  /** Indicates whether all segments are disabled. @default false */
  disabled?: boolean;
}

/** Indicates configuration props for SegmentedControl.Item (role="radio"). */
interface SegmentedControlItemProps<T extends string = string> extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'value'> {
  /** Indicates the value represented by this segment. */
  value: T;
  /** Indicates an optional leading icon. */
  icon?: React.ReactNode;
}
```

```tsx
<SegmentedControl.Root value={engine} onChange={setEngine} aria-label="Search engine">
  <SegmentedControl.Item value="google">Google</SegmentedControl.Item>
  <SegmentedControl.Item value="duckduckgo">DuckDuckGo</SegmentedControl.Item>
  <SegmentedControl.Item value="github">GitHub</SegmentedControl.Item>
  <SegmentedControl.Item value="perplexity">Perplexity</SegmentedControl.Item>
</SegmentedControl.Root>
```

---

### 3.7 `Textarea` — **FM-7 · P0**

```ts
/** Indicates configuration props for multi-line text inputs. */
interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  /** Indicates validation error state (sets aria-invalid). @default false */
  invalid?: boolean;
  /** Indicates monospace font rendering (used by Scratchpad). @default false */
  mono?: boolean;
  /** Indicates automatic height expansion to fit content. @default false */
  autoResize?: boolean;
  /** Indicates maximum row count when autoResize is enabled. */
  maxRows?: number;
}
```

```tsx
<Textarea
  mono
  autoResize
  maxRows={12}
  value={note}
  onChange={(e) => setNote(e.target.value)}
  placeholder="Jot anything down…"
/>
```

---

### 3.8 `Select` *(Composite)* — **FM-8 · P1**

```ts
/** Indicates configuration props for Select.Root managing selection and dropdown state. */
interface SelectRootProps<T extends string = string> {
  /** Indicates composite Select sub-components. */
  children: React.ReactNode;
  /** Indicates the controlled selected value. */
  value?: T;
  /** Indicates the uncontrolled initial value. */
  defaultValue?: T;
  /** Indicates a callback fired when an option is selected. */
  onChange?: (value: T) => void;
  /** Indicates the controlled dropdown open state. */
  open?: boolean;
  /** Indicates the uncontrolled initial open state. @default false */
  defaultOpen?: boolean;
  /** Indicates a callback fired when dropdown open state changes. */
  onOpenChange?: (open: boolean) => void;
  /** Indicates whether the select is disabled. @default false */
  disabled?: boolean;
  /** Indicates validation error state (sets aria-invalid). @default false */
  invalid?: boolean;
  /** Indicates client-side option filtering via Select.Search. @default false */
  searchable?: boolean;
}

/** Indicates props for Select.Trigger button opening the listbox. */
interface SelectTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {}

/** Indicates props for Select.Value displaying current selection or placeholder. */
interface SelectValueProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Indicates placeholder text when no option is selected. @default 'Select…' */
  placeholder?: string;
}

/** Indicates props for Select.Positioner anchoring the dropdown (matches anchor width). */
interface SelectPositionerProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates preferred dropdown placement. @default 'bottom-start' */
  placement?: Placement;
  /** Indicates horizontal and vertical offset in pixels. @default { x: 0, y: 6 } */
  offset?: PositionOffset;
}

/** Indicates props for Select.Search filtering options inside the dropdown. */
interface SelectSearchProps extends Omit<InputProps, 'size'> {}

/** Indicates props for Select.Item option row (role="option"). */
interface SelectItemProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates the option value submitted on selection. */
  value: string;
  /** Indicates plain text used for filtering/typeahead when children are complex. */
  textValue?: string;
  /** Indicates whether selecting this option is disabled. @default false */
  disabled?: boolean;
}
```

```tsx
<Select.Root value={tz} onChange={setTz} searchable>
  <Select.Trigger aria-label="City timezone">
    <Select.Value placeholder="Choose a city…" />
  </Select.Trigger>
  <Select.Portal>
    <Select.Positioner>
      <Select.Content>
        <Select.Search placeholder="Search IANA zone…" />
        <Select.Group>
          <Select.Item value="America/New_York">New York (NYC)</Select.Item>
          <Select.Item value="Europe/London">London (LON)</Select.Item>
          <Select.Item value="Asia/Tokyo">Tokyo (TYO)</Select.Item>
        </Select.Group>
        <Select.Empty>No matching cities</Select.Empty>
      </Select.Content>
    </Select.Positioner>
  </Select.Portal>
</Select.Root>
```

---

### 3.9 `Slider` *(integrated `Tooltip`)* — **FM-9 · P2** *(post-v2.0)*

```ts
/** Indicates when the integrated Tooltip is shown over the Slider thumb. */
type SliderTooltipMode = 'never' | 'active' | 'always';

/** Indicates configuration props for a single-value accessible range Slider (inherits aria-label from HTMLAttributes). */
interface SliderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** Indicates the controlled numeric value. */
  value?: number;
  /** Indicates the uncontrolled initial numeric value. */
  defaultValue?: number;
  /** Indicates a callback fired continuously during interaction. */
  onChange?: (value: number) => void;
  /** Indicates a callback fired when interaction completes. */
  onChangeEnd?: (value: number) => void;
  /** Indicates minimum allowed value. @default 0 */
  min?: number;
  /** Indicates maximum allowed value. @default 100 */
  max?: number;
  /** Indicates increment step size. @default 1 */
  step?: number;
  /** Indicates whether interaction is disabled. @default false */
  disabled?: boolean;
  /** Indicates integrated Tooltip visibility mode ('never' | 'active' | 'always'). @default 'active' */
  tooltip?: SliderTooltipMode;
  /** Indicates Tooltip placement relative to the thumb. @default 'top' */
  tooltipPlacement?: Placement;
  /** Indicates a formatter for aria-valuetext and Tooltip readout. */
  formatValue?: (value: number) => string;
}
```

```tsx
<Slider
  value={minutes}
  onChange={setMinutes}
  min={5}
  max={90}
  step={5}
  tooltip="active"
  formatValue={(v) => `${v}m`}
  aria-label="Focus session duration"
/>
```

---

### 3.10 `DateTimePicker` — **FM-9 · P2** *(post-v2.0)*

```ts
/** Indicates configuration props for Popover-backed date/time selection. */
interface DateTimePickerProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'value' | 'defaultValue' | 'onChange'> {
  /** Indicates the controlled selected Date value. */
  value?: Date | null;
  /** Indicates the uncontrolled initial Date value. */
  defaultValue?: Date | null;
  /** Indicates a callback fired when date/time changes or clears. */
  onChange?: (date: Date | null) => void;
  /** Indicates whether date, time, or both selectors are displayed. @default 'date' */
  mode?: 'date' | 'time' | 'datetime';
  /** Indicates the earliest selectable date. */
  minDate?: Date;
  /** Indicates the latest selectable date. */
  maxDate?: Date;
  /** Indicates placeholder text when no value is set. */
  placeholder?: string;
  /** Indicates whether a clear button is displayed when set. @default false */
  clearable?: boolean;
  /** Indicates validation error state (sets aria-invalid). @default false */
  invalid?: boolean;
}
```

```tsx
<DateTimePicker value={due} onChange={setDue} mode="date" clearable placeholder="Due date" />
```

---

## 4. Surfaces & Layout (SF)

### 4.1 `Card` *(Composite)* — **SF-1 · P0**

```ts
/** Indicates configuration props for Card.Root surface container. */
interface CardRootProps extends React.HTMLAttributes<HTMLElement> {
  /** Indicates the semantic element tag. @default 'section' */
  as?: 'div' | 'section' | 'article';
  /** Indicates the surface border/fill style. @default 'default' */
  variant?: 'default' | 'subtle' | 'dashed';
  /** Indicates inner padding preset scaling with density tokens. @default 'md' */
  padding?: 'none' | 'sm' | 'md' | 'lg';
  /** Indicates a brief accent outline used by Showcase deep-links. @default false */
  highlighted?: boolean;
}

/** Indicates props for Card.Header slot. */
interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {}

/** Indicates props for Card.Body slot. */
interface CardBodyProps extends React.HTMLAttributes<HTMLDivElement> {}

/** Indicates props for Card.Footer slot. */
interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> {}
```

```tsx
<Card.Root>
  <Card.Header>
    <SectionHeader title="Quick tasks" meta="2 of 5 done" />
  </Card.Header>
  <Card.Body>
    {/* Task rows */}
  </Card.Body>
  <Card.Footer>
    <Meta>Saved locally</Meta>
  </Card.Footer>
</Card.Root>
```

---

### 4.2 `SectionHeader` — **SF-2 · P0**

```ts
/** Indicates configuration props for a header row with title left and mono meta right. */
interface SectionHeaderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Indicates the primary heading label on the left. */
  title: React.ReactNode;
  /** Indicates monospace metadata rendered on the right. */
  meta?: React.ReactNode;
  /** Indicates optional trailing action controls. */
  actions?: React.ReactNode;
}
```

```tsx
<SectionHeader
  title="World clock"
  meta="3 cities"
  actions={<Button iconOnly variant="ghost" size="sm" aria-label="Add city"><Icon name="plus" /></Button>}
/>
```

---

### 4.3 `WidgetGrid` — **SF-3 · P0**

```ts
/** Indicates a single widget item placed by weighted shortest-column layout. */
interface WidgetGridItem {
  /** Indicates the unique widget ID matching widgets/registry.ts. */
  id: string;
  /** Indicates relative vertical weight used to balance columns. */
  weight: number;
  /** Indicates the rendered widget React node. */
  node: React.ReactNode;
}

/** Indicates configuration props for the responsive weighted Home grid. */
interface WidgetGridProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates ordered visible widgets to distribute across columns. */
  items: WidgetGridItem[];
  /** Indicates fallback content rendered when items is empty. */
  emptyState?: React.ReactNode;
}
```

```tsx
<WidgetGrid
  items={visibleWidgets}
  emptyState={<EmptyState title="No widgets turned on" action={<Button onClick={openSettings}>Choose widgets</Button>} />}
/>
```

---

### 4.4 `Stack` & `Grid` — **SF-4 · P0**

```ts
/** Indicates spacing steps mapping to --space-* tokens. */
type SpaceStep = 0 | 1 | 2 | 3 | 4 | 6 | 8 | 12;

/** Indicates configuration props for flex Stack layout helper. */
interface StackProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates the flex axis direction. @default 'column' */
  direction?: 'column' | 'row';
  /** Indicates tokenized spacing between children. @default 2 */
  gap?: SpaceStep;
  /** Indicates cross-axis alignment. */
  align?: 'start' | 'center' | 'end' | 'stretch' | 'baseline';
  /** Indicates main-axis justification. */
  justify?: 'start' | 'center' | 'end' | 'between';
  /** Indicates whether items wrap onto multiple lines. @default false */
  wrap?: boolean;
}

/** Indicates configuration props for CSS Grid layout helper. */
interface GridProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates a fixed column count or responsive 'auto-fit' tracks. @default 2 */
  columns?: number | 'auto-fit';
  /** Indicates minimum track width when columns is 'auto-fit'. */
  minItemWidth?: string;
  /** Indicates tokenized gap between tracks. @default 3 */
  gap?: SpaceStep;
}
```

```tsx
<Stack direction="row" justify="between" align="center" gap={2}>
  <Meta>Saved locally</Meta>
  <Link variant="muted" href="#clear">Clear completed</Link>
</Stack>

<Grid columns={2} gap={2}>{links.map((l) => <LinkTile key={l.id} {...l} />)}</Grid>
```

---

### 4.5 `Tabs` *(Composite)* — **SF-5 · P1**

```ts
/** Indicates configuration props for Tabs.Root managing active tab state. */
interface TabsRootProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** Indicates the controlled active tab value. */
  value?: string;
  /** Indicates the uncontrolled initial tab value. */
  defaultValue?: string;
  /** Indicates a callback fired when the active tab changes. */
  onChange?: (value: string) => void;
  /** Indicates the tablist axis governing arrow-key navigation. @default 'horizontal' */
  orientation?: 'horizontal' | 'vertical';
  /** Indicates the visual active-tab indicator style. @default 'underline' */
  variant?: 'underline' | 'pill';
}

/** Indicates props for Tabs.List container (role="tablist"). */
interface TabsListProps extends React.HTMLAttributes<HTMLDivElement> {}

/** Indicates props for Tabs.Trigger button (role="tab"). */
interface TabsTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Indicates the tab identifier matched with Tabs.Panel. */
  value: string;
  /** Indicates an optional leading icon. */
  icon?: React.ReactNode;
}

/** Indicates props for Tabs.Panel region (role="tabpanel"). */
interface TabsPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates the tab identifier controlling panel visibility. */
  value: string;
  /** Indicates whether hidden panels remain mounted in the DOM. @default false */
  keepMounted?: boolean;
}
```

```tsx
<Tabs.Root defaultValue="general">
  <Tabs.List aria-label="Settings sections">
    <Tabs.Trigger value="general">General</Tabs.Trigger>
    <Tabs.Trigger value="appearance">Appearance</Tabs.Trigger>
    <Tabs.Trigger value="widgets">Widgets</Tabs.Trigger>
  </Tabs.List>
  <Tabs.Panel value="general">…</Tabs.Panel>
  <Tabs.Panel value="appearance">…</Tabs.Panel>
  <Tabs.Panel value="widgets">…</Tabs.Panel>
</Tabs.Root>
```

---

### 4.6 `Accordion` *(Composite)* — **SF-6 · P1**

```ts
/** Indicates expanded accordion value(s) for single or multiple mode. */
type AccordionValue = string | string[];

/** Indicates configuration props for Accordion.Root. */
interface AccordionRootProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** Indicates whether one or multiple items may expand simultaneously. @default 'single' */
  type?: 'single' | 'multiple';
  /** Indicates whether the expanded item can collapse in 'single' mode. @default true */
  collapsible?: boolean;
  /** Indicates controlled expanded value(s). */
  value?: AccordionValue;
  /** Indicates uncontrolled initial expanded value(s). */
  defaultValue?: AccordionValue;
  /** Indicates a callback fired when expanded state changes. */
  onChange?: (value: AccordionValue) => void;
}

/** Indicates props for Accordion.Item wrapping a trigger and content panel. */
interface AccordionItemProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates the unique item value. */
  value: string;
  /** Indicates whether toggling this item is disabled. @default false */
  disabled?: boolean;
}

/** Indicates props for Accordion.Trigger button. */
interface AccordionTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {}

/** Indicates props for Accordion.Content collapsible region. */
interface AccordionContentProps extends React.HTMLAttributes<HTMLDivElement> {}
```

```tsx
<Accordion.Root type="single" collapsible defaultValue="a11y">
  <Accordion.Item value="a11y">
    <Accordion.Trigger>Keyboard navigation</Accordion.Trigger>
    <Accordion.Content>Use ArrowUp, ArrowDown, Home, and End to move focus.</Accordion.Content>
  </Accordion.Item>
</Accordion.Root>
```

---

### 4.7 `ReorderableList` *(Composite)* — **SF-8 · P1**

```ts
/** Indicates configuration props for ReorderableList.Root (inherits aria-label & children from HTMLAttributes). */
interface ReorderableListRootProps extends React.HTMLAttributes<HTMLUListElement> {
  /** Indicates the current ordered array of item IDs. */
  order: string[];
  /** Indicates a callback fired with the updated order array. */
  onReorder: (nextOrder: string[]) => void;
}

/** Indicates props for ReorderableList.Item row (inherits DOM id from LiHTMLAttributes). */
interface ReorderableListItemProps extends React.LiHTMLAttributes<HTMLLIElement> {
  /** Indicates the unique value matching an entry in order. */
  value: string;
  /** Indicates the item name announced politely when moved. */
  label: string;
  /** Indicates whether moving this item is disabled. @default false */
  disabled?: boolean;
}

/** Indicates props for ReorderableList.Actions rendering up/down icon-only Buttons. */
interface ReorderableListActionsProps extends React.HTMLAttributes<HTMLDivElement> {}
```

```tsx
<ReorderableList.Root order={order} onReorder={setOrder} aria-label="Home widgets">
  {widgets.map((w) => (
    <ReorderableList.Item key={w.id} value={w.id} label={w.title}>
      <Switch checked={w.visible} onCheckedChange={(v) => setVisible(w.id, v)} label={w.title} />
      <ReorderableList.Actions />
    </ReorderableList.Item>
  ))}
</ReorderableList.Root>
```

---

### 4.8 `EditableWidgetGrid` — **SF-7 · P2** *(post-v2.0)*

```ts
/** Indicates saved grid coordinates and span for a widget in edit mode. */
interface EditableWidgetLayout {
  /** Indicates the widget ID. */
  id: string;
  /** Indicates zero-indexed column index. */
  column: number;
  /** Indicates vertical index inside the column. */
  order: number;
  /** Indicates column span width (1 or 2). @default 1 */
  colSpan?: 1 | 2;
}

/** Indicates configuration props for drag-and-resize WidgetGrid extension. */
interface EditableWidgetGridProps extends Omit<WidgetGridProps, 'items'> {
  /** Indicates widgets paired with saved layout metadata. */
  items: (WidgetGridItem & { layout: EditableWidgetLayout })[];
  /** Indicates whether edit affordances are active. */
  editing: boolean;
  /** Indicates a callback fired when layout changes. */
  onLayoutChange: (layouts: EditableWidgetLayout[]) => void;
}
```

```tsx
<EditableWidgetGrid items={items} editing={isEditing} onLayoutChange={saveLayouts} />
```

---

## 5. Overlays & Feedback (OV)

### 5.1 `Tooltip` *(Composite)* — **OV-1 · P0**

```ts
/** Indicates configuration props for Tooltip.Root managing delayed visibility. */
interface TooltipRootProps {
  /** Indicates Tooltip sub-components. */
  children: React.ReactNode;
  /** Indicates controlled open state. */
  open?: boolean;
  /** Indicates uncontrolled initial open state. @default false */
  defaultOpen?: boolean;
  /** Indicates a callback fired when visibility changes. */
  onOpenChange?: (open: boolean) => void;
  /** Indicates hover/focus open delay in milliseconds. @default 500 */
  delay?: number;
  /** Indicates whether the tooltip is suppressed. @default false */
  disabled?: boolean;
}

/** Indicates props for Tooltip.Trigger attaching aria-describedby and pointer/focus handlers. */
interface TooltipTriggerProps extends React.HTMLAttributes<HTMLElement> {
  /** Indicates whether handlers merge onto the single child element. @default true */
  asChild?: boolean;
}

/** Indicates props for Tooltip.Positioner configuring placement and X/Y offset. */
interface TooltipPositionerProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates preferred side relative to trigger. @default 'bottom' */
  placement?: Placement;
  /** Indicates horizontal and vertical offset in pixels. @default { x: 0, y: 6 } */
  offset?: PositionOffset;
}

/** Indicates props for Tooltip.Content bubble (role="tooltip"). */
interface TooltipContentProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates an optional shortcut hint displayed inline via Kbd. */
  shortcut?: string;
}

/** Indicates props for Tooltip.Arrow pointing to the trigger element. */
interface TooltipArrowProps extends React.HTMLAttributes<HTMLDivElement> {}
```

```tsx
<Tooltip.Root>
  <Tooltip.Trigger asChild>
    <Button iconOnly aria-label="Settings"><Icon name="settings" /></Button>
  </Tooltip.Trigger>
  <Tooltip.Portal>
    <Tooltip.Positioner placement="bottom" offset={{ x: 0, y: 8 }}>
      <Tooltip.Content shortcut="Ctrl+,">
        Settings
        <Tooltip.Arrow />
      </Tooltip.Content>
    </Tooltip.Positioner>
  </Tooltip.Portal>
</Tooltip.Root>
```

---

### 5.2 `Modal` *(Composite)* — **OV-2 · P0**

```ts
/** Indicates configuration props for Modal.Root managing dialog state and focus trap. */
interface ModalRootProps {
  /** Indicates Modal sub-components. */
  children: React.ReactNode;
  /** Indicates controlled open state. */
  open?: boolean;
  /** Indicates uncontrolled initial open state. @default false */
  defaultOpen?: boolean;
  /** Indicates a callback fired when dialog opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Indicates the element receiving initial focus upon opening. */
  initialFocusRef?: React.RefObject<HTMLElement | null>;
  /** Indicates whether clicking the backdrop closes the dialog. @default true */
  closeOnBackdropClick?: boolean;
  /** Indicates whether pressing Escape closes the dialog. @default true */
  closeOnEsc?: boolean;
}

/** Indicates props for Modal.Content panel (role="dialog" aria-modal="true"). */
interface ModalContentProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates dialog max-width preset ('sm' 400px, 'md' 520px, 'lg' 640px). @default 'md' */
  size?: ExtendedSize;
}

/** Indicates props for Modal.Title linked via aria-labelledby. */
interface ModalTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {}

/** Indicates props for Modal.Description linked via aria-describedby. */
interface ModalDescriptionProps extends React.HTMLAttributes<HTMLParagraphElement> {}

/** Indicates props for Modal.Close button dismissing the enclosing modal. */
interface ModalCloseProps extends ButtonBaseProps {}
```

```tsx
<Modal.Root open={open} onOpenChange={setOpen}>
  <Modal.Portal>
    <Modal.Backdrop />
    <Modal.Content size="sm">
      <Modal.Header>
        <Modal.Title>Add shortcut</Modal.Title>
        <Modal.Close iconOnly aria-label="Close"><Icon name="x" /></Modal.Close>
      </Modal.Header>
      <Modal.Body>{/* FormField inputs */}</Modal.Body>
      <Modal.Footer>
        <Modal.Close variant="ghost">Cancel</Modal.Close>
        <Button variant="primary">Save</Button>
      </Modal.Footer>
    </Modal.Content>
  </Modal.Portal>
</Modal.Root>
```

---

### 5.3 `Toast` *(Composite + `useToast`)* — **OV-3 · P0**

```ts
/** Indicates the semantic severity tone of a Toast notification. */
type ToastTone = 'neutral' | 'success' | 'warning' | 'danger';

/** Indicates options accepted by useToast().show(). */
interface ToastOptions {
  /** Indicates an optional custom ID used to deduplicate notifications. */
  id?: string;
  /** Indicates the primary toast message. */
  title: React.ReactNode;
  /** Indicates optional secondary detail text. */
  description?: React.ReactNode;
  /** Indicates the semantic severity tone. @default 'neutral' */
  tone?: ToastTone;
  /** Indicates auto-dismiss delay in milliseconds (0 disables auto-dismiss). @default 4000 */
  duration?: number;
  /** Indicates an optional keyboard-reachable action button (e.g., Undo). */
  action?: {
    /** Indicates the action button label. */
    label: string;
    /** Indicates the callback invoked before dismissing the toast. */
    onClick: () => void;
  };
}

/** Indicates the imperative API returned by useToast(). */
interface ToastContextValue {
  /** Indicates a function that displays a toast and returns its ID. */
  show: (options: ToastOptions) => string;
  /** Indicates a function that dismisses a toast by ID. */
  dismiss: (id: string) => void;
  /** Indicates a function that dismisses all visible toasts. */
  dismissAll: () => void;
}

/** Indicates configuration props for Toast.Provider. */
interface ToastProviderProps {
  /** Indicates the subtree allowed to enqueue toasts. */
  children: React.ReactNode;
  /** Indicates the maximum number of simultaneously visible toasts. @default 3 */
  maxVisible?: number;
}
```

```tsx
const toast = useToast();
toast.show({
  title: 'Shortcut removed',
  action: { label: 'Undo', onClick: restoreLink },
});
```

---

### 5.4 `SlideOver` *(Composite)* — **OV-4 · P1**

```ts
/** Indicates configuration props for SlideOver.Root extending Modal dialog behavior. */
interface SlideOverRootProps extends ModalRootProps {}

/** Indicates props for SlideOver.Content drawer sliding from left or right edge. */
interface SlideOverContentProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates the viewport edge the drawer slides from. @default 'right' */
  side?: 'left' | 'right';
  /** Indicates drawer width preset ('sm' 360px, 'md' 460px, 'lg' 560px). @default 'md' */
  size?: ExtendedSize;
}
```

```tsx
<SlideOver.Root open={settingsOpen} onOpenChange={setSettingsOpen}>
  <SlideOver.Portal>
    <SlideOver.Backdrop />
    <SlideOver.Content side="right" size="md">
      <SlideOver.Header>
        <SlideOver.Title>Settings</SlideOver.Title>
        <SlideOver.Close iconOnly aria-label="Close settings"><Icon name="x" /></SlideOver.Close>
      </SlideOver.Header>
      <SlideOver.Body>{/* Tabs */}</SlideOver.Body>
    </SlideOver.Content>
  </SlideOver.Portal>
</SlideOver.Root>
```

---

### 5.5 `DropdownMenu` *(Composite)* — **OV-5 · P1**

```ts
/** Indicates configuration props for DropdownMenu.Root. */
interface DropdownMenuRootProps {
  /** Indicates DropdownMenu sub-components. */
  children: React.ReactNode;
  /** Indicates controlled open state. */
  open?: boolean;
  /** Indicates uncontrolled initial open state. @default false */
  defaultOpen?: boolean;
  /** Indicates a callback fired when open state changes. */
  onOpenChange?: (open: boolean) => void;
}

/** Indicates props for DropdownMenu.Positioner configuring placement and X/Y offset. */
interface DropdownMenuPositionerProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates preferred menu placement. @default 'bottom-end' */
  placement?: Placement;
  /** Indicates horizontal and vertical pixel offset. @default { x: 0, y: 4 } */
  offset?: PositionOffset;
}

/** Indicates props for DropdownMenu.Item action entry (role="menuitem"). */
interface DropdownMenuItemProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates an optional leading icon. */
  icon?: React.ReactNode;
  /** Indicates an optional trailing shortcut hint. */
  shortcut?: string;
  /** Indicates visual emphasis tone. @default 'default' */
  tone?: 'default' | 'danger';
  /** Indicates whether selection is disabled. @default false */
  disabled?: boolean;
  /** Indicates a callback fired on click or Enter/Space activation. */
  onSelect?: () => void;
}
```

```tsx
<DropdownMenu.Root>
  <DropdownMenu.Trigger asChild>
    <Button iconOnly variant="ghost" size="sm" aria-label="Link actions">
      <Icon name="more-horizontal" />
    </Button>
  </DropdownMenu.Trigger>
  <DropdownMenu.Portal>
    <DropdownMenu.Positioner>
      <DropdownMenu.Content>
        <DropdownMenu.Item icon={<Icon name="pencil" />} onSelect={onEdit}>Edit</DropdownMenu.Item>
        <DropdownMenu.Separator />
        <DropdownMenu.Item icon={<Icon name="trash" />} tone="danger" onSelect={onDelete}>Delete</DropdownMenu.Item>
      </DropdownMenu.Content>
    </DropdownMenu.Positioner>
  </DropdownMenu.Portal>
</DropdownMenu.Root>
```

---

### 5.6 `ContextMenu` *(Composite)* — **OV-5 · P1**

```ts
/** Indicates configuration props for ContextMenu.Root using a virtual pointer anchor. */
interface ContextMenuRootProps {
  /** Indicates Trigger surface and Portal/Content sub-components. */
  children: React.ReactNode;
  /** Indicates whether right-click menu opening is disabled. @default false */
  disabled?: boolean;
  /** Indicates a callback fired when open state changes. */
  onOpenChange?: (open: boolean) => void;
}
```

```tsx
<ContextMenu.Root>
  <ContextMenu.Trigger asChild>
    <LinkTile name="GitHub" url="https://github.com" icon={{ kind: 'lucide', value: 'github' }} />
  </ContextMenu.Trigger>
  <ContextMenu.Portal>
    <ContextMenu.Positioner>
      <ContextMenu.Content>
        <ContextMenu.Item onSelect={onEdit}>Edit</ContextMenu.Item>
        <ContextMenu.Item tone="danger" onSelect={onDelete}>Delete</ContextMenu.Item>
      </ContextMenu.Content>
    </ContextMenu.Positioner>
  </ContextMenu.Portal>
</ContextMenu.Root>
```

---

### 5.7 `Popover` *(Composite)* — **OV-6 · P1**

```ts
/** Indicates configuration props for Popover.Root. */
interface PopoverRootProps {
  /** Indicates Popover sub-components. */
  children: React.ReactNode;
  /** Indicates controlled open state. */
  open?: boolean;
  /** Indicates uncontrolled initial open state. @default false */
  defaultOpen?: boolean;
  /** Indicates a callback fired when open state changes. */
  onOpenChange?: (open: boolean) => void;
  /** Indicates whether focus is trapped inside the popover. @default false */
  modal?: boolean;
}

/** Indicates props for Popover.Positioner configuring placement and X/Y offset. */
interface PopoverPositionerProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates preferred side relative to trigger. @default 'bottom-start' */
  placement?: Placement;
  /** Indicates horizontal and vertical pixel offset. @default { x: 0, y: 8 } */
  offset?: PositionOffset;
}
```

```tsx
<Popover.Root>
  <Popover.Trigger asChild>
    <Button size="sm" leftIcon={<Icon name="plus" />}>Add city</Button>
  </Popover.Trigger>
  <Popover.Portal>
    <Popover.Positioner>
      <Popover.Content>
        <Popover.Title>Choose timezone</Popover.Title>
        {/* Select searchable picker */}
      </Popover.Content>
    </Popover.Positioner>
  </Popover.Portal>
</Popover.Root>
```

---

### 5.8 `Tour` *(Composite + `useTour`)* — **OV-7 · P1**

```ts
/** Indicates the rendering mode of a Tour step. */
type TourStepType = 'tooltip' | 'dialog' | 'floating' | 'wait';

/** Indicates the lifecycle state of a Tour controller. */
type TourStatus = 'idle' | 'running' | 'completed' | 'skipped' | 'dismissed' | 'not-found';

/** Indicates a footer action button rendered by Tour.ActionTrigger. */
interface TourStepAction {
  /** Indicates the visible button text. */
  label: string;
  /** Indicates the built-in step transition invoked on click. */
  action: 'next' | 'prev' | 'skip' | 'finish';
  /** Indicates optional Button variant styling. */
  variant?: ButtonVariant;
}

/** Indicates context helpers passed into a step's effect function. */
interface TourEffectContext {
  /** Indicates a function advancing immediately to the next step. */
  next: () => void;
  /** Indicates a function displaying step UI after async work (invalid in 'wait' steps). */
  show: () => void;
  /** Indicates a function patching current step fields dynamically. */
  update: (patch: Partial<TourStep>) => void;
}

/** Indicates a single step definition in a Tour sequence. */
interface TourStep {
  /** Indicates the unique step identifier. */
  id: string;
  /** Indicates the presentation mode. */
  type: TourStepType;
  /** Indicates a predicate evaluated on start; false skips the step. */
  enabled?: () => boolean;
  /** Indicates the heading rendered in Tour.Title. */
  title?: string;
  /** Indicates body copy rendered in Tour.Description. */
  description?: string;
  /** Indicates a resolver returning the target element (required for 'tooltip'). */
  target?: () => HTMLElement | null;
  /** Indicates preferred tooltip placement. @default 'bottom' */
  placement?: Placement;
  /** Indicates horizontal and vertical offset from the spotlight. @default { x: 0, y: 12 } */
  offset?: PositionOffset;
  /** Indicates whether an arrow displays on tooltip steps. @default true */
  arrow?: boolean;
  /** Indicates whether the dimmed backdrop cutout renders. @default true */
  backdrop?: boolean;
  /** Indicates footer action buttons. */
  actions?: TourStepAction[];
  /** Indicates a setup effect run before opening, returning optional cleanup. */
  effect?: (ctx: TourEffectContext) => void | (() => void);
}

/** Indicates configuration options for useTour. */
interface UseTourOptions {
  /** Indicates ordered step definitions. */
  steps: TourStep[];
  /** Indicates whether Arrow and Escape navigation are enabled. @default true */
  keyboardNavigation?: boolean;
  /** Indicates max milliseconds to wait for missing targets. @default 3000 */
  targetTimeout?: number;
  /** Indicates a custom target scroll helper. */
  scrollToTargetFn?: (el: HTMLElement) => void;
  /** Indicates a callback invoked on step transitions. */
  onStepChange?: (info: { stepId: string; stepIndex: number }) => void;
  /** Indicates a callback invoked when tour status changes. */
  onStatusChange?: (info: { status: TourStatus }) => void;
  /** Indicates an optional persistence key storing completion state. */
  persistKey?: string;
}
```

```tsx
const tour = useTour({ steps, keyboardNavigation: true });

<Tour.Root tour={tour}>
  <Tour.Backdrop />
  <Tour.Spotlight />
  <Tour.Positioner>
    <Tour.Content>
      <Tour.Arrow><Tour.ArrowTip /></Tour.Arrow>
      <Tour.CloseTrigger />
      <Tour.Title />
      <Tour.Description />
      <Tour.ProgressText />
      <Tour.Actions>
        <Tour.ActionTrigger />
      </Tour.Actions>
    </Tour.Content>
  </Tour.Positioner>
</Tour.Root>
```

---

### 5.9 `CommandPalette` *(Composite)* — **OV-8 · P1**

```ts
/** Indicates configuration props for CommandPalette.Root. */
interface CommandPaletteRootProps {
  /** Indicates CommandPalette sub-components. */
  children: React.ReactNode;
  /** Indicates controlled open state. */
  open: boolean;
  /** Indicates a callback fired when open state changes (query resets on close). */
  onOpenChange: (open: boolean) => void;
  /** Indicates controlled search query text. */
  query?: string;
  /** Indicates a callback fired when the query text updates. */
  onQueryChange?: (query: string) => void;
}

/** Indicates props for CommandPalette.Group heading container. */
interface CommandPaletteGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates visible heading label for the command group. */
  heading: React.ReactNode;
}

/** Indicates props for CommandPalette.Item row (role="option"). */
interface CommandPaletteItemProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates unique command identifier. */
  value: string;
  /** Indicates extra search keywords used by fuzzy matching. */
  keywords?: string[];
  /** Indicates an optional leading icon. */
  icon?: React.ReactNode;
  /** Indicates optional trailing shortcut key labels. */
  shortcut?: string[];
  /** Indicates whether selection is disabled. @default false */
  disabled?: boolean;
  /** Indicates a callback fired when selected via click or Enter. */
  onSelect?: () => void;
}
```

```tsx
<CommandPalette.Root open={open} onOpenChange={setOpen}>
  <CommandPalette.Backdrop />
  <CommandPalette.Content>
    <CommandPalette.Input placeholder="Type a command or search…" />
    <CommandPalette.List>
      <CommandPalette.Group heading="Actions">
        <CommandPalette.Item value="theme" shortcut={['D']} onSelect={toggleTheme}>
          Toggle light/dark theme
        </CommandPalette.Item>
      </CommandPalette.Group>
      <CommandPalette.Empty>No results found.</CommandPalette.Empty>
    </CommandPalette.List>
  </CommandPalette.Content>
</CommandPalette.Root>
```

---

### 5.10 `EmptyState` — **OV-9 · P1**

```ts
/** Indicates configuration props for zero-data or fallback blocks. */
interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates an optional leading icon element. */
  icon?: React.ReactNode;
  /** Indicates the primary empty-state heading. */
  title: React.ReactNode;
  /** Indicates optional explanatory copy. */
  description?: React.ReactNode;
  /** Indicates an optional primary action button. */
  action?: React.ReactNode;
  /** Indicates reduced padding for use inside widget cards. @default false */
  compact?: boolean;
}
```

```tsx
<EmptyState
  icon={<Icon name="layout-grid" size={24} />}
  title="No widgets turned on"
  description="Turn widgets back on anytime in Settings."
  action={<Button variant="primary" onClick={openWidgets}>Choose widgets</Button>}
/>
```

---

### 5.11 `Banner` *(Composite)* — **OV-9 · P1**

```ts
/** Indicates the semantic tone of an inline Banner callout. */
type BannerTone = 'info' | 'success' | 'warning' | 'danger';

/** Indicates configuration props for Banner.Root. */
interface BannerRootProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates visual severity and ARIA role ('status' vs 'alert'). @default 'info' */
  tone?: BannerTone;
}

/** Indicates props for Banner.Close dismiss button. */
interface BannerCloseProps extends ButtonBaseProps {}
```

```tsx
<Banner.Root tone="warning">
  <Banner.Icon />
  <Banner.Content>
    <Banner.Title>Storage unavailable</Banner.Title>
    <Banner.Description>Changes are kept in memory for this session.</Banner.Description>
  </Banner.Content>
  <Banner.Close iconOnly aria-label="Dismiss"><Icon name="x" /></Banner.Close>
</Banner.Root>
```

---

### 5.12 `ErrorBoundary` — **OV-10 · P1**

```ts
/** Indicates error context passed to a custom ErrorBoundary fallback renderer. */
interface ErrorBoundaryFallbackContext {
  /** Indicates the caught runtime error. */
  error: Error;
  /** Indicates a function clearing the error and retrying render. */
  reset: () => void;
}

/** Indicates configuration props for ErrorBoundary widget isolation. */
interface ErrorBoundaryProps {
  /** Indicates the protected child subtree. */
  children: React.ReactNode;
  /** Indicates fallback UI or render function overriding default EmptyState. */
  fallback?: React.ReactNode | ((ctx: ErrorBoundaryFallbackContext) => React.ReactNode);
  /** Indicates an optional error reporting callback. */
  onError?: (error: Error, info: React.ErrorInfo) => void;
  /** Indicates keys that auto-reset the boundary when changed. */
  resetKeys?: unknown[];
}
```

```tsx
<ErrorBoundary resetKeys={[widget.id]}>
  <widget.Component />
</ErrorBoundary>
```

---

## 6. Data Display (DD)

> `Heatmap` and `Sparkline` are removed from v2 scope (future backlog).

### 6.1 `LinkTile` — **DD-1 · P0**

```ts
/** Indicates the icon definition rendered inside a LinkTile. */
interface LinkTileIcon {
  /** Indicates whether the icon is a bundled Lucide icon or emoji character. */
  kind: 'lucide' | 'emoji';
  /** Indicates the icon name or emoji glyph (falls back to first letter). */
  value: string;
}

/** Indicates configuration props for a pinned shortcut tile (inherits className & standard attributes from HTMLAttributes). */
interface LinkTileProps extends React.HTMLAttributes<HTMLElement> {
  /** Indicates the display name of the shortcut. */
  name: string;
  /** Indicates the target URL. */
  url: string;
  /** Indicates the icon definition rendered in the tile box. */
  icon: LinkTileIcon;
  /** Indicates whether the link opens in a new tab. @default false */
  openInNewTab?: boolean;
  /** Indicates an optional trailing menu slot (DropdownMenu). */
  menu?: React.ReactNode;
  /** Indicates standard link tile or dashed 'add' button tile. @default 'default' */
  variant?: 'default' | 'add';
}
```

```tsx
<LinkTile name="GitHub" url="https://github.com" icon={{ kind: 'lucide', value: 'github' }} openInNewTab />
<LinkTile variant="add" name="Add shortcut" url="" icon={{ kind: 'lucide', value: 'plus' }} onClick={openAddModal} />
```

---

### 6.2 `TaskRow` — **DD-2 · P0**

```ts
/** Indicates configuration props for a single task list row (inherits DOM id from HTMLAttributes). */
interface TaskRowProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates the unique task identifier passed to toggle/delete callbacks. */
  taskId: string;
  /** Indicates the task title text. */
  title: string;
  /** Indicates whether the task is completed. */
  done: boolean;
  /** Indicates a callback fired when completion toggles. */
  onToggle: (taskId: string, nextDone: boolean) => void;
  /** Indicates an optional callback showing the delete icon-only Button. */
  onDelete?: (taskId: string) => void;
  /** Indicates an optional slot for future Badge tags. */
  badges?: React.ReactNode;
  /** Indicates an optional trailing monospace metadata slot. */
  meta?: React.ReactNode;
}
```

```tsx
<TaskRow taskId={task.id} title={task.title} done={task.done} onToggle={toggle} onDelete={remove} />
```

---

### 6.3 `ClockTile` — **DD-3 · P0**

```ts
/** Indicates configuration props for a world clock timezone tile. */
interface ClockTileProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates the short city code or label (e.g., 'NYC'). */
  label: string;
  /** Indicates the formatted tabular time string. */
  time: string;
  /** Indicates an optional relative offset label (e.g., '+3h'). */
  offset?: string;
  /** Indicates an optional callback rendering a remove icon-only Button. */
  onRemove?: () => void;
}
```

```tsx
<ClockTile label="NYC" time="09:27 AM" offset="-3h" onRemove={() => removeCity('nyc')} />
```

---

### 6.4 `CodeBlock` — **DD-4 · P0**

```ts
/** Indicates supported syntax label values for CodeBlock. */
type CodeLanguage = 'tsx' | 'ts' | 'scss' | 'css' | 'json' | 'bash';

/** Indicates configuration props for formatted read-only code snippets. */
interface CodeBlockProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates the raw source code string. */
  code: string;
  /** Indicates the language label. @default 'tsx' */
  language?: CodeLanguage;
  /** Indicates an optional filename title in the header. */
  title?: string;
  /** Indicates whether the copy-to-clipboard Button is rendered. @default true */
  copyable?: boolean;
}
```

```tsx
<CodeBlock title="Button.tsx" language="tsx" code={buttonExampleSource} />
```

---

### 6.5 `Table` *(Composite)* — **DD-5 · P1**

```ts
/** Indicates configuration props for Table.Root scrollable semantic table. */
interface TableRootProps extends React.TableHTMLAttributes<HTMLTableElement> {
  /** Indicates alternating subtle row striping. @default false */
  striped?: boolean;
  /** Indicates tighter vertical cell padding. @default false */
  compact?: boolean;
}

/** Indicates props for Table.Head header cell (<th>). */
interface TableHeadProps extends React.ThHTMLAttributes<HTMLTableCellElement> {
  /** Indicates horizontal text alignment. @default 'left' */
  align?: 'left' | 'center' | 'right';
}

/** Indicates props for Table.Cell data cell (<td>). */
interface TableCellProps extends React.TdHTMLAttributes<HTMLTableCellElement> {
  /** Indicates horizontal text alignment. @default 'left' */
  align?: 'left' | 'center' | 'right';
  /** Indicates monospace font styling for types/defaults. @default false */
  mono?: boolean;
}
```

```tsx
<Table.Root striped>
  <Table.Header>
    <Table.Row>
      <Table.Head>Prop</Table.Head>
      <Table.Head>Type</Table.Head>
      <Table.Head>Default</Table.Head>
    </Table.Row>
  </Table.Header>
  <Table.Body>
    <Table.Row>
      <Table.Cell mono>variant</Table.Cell>
      <Table.Cell mono>'primary' | 'secondary'</Table.Cell>
      <Table.Cell mono>'secondary'</Table.Cell>
    </Table.Row>
  </Table.Body>
</Table.Root>
```

---

### 6.6 `ProgressBar` — **DD-6 · P1**

```ts
/** Indicates configuration props for a linear progress indicator. */
interface ProgressBarProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates current progress value between 0 and max. */
  value: number;
  /** Indicates the upper bound representing 100%. @default 100 */
  max?: number;
  /** Indicates the accessible name describing the progressing task. */
  label?: string;
  /** Indicates whether a monospace percentage readout is displayed. @default false */
  showValue?: boolean;
  /** Indicates the fill color tone. @default 'accent' */
  tone?: 'accent' | 'success' | 'warning' | 'danger';
  /** Indicates indeterminate animated state. @default false */
  indeterminate?: boolean;
}
```

```tsx
<ProgressBar value={2} max={5} label="Tasks completed" showValue />
```

---

### 6.7 `ProgressRing` — **DD-6 · P1**

```ts
/** Indicates configuration props for a circular SVG progress ring (inherits children from HTMLAttributes). */
interface ProgressRingProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates current progress value between 0 and max. */
  value: number;
  /** Indicates the upper bound representing a full ring. @default 100 */
  max?: number;
  /** Indicates outer diameter in pixels. @default 96 */
  size?: number;
  /** Indicates SVG stroke thickness in pixels. @default 6 */
  strokeWidth?: number;
  /** Indicates the active arc color tone. @default 'accent' */
  tone?: 'accent' | 'success' | 'warning';
  /** Indicates a coarse-grained accessible label (never update every second). */
  label?: string;
}
```

```tsx
<ProgressRing value={elapsed} max={planned} size={112} label="Focus timer">
  <Meta size="sm">24:59</Meta>
</ProgressRing>
```

---

## 7. Positioning Engine (`lib/position` & `usePosition`)

```ts
/** Indicates configuration options for pure computePosition calculations. */
interface PositionOptions {
  /** Indicates preferred side and alignment relative to the anchor. @default 'bottom' */
  placement?: Placement;
  /** Indicates horizontal (x) and vertical (y) pixel offsets. @default { x: 0, y: 6 } */
  offset?: PositionOffset;
  /** Indicates whether the overlay flips sides when overflowing the boundary. @default true */
  flip?: boolean;
  /** Indicates whether the overlay shifts along the cross axis to stay visible. @default true */
  shift?: boolean;
  /** Indicates minimum boundary clearance in pixels. @default 8 */
  padding?: number;
  /** Indicates arrow square size in pixels (0 disables arrow math). @default 0 */
  arrowSize?: number;
  /** Indicates minimum distance keeping arrow away from rounded corners. @default 8 */
  arrowPadding?: number;
  /** Indicates whether floating width matches anchor width. @default false */
  matchAnchorWidth?: boolean;
  /** Indicates viewport or custom clipping rectangle. @default 'viewport' */
  boundary?: 'viewport' | DOMRect;
}

/** Indicates computed arrow coordinates relative to the floating element. */
interface ComputedArrowPosition {
  /** Indicates horizontal offset in pixels (top/bottom placements). */
  x?: number;
  /** Indicates vertical offset in pixels (left/right placements). */
  y?: number;
  /** Indicates which edge of the floating box holds the arrow. */
  side: 'top' | 'bottom' | 'left' | 'right';
}

/** Indicates pure geometry output returned by computePosition. */
interface ComputedPosition {
  /** Indicates final viewport X coordinate in pixels. */
  x: number;
  /** Indicates final viewport Y coordinate in pixels. */
  y: number;
  /** Indicates final resolved placement after flip/shift. */
  placement: Placement;
  /** Indicates optional arrow placement coordinates. */
  arrow?: ComputedArrowPosition;
}
```

```ts
const pos = usePosition({
  anchor: triggerRef,
  floatingRef: contentRef,
  open,
  options: { placement: 'bottom-end', offset: { x: 0, y: 8 }, arrowSize: 8 },
});
```

---

## 8. Complete Stitch / Figma Handoff Context (Step 2 / Gate G1)

Paste this entire block into Stitch when generating screens so **every page, state, breakpoint, and interaction** is designed consistently.

```text
PRODUCT: Startly v2 — "Editorial utility" browser start page + self-built component library showcase.

VISUAL SYSTEM:
- Aesthetic: Flat, crisp, architectural. White cards (#FFFFFF) in Light / Slate cards (#161B22) in Dark.
  1px solid borders (#D9DDF0 light / #262D3A dark). Deep-blue accent (#0B2A8A light / #6D8BFF dark).
  NO glassmorphism, NO gradients, NO heavy drop shadows.
- Typography (self-hosted):
  • Display / Greeting / Page titles: Newsreader (serif)
  • UI / Controls / Body: Inter (sans)
  • Meta / Date line / Clock / Counts / Kbd / Code: JetBrains Mono (mono, tabular numerals)
- Spacing scale: 4, 8, 12, 16, 24, 32, 48 px.
- Radii: xs=4px (Kbd), sm=8px (controls), card=12px (cards/modals), pill=999px (ClockPill, badges).
- Theme axes ONLY:
  • data-theme: light | dark
  • data-density: comfortable | compact (NO accent picker, NO high-contrast theme).
- Strict component naming (NO Chip, NO Tag, NO DashboardLayout, NO IconButton, NO Heatmap, NO Sparkline):
  Button (text + iconOnly square/round; primary/secondary/ghost/danger), Kbd, Badge, Link,
  Divider, StatusDot, Spinner, Skeleton, Avatar (P2), FormField, Input, SearchInput, Checkbox,
  Switch, SegmentedControl, Textarea, Select (searchable), Slider (P2, tooltip), DateTimePicker (P2),
  Card (Header/Body/Footer), SectionHeader, WidgetGrid, Tabs, Accordion, ReorderableList,
  Tooltip, Modal, Toast (stack max 3), SlideOver, DropdownMenu, ContextMenu, Popover, Tour,
  CommandPalette, EmptyState, Banner, LinkTile, TaskRow, ClockTile, CodeBlock, Table,
  ProgressBar, ProgressRing.

=====================================================================
PAGES, STATES & INTERACTIONS TO GENERATE (EACH IN LIGHT AND DARK)
=====================================================================

1. HOME PAGE (/ # /)
   Viewports: Desktop (1440px, 3-col), Tablet (768px, 2-col), Mobile (390px, 1-col).
   Header (AppHeader — always visible):
     [Logo]   [● 06:27 PM ClockPill*]  [Components btn]  [ThemeToggle]  [Settings icon-only btn]
     *ClockPill, GreetingSection, SearchSection are optional toggles.
   Default Layout:
     • Mono date line: "THURSDAY, DEC 25 · SAN FRANCISCO"
     • Newsreader greeting: "Good morning, Elena"
     • Search engine SegmentedControl (Google | DuckDuckGo | GitHub | Perplexity) + "Press / to focus"
     • SearchInput with leading search icon, Kbd '/', clear button when filled, primary Search button
     • Weighted 3-col WidgetGrid:
       - Col 1 (w=3): QuickLinks card (2-col grid of LinkTiles with icon tile + name + domain + hover/focus '⋯' btn + dashed '+ Add shortcut' tile)
       - Col 2 (w=3): QuickTasks card (inline Input + Add btn, TaskRows with Checkbox/strikethrough/hover delete btn, footer 'Saved locally' + 'Clear completed' link)
       - Col 3 (stacked): WorldClock (3–4 ClockTiles NYC/LON/TYO + '+ Add city' Popover trigger),
         TodaySummary (2 stats: Tasks done & Focus time + ProgressRing inline focus timer 15/25/50m SegmentedControl + Start/Pause/Reset),
         Scratchpad (mono Textarea + 'Auto-saved' meta)
   Required Home States:
     a) Default populated (all 5 cards + all 3 sections on)
     b) Compact density mode (data-density="compact")
     c) Subset enabled (only QuickTasks + Scratchpad balanced cleanly)
     d) Empty home — all 5 cards off (EmptyState "No widgets turned on" + "Choose widgets" primary CTA)
     e) Minimal header-only — all 5 cards + all 3 sections off
     f) Empty QuickLinks (offers "Add your first shortcut")
     g) Empty QuickTasks + inline validation error ("Enter a task title")
     h) TodaySummary states: idle ("No focus time yet"), running timer (ring active, Pause + Reset), completed (filled ring + Toast)
     i) Widget ErrorBoundary fallback (compact EmptyState + "Retry" button)
     j) Storage unavailable Banner (warning tone above grid)
     k) "Used in Startly" highlight state (brief accent outline on target card/section)

2. FIRST-RUN ONBOARDING FLOW
   a) Welcome Modal: optional name Input + Theme mode SegmentedControl (Light / Dark / System) + Next / Skip
   b) Widget Picker Modal: checklist of 5 cards + 3 page sections with Checkbox, title, one-line description + Back / Get started
   c) Transitions directly into populated Home + auto-start Tour

3. FEATURE TOUR (11-step Home script — show each visual type)
   a) Dialog step (Step 1 Welcome / Step 11 You're all set — centered card, dimmed backdrop, progress, Skip/Start/Finish)
   b) Tooltip step with Spotlight cutout + Arrow (anchored to Search, QuickLinks, Settings, ThemeToggle, Components)
   c) Wait step state (Spotlight stays clickable, e.g., user focuses Search input or adds a task; Next button still available)
   d) Floating step (Step 10 Command palette — fixed corner card, no spotlight target)
   e) Mobile Tour (< 640px): bottom sheet card + Spotlight cutout above

4. COMMAND PALETTE (Ctrl/Cmd+K)
   a) Empty query showing grouped commands (Navigate, Tasks, Actions) with icons + Kbd shortcuts
   b) Filtered fuzzy results with highlighted matched characters + active keyboard row
   c) Dynamic "Add task: <query>" entry
   d) No results empty state

5. SETTINGS SLIDE-OVER (right drawer, 460px desktop / full width mobile)
   Tabs (horizontal underline Tabs.List):
     a) General: Name Input, City Input, Clock 12h/24h SegmentedControl, Default engine Select, Open-in-new-tab Switch
     b) Appearance: Theme mode SegmentedControl (Light/Dark/System), Density SegmentedControl (Comfortable/Compact)
     c) Widgets: ReorderableList of 5 cards (Switch + title + description + move-up/down icon buttons) + Divider "Page sections" + 3 Switches + "Reset to defaults" danger Button
     d) Data: Export JSON Button, Import JSON drop/file Button (show error Banner state), Reset all data danger Button -> Confirmation Modal
     e) Shortcuts: clean Table of global shortcuts with Kbd keycaps
     f) About: version, description, "Replay tour" Button, "View Components" Link

6. MODALS, MENUS, POPOVERS & TOASTS
   a) Add/Edit Shortcut Modal (FormField Name, URL with inline validation error, Lucide/Emoji icon picker, Cancel/Save)
   b) Confirmation Modal (Reset widgets / Reset all data — danger primary button)
   c) LinkTile DropdownMenu ('⋯') & ContextMenu (right-click): Edit, Divider, Delete (danger tone)
   d) WorldClock Add-City Popover with searchable Select dropdown
   e) Toast Stack (bottom-right, max 3 visible): Neutral Undo ("Shortcut removed" + Undo btn), Success ("Focus session complete"), Warning, Danger

7. COMPONENTS SHOWCASE (/#/components)
   Header: [← Back to Startly]   [SearchInput Ctrl+K]   [ThemeToggle]
   3-Column layout: Collapsible Left Sidebar (categories + active indicator + collapse btn) | Center Content | Right "On this page" TOC (<1100px hidden; <900px sidebar opens in left SlideOver)
   a) Showcase Overview: intro, metric cards (Components, Tests, A11y), category grid, search
   b) Component Doc Page (Button as full sample): header + Status Badge, PreviewFrame (Light/Dark scoped toggle + Mobile/Tablet/Desktop width presets), Playground controls, Variants & States matrix, CodeBlock (with copy state), Props Table, Accessibility notes, "Used in Startly" links, TestBadge, Prev/Next footer
   c) Tour Docs Page: interactive demo trigger + step-type examples
   d) Positioning Docs Page (Hooks): draggable anchor playground showing offset {x,y}, flip, shift, arrow
   e) Tokens Foundation Page: color swatches (light/dark), typography specimens, spacing/radius scales
   f) Mobile Showcase: menu button opening left SlideOver navigation

8. COMPONENT LIBRARY MATRIX SHEET (for Figma component set creation)
   Show EVERY variant & interactive state (default, hover, active, focus-visible 2px accent ring, disabled, invalid, loading, checked/indeterminate, open/closed) for:
   Button (text + iconOnly), Kbd, Badge, Link, Divider, StatusDot, Spinner, Skeleton,
   Input, SearchInput, FormField, Checkbox, Switch, SegmentedControl, Textarea, Select,
   Card, SectionHeader, Tabs, Accordion, ReorderableList,
   Tooltip, Modal, SlideOver, DropdownMenu, ContextMenu, Popover, Toast, Banner, EmptyState,
   LinkTile, TaskRow, ClockTile, CodeBlock, Table, ProgressBar, ProgressRing,
   plus P2 specs: Avatar, Slider (tooltip never/active/always), DateTimePicker.

CONVENTIONS:
- Frame names: `<Screen>/<StateOrViewport>/<Theme>` (e.g., `Home/Desktop/Light`, `Settings/Widgets/Dark`).
- Figma Variables map 1:1 to semantic CSS tokens (`bg/page`, `bg/card`, `border/default`, `accent/default`, etc.).
- Keyboard focus state ALWAYS visible as a 2px solid accent ring with 2px offset.
```

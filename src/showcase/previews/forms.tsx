import { useState } from 'react';
import {
  Checkbox,
  DateTimePicker,
  FormField,
  Input,
  SearchInput,
  SegmentedControl,
  Select,
  Stack,
  Switch,
  Text,
  Textarea,
} from '@/components';
import type { ComponentPreviewEntry } from './types';

function SearchInputPreview() {
  const [val, setVal] = useState('react hooks');
  return (
    <Stack gap={2} style={{ maxWidth: 420 }}>
      <SearchInput
        aria-label="Demo search"
        placeholder="Search or enter a URL…"
        value={val}
        onChange={(e) => setVal(e.target.value)}
        kbdHint="/"
        clearable
        onClear={() => setVal('')}
        submitLabel="Search"
      />
      <Text size="xs" tone="muted">
        Query: {val || '(empty)'}
      </Text>
    </Stack>
  );
}

function CheckboxPreview() {
  const [a, setA] = useState(true);
  const [b, setB] = useState(false);
  return (
    <Stack gap={3}>
      <Checkbox
        checked={a}
        onCheckedChange={setA}
        label="Quick links"
        description="Pin your favorite sites in a compact grid."
      />
      <Checkbox
        checked={b}
        onCheckedChange={setB}
        label="Strike through when checked"
        strikethroughOnCheck
      />
      <Checkbox checked={false} onCheckedChange={() => undefined} disabled label="Disabled option" />
    </Stack>
  );
}

function SwitchPreview() {
  const [newTab, setNewTab] = useState(true);
  const [clockPill, setClockPill] = useState(true);
  return (
    <Stack gap={3}>
      <Switch
        checked={newTab}
        onCheckedChange={setNewTab}
        label="Open links in new tab"
        description="Applies to search results and Quick links."
      />
      <Switch checked={clockPill} onCheckedChange={setClockPill} label="Show live clock pill" />
      <Switch checked={false} disabled label="Disabled switch" />
    </Stack>
  );
}

function SegmentedPreview() {
  const [engine, setEngine] = useState('google');
  return (
    <Stack gap={3} align="start">
      <SegmentedControl.Root aria-label="Search engine demo" value={engine} onChange={setEngine}>
        <SegmentedControl.Item value="google">Google</SegmentedControl.Item>
        <SegmentedControl.Item value="duckduckgo">DuckDuckGo</SegmentedControl.Item>
        <SegmentedControl.Item value="github">GitHub</SegmentedControl.Item>
        <SegmentedControl.Item value="perplexity">Perplexity</SegmentedControl.Item>
      </SegmentedControl.Root>
      <Text size="xs" tone="muted">
        Selected: {engine}
      </Text>
    </Stack>
  );
}

const CITY_LABELS: Record<string, string> = {
  'America/New_York': 'New York',
  'Europe/London': 'London',
  'Asia/Tokyo': 'Tokyo',
  'Asia/Kolkata': 'Kolkata',
};

function SelectPreview() {
  const [city, setCity] = useState('America/New_York');
  return (
    <Stack gap={2} style={{ maxWidth: 280 }}>
      <Select.Root value={city} onChange={setCity} searchable>
        <Select.Trigger aria-label="Timezone">
          <Select.Value placeholder="Choose a city…">{CITY_LABELS[city]}</Select.Value>
        </Select.Trigger>
        <Select.Portal>
          <Select.Positioner>
            <Select.Content>
              <Select.Search placeholder="Search timezone…" />
              <Select.Item value="America/New_York">New York</Select.Item>
              <Select.Item value="Europe/London">London</Select.Item>
              <Select.Item value="Asia/Tokyo">Tokyo</Select.Item>
              <Select.Item value="Asia/Kolkata">Kolkata</Select.Item>
              <Select.Empty>No matching cities</Select.Empty>
            </Select.Content>
          </Select.Positioner>
        </Select.Portal>
      </Select.Root>
      <Text size="xs" tone="muted">
        Selected zone: {city}
      </Text>
    </Stack>
  );
}

function DateTimePickerPreview() {
  const [value, setValue] = useState(() => new Date(2026, 11, 27, 19, 30));
  return (
    <Stack gap={2} style={{ maxWidth: 420 }}>
      <DateTimePicker value={value} onChange={setValue} clockFormat="12h" />
      <Text size="xs" tone="muted">
        Selected: {value.toLocaleString()}
      </Text>
    </Stack>
  );
}

export const formPreviews: Record<string, ComponentPreviewEntry> = {
  'form-field': {
    render: () => (
      <Stack gap={4} style={{ maxWidth: 360 }}>
        <FormField.Root required>
          <FormField.Label>Shortcut URL</FormField.Label>
          <Input placeholder="https://linear.app" />
          <FormField.Hint>Adds https:// automatically if omitted.</FormField.Hint>
        </FormField.Root>
        <FormField.Root invalid>
          <FormField.Label>Display name</FormField.Label>
          <Input defaultValue="" placeholder="Elena" />
          <FormField.Error>Enter a valid name before saving.</FormField.Error>
        </FormField.Root>
      </Stack>
    ),
    code: `<FormField.Root required invalid={Boolean(error)}>
  <FormField.Label>URL</FormField.Label>
  <Input placeholder="https://linear.app" />
  <FormField.Hint>Adds https:// automatically.</FormField.Hint>
  {error ? <FormField.Error>{error}</FormField.Error> : null}
</FormField.Root>`,
    a11y: [
      'Auto-generates and links `id`, `htmlFor`, and `aria-describedby` across label, hint, and error.',
      'Propagates `invalid` and `disabled` state via context to nested form controls.',
    ],
  },
  input: {
    render: () => (
      <Stack gap={3} style={{ maxWidth: 360 }}>
        <Input size="sm" aria-label="Small input" placeholder="Small input" />
        <Input size="md" aria-label="Default input" placeholder="Default input" />
        <Input invalid aria-label="Invalid input" defaultValue="not-a-url" />
        <Input disabled aria-label="Disabled input" defaultValue="Disabled value" />
      </Stack>
    ),
    code: `<Input size="md" placeholder="Add a task…" />
<Input invalid aria-invalid placeholder="Fix URL" />`,
    a11y: [
      'Inherits native `InputHTMLAttributes` and forwards refs directly to `<input>`.',
      'Sets `aria-invalid` and focus-ring styles on validation errors.',
    ],
  },
  'search-input': {
    render: () => <SearchInputPreview />,
    code: `<SearchInput
  placeholder="Search or enter a URL…"
  value={query}
  onChange={(e) => setQuery(e.target.value)}
  kbdHint="/"
  clearable
  onClear={() => setQuery('')}
/>`,
    a11y: [
      'Uses `type="search"` with an accessible clear button when text is present.',
      'Supports controlled and uncontrolled value resets smoothly.',
    ],
  },
  checkbox: {
    render: () => <CheckboxPreview />,
    code: `<Checkbox
  checked={checked}
  onCheckedChange={setChecked}
  label="Quick links"
  description="Pin your favorite sites."
/>`,
    a11y: [
      'Wraps a real native `<input type="checkbox">` for keyboard Space activation and form support.',
      'Associates optional description copy via `aria-describedby`.',
    ],
  },
  switch: {
    render: () => <SwitchPreview />,
    code: `<Switch
  checked={enabled}
  onCheckedChange={setEnabled}
  label="Open links in new tab"
/>`,
    a11y: [
      'Renders `role="switch"` with `aria-checked` and full keyboard toggling.',
      'Supports click targets covering label and description text.',
    ],
  },
  'segmented-control': {
    render: () => <SegmentedPreview />,
    code: `<SegmentedControl.Root value={engine} onChange={setEngine}>
  <SegmentedControl.Item value="google">Google</SegmentedControl.Item>
  <SegmentedControl.Item value="github">GitHub</SegmentedControl.Item>
</SegmentedControl.Root>`,
    a11y: [
      'Implements roving arrow-key navigation with `role="radiogroup"` and `role="radio"`.',
      'Supports controlled and uncontrolled selection.',
    ],
  },
  textarea: {
    render: () => (
      <Stack gap={3} style={{ maxWidth: 420 }}>
        <Textarea
          aria-label="Scratchpad preview"
          mono
          rows={4}
          defaultValue={'- Review API contract\n- Ship Showcase previews\n- Run full test suite'}
        />
      </Stack>
    ),
    code: `<Textarea mono rows={5} placeholder="Jot down quick notes…" />`,
    a11y: ['Inherits native `TextareaHTMLAttributes` and pairs cleanly with `FormField`.'],
  },
  select: {
    render: () => <SelectPreview />,
    code: `<Select.Root value={city} onChange={setCity} searchable>
  <Select.Trigger><Select.Value placeholder="Choose a city…" /></Select.Trigger>
  <Select.Portal>
    <Select.Positioner>
      <Select.Content>
        <Select.Search placeholder="Filter…" />
        <Select.Item value="America/New_York">New York</Select.Item>
        <Select.Empty>No matching cities</Select.Empty>
      </Select.Content>
    </Select.Positioner>
  </Select.Portal>
</Select.Root>`,
    a11y: [
      'Exposes `aria-haspopup="listbox"`, `aria-expanded`, `role="listbox"`, and `role="option"`.',
      'Supports ArrowUp/ArrowDown, Home/End, Enter/Space selection, and Escape dismissal without closing parent popovers.',
    ],
  },
  'date-time-picker': {
    render: () => <DateTimePickerPreview />,
    code: `<DateTimePicker
  value={date}
  onChange={setDate}
  clockFormat="12h"
/>`,
    a11y: [
      'Side-by-side calendar and scrollable Hour / Minute / AM-PM columns with `aria-pressed` states.',
      'Auto-scrolls selected hour and minute into view and stacks cleanly on narrow mobile viewports.',
    ],
  },
};

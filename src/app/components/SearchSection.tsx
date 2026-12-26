import { useState } from 'react';
import { Meta, SearchInput, SegmentedControl, Stack } from '@/components';
import { resolveSearchUrl, type SearchEngineId } from '@/lib/url';
import { useSettingsStore } from '@/stores/settings.store';

export interface SearchSectionProps {
  inputRef?: React.RefObject<HTMLInputElement | null>;
}

const ENGINE_LABELS: { id: SearchEngineId; label: string }[] = [
  { id: 'google', label: 'Google' },
  { id: 'duckduckgo', label: 'DuckDuckGo' },
  { id: 'github', label: 'GitHub' },
  { id: 'perplexity', label: 'Perplexity' },
  { id: 'bing', label: 'Bing' },
  { id: 'youtube', label: 'YouTube' },
];

/**
 * Multi-engine search block supporting URL detection, `!bang` shortcuts, and `/` focus.
 */
export function SearchSection({ inputRef }: SearchSectionProps) {
  const defaultEngine = useSettingsStore((s) => s.defaultEngine);
  const openInNewTab = useSettingsStore((s) => s.openInNewTab);
  const updateSettings = useSettingsStore((s) => s.update);
  const [query, setQuery] = useState('');

  const activeEngine = ENGINE_LABELS.some((e) => e.id === defaultEngine)
    ? defaultEngine
    : 'google';
  const activeLabel = ENGINE_LABELS.find((e) => e.id === activeEngine)?.label ?? 'Google';
  const visibleEngines =
    activeEngine === 'bing' || activeEngine === 'youtube'
      ? [...ENGINE_LABELS.slice(0, 4), ENGINE_LABELS.find((e) => e.id === activeEngine)!]
      : ENGINE_LABELS.slice(0, 4);

  const runSearch = () => {
    const targetUrl = resolveSearchUrl(query, activeEngine);
    if (!targetUrl) {
      inputRef?.current?.focus();
      return;
    }
    if (openInNewTab) {
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
    } else {
      window.location.assign(targetUrl);
    }
  };

  return (
    <Stack gap={3} id="section-search" data-tour="search-block">
      <Stack direction="row" justify="between" align="center" wrap gap={2}>
        <SegmentedControl.Root
          size="sm"
          aria-label="Search engine"
          value={activeEngine}
          onChange={(val) => updateSettings({ defaultEngine: val as SearchEngineId })}
        >
          {visibleEngines.map((engine) => (
            <SegmentedControl.Item key={engine.id} value={engine.id}>
              {engine.label}
            </SegmentedControl.Item>
          ))}
        </SegmentedControl.Root>
        <Meta>Press / to focus</Meta>
      </Stack>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          runSearch();
        }}
      >
        <SearchInput
          ref={inputRef}
          data-tour="search-input"
          aria-label="Search or enter URL"
          placeholder={`Search with ${activeLabel} or enter a URL…`}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          kbdHint="/"
          clearable
          onClear={() => setQuery('')}
          submitLabel="Search"
          onSubmitClick={runSearch}
        />
      </form>
    </Stack>
  );
}

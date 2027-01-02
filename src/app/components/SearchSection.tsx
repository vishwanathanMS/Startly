import { useState } from 'react';
import { SearchInput, Stack } from '@/components';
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
 * Search block supporting default engine (from Settings), URL detection, `!bang` shortcuts, and `/` focus.
 */
export function SearchSection({ inputRef }: SearchSectionProps) {
  const defaultEngine = useSettingsStore((s) => s.defaultEngine);
  const openInNewTab = useSettingsStore((s) => s.openInNewTab);
  const [query, setQuery] = useState('');

  const activeEngine = ENGINE_LABELS.some((e) => e.id === defaultEngine)
    ? defaultEngine
    : 'google';
  const activeLabel = ENGINE_LABELS.find((e) => e.id === activeEngine)?.label ?? 'Google';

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

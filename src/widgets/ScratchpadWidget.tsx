import { useEffect, useState } from 'react';
import { Card, SectionHeader, Textarea } from '@/components';
import { useDebounce } from '@/hooks/useDebounce';
import { useScratchpadStore } from '@/stores/scratchpad.store';

export interface ScratchpadWidgetProps {
  highlighted?: boolean;
}

/**
 * Mono scratchpad widget with 500ms debounced autosave and visibilitychange flush.
 */
export function ScratchpadWidget({ highlighted }: ScratchpadWidgetProps) {
  const { text, setText } = useScratchpadStore();
  const [draft, setDraft] = useState(text);
  const debounced = useDebounce(draft, 500);

  useEffect(() => {
    if (debounced !== text) {
      setText(debounced);
    }
  }, [debounced, setText, text]);

  useEffect(() => {
    const flush = () => {
      if (document.hidden && draft !== text) {
        setText(draft);
      }
    };
    document.addEventListener('visibilitychange', flush);
    return () => document.removeEventListener('visibilitychange', flush);
  }, [draft, setText, text]);

  const savedLabel = draft === text ? 'Auto-saved' : 'Saving…';

  return (
    <Card.Root id="widget-scratchpad" highlighted={highlighted}>
      <Card.Header>
        <SectionHeader title="Scratchpad" meta={savedLabel} />
      </Card.Header>
      <Card.Body>
        <Textarea
          aria-label="Scratchpad notes"
          mono
          rows={5}
          placeholder="Jot down quick notes, links, or ideas…"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
      </Card.Body>
    </Card.Root>
  );
}

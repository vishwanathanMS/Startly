import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Badge,
  Button,
  Card,
  DropdownMenu,
  EmptyState,
  FormField,
  Icon,
  Input,
  Meta,
  Modal,
  SearchInput,
  SectionHeader,
  Stack,
  Text,
  Textarea,
  useToast,
} from '@/components';
import { copyTextToClipboard } from '@/lib/clipboard';
import { useSnippetsStore, type Snippet } from '@/stores/snippets.store';
import styles from './SnippetsVaultWidget.module.scss';

export interface SnippetsVaultWidgetProps {
  highlighted?: boolean;
}

/**
 * Searchable local-only vault for reusable text snippets with tag filtering and one-click copy.
 */
export function SnippetsVaultWidget({ highlighted }: SnippetsVaultWidgetProps) {
  const { snippets, addSnippet, updateSnippet, removeSnippet, restoreLastRemoved } =
    useSnippetsStore();
  const toast = useToast();

  const [query, setQuery] = useState('');
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const copiedTimerRef = useRef<number | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingSnippet, setEditingSnippet] = useState<Snippet | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formTag, setFormTag] = useState('');
  const [formContent, setFormContent] = useState('');
  const [titleError, setTitleError] = useState('');
  const [contentError, setContentError] = useState('');

  useEffect(() => {
    return () => {
      if (copiedTimerRef.current !== null) {
        window.clearTimeout(copiedTimerRef.current);
      }
    };
  }, []);

  const availableTags = useMemo(() => {
    const unique = new Set<string>();
    for (const s of snippets) {
      if (s.tag) unique.add(s.tag);
    }
    return [...unique].sort();
  }, [snippets]);

  const effectiveTag = activeTag && availableTags.includes(activeTag) ? activeTag : null;

  const filteredSnippets = useMemo(() => {
    const q = query.trim().toLowerCase();
    return snippets.filter((s) => {
      if (effectiveTag && s.tag !== effectiveTag) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.content.toLowerCase().includes(q) ||
        (s.tag?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [effectiveTag, query, snippets]);

  const openAdd = () => {
    setEditingSnippet(null);
    setFormTitle('');
    setFormTag('');
    setFormContent('');
    setTitleError('');
    setContentError('');
    setModalOpen(true);
  };

  const openEdit = (snippet: Snippet) => {
    setEditingSnippet(snippet);
    setFormTitle(snippet.title);
    setFormTag(snippet.tag ?? '');
    setFormContent(snippet.content);
    setTitleError('');
    setContentError('');
    setModalOpen(true);
  };

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    let invalid = false;
    if (!formTitle.trim()) {
      setTitleError('Enter a snippet title');
      invalid = true;
    }
    if (!formContent.trim()) {
      setContentError('Enter snippet content');
      invalid = true;
    }
    if (invalid) return;

    if (editingSnippet) {
      updateSnippet(editingSnippet.id, {
        title: formTitle,
        tag: formTag,
        content: formContent,
      });
    } else {
      addSnippet({
        title: formTitle,
        tag: formTag,
        content: formContent,
      });
    }
    setModalOpen(false);
    setEditingSnippet(null);
  };

  const handleCopy = async (snippet: Snippet) => {
    const ok = await copyTextToClipboard(snippet.content);
    if (!ok) {
      toast.show({
        title: 'Copy failed',
        description: 'Clipboard permission was denied.',
        tone: 'danger',
      });
      return;
    }
    setCopiedId(snippet.id);
    setAnnouncement('');
    window.requestAnimationFrame(() => setAnnouncement(`Copied ${snippet.title}`));
    toast.show({ title: `Copied ${snippet.title}`, tone: 'success' });

    if (copiedTimerRef.current !== null) {
      window.clearTimeout(copiedTimerRef.current);
    }
    copiedTimerRef.current = window.setTimeout(() => {
      setCopiedId(null);
    }, 1500);
  };

  const handleDelete = (snippet: Snippet) => {
    removeSnippet(snippet.id);
    toast.show({
      title: `Removed ${snippet.title}`,
      action: { label: 'Undo', onClick: restoreLastRemoved },
    });
  };

  const clearFilters = () => {
    setQuery('');
    setActiveTag(null);
  };

  return (
    <>
      <Card.Root id="widget-snippets" highlighted={highlighted}>
        <Card.Header>
          <div className={styles.headerRow}>
            <div className={styles.headerMeta}>
              <SectionHeader title="Snippets" meta={`${snippets.length} saved`} />
            </div>
            <Button
              size="sm"
              variant="secondary"
              leftIcon={<Icon name="plus" size={14} />}
              onClick={openAdd}
            >
              Add
            </Button>
          </div>
        </Card.Header>
        <Card.Body>
          <Stack gap={3}>
            {snippets.length >= 2 ? (
              <SearchInput
                size="sm"
                aria-label="Filter snippets"
                placeholder="Filter snippets…"
                clearable
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onClear={() => setQuery('')}
              />
            ) : null}

            {availableTags.length > 0 ? (
              <div className={styles.tagRow} role="group" aria-label="Filter snippets by tag">
                <button
                  type="button"
                  className={styles.tagPill}
                  data-active={effectiveTag === null}
                  aria-pressed={effectiveTag === null}
                  onClick={() => setActiveTag(null)}
                >
                  All
                </button>
                {availableTags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    className={styles.tagPill}
                    data-active={effectiveTag === tag}
                    aria-pressed={effectiveTag === tag}
                    onClick={() => setActiveTag((prev) => (prev === tag ? null : tag))}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            ) : null}

            {snippets.length === 0 ? (
              <EmptyState
                compact
                title="No snippets yet"
                description="Save reusable commands, replies, or templates."
                action={
                  <Button size="sm" variant="primary" onClick={openAdd}>
                    Add snippet
                  </Button>
                }
              />
            ) : filteredSnippets.length === 0 ? (
              <EmptyState
                compact
                title="No matching snippets"
                action={
                  <Button size="sm" variant="ghost" onClick={clearFilters}>
                    Clear filter
                  </Button>
                }
              />
            ) : (
              <div className={styles.list}>
                {filteredSnippets.map((snippet) => {
                  const isCopied = copiedId === snippet.id;
                  const isExpanded = expandedId === snippet.id;
                  return (
                    <div key={snippet.id} className={styles.item}>
                      <div className={styles.itemTop}>
                        <div className={styles.itemTitleGroup}>
                          <Text size="sm" weight="medium" className={styles.itemTitle}>
                            {snippet.title}
                          </Text>
                          {snippet.tag ? (
                            <Badge size="sm" tone="neutral">
                              {snippet.tag}
                            </Badge>
                          ) : null}
                        </div>
                        <div className={styles.itemActions}>
                          <Button
                            iconOnly
                            size="sm"
                            variant="ghost"
                            aria-label={isCopied ? `Copied ${snippet.title}` : `Copy ${snippet.title}`}
                            onClick={() => void handleCopy(snippet)}
                          >
                            <Icon name={isCopied ? 'check' : 'copy'} size={14} />
                          </Button>
                          <DropdownMenu.Root>
                            <DropdownMenu.Trigger asChild>
                              <Button
                                iconOnly
                                size="sm"
                                variant="ghost"
                                aria-label={`Actions for ${snippet.title}`}
                              >
                                <Icon name="more-horizontal" size={14} />
                              </Button>
                            </DropdownMenu.Trigger>
                            <DropdownMenu.Portal>
                              <DropdownMenu.Positioner>
                                <DropdownMenu.Content>
                                  <DropdownMenu.Item
                                    icon={<Icon name="copy" size={14} />}
                                    onSelect={() => void handleCopy(snippet)}
                                  >
                                    Copy
                                  </DropdownMenu.Item>
                                  <DropdownMenu.Item
                                    icon={<Icon name="pencil" size={14} />}
                                    onSelect={() => openEdit(snippet)}
                                  >
                                    Edit
                                  </DropdownMenu.Item>
                                  <DropdownMenu.Separator />
                                  <DropdownMenu.Item
                                    icon={<Icon name="trash" size={14} />}
                                    tone="danger"
                                    onSelect={() => handleDelete(snippet)}
                                  >
                                    Delete
                                  </DropdownMenu.Item>
                                </DropdownMenu.Content>
                              </DropdownMenu.Positioner>
                            </DropdownMenu.Portal>
                          </DropdownMenu.Root>
                        </div>
                      </div>
                      <button
                        type="button"
                        className={styles.previewBtn}
                        data-expanded={isExpanded}
                        aria-expanded={isExpanded}
                        onClick={() => setExpandedId((prev) => (prev === snippet.id ? null : snippet.id))}
                      >
                        {snippet.content}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
            <span className="sr-only" aria-live="polite">
              {announcement}
            </span>
          </Stack>
        </Card.Body>
        <Card.Footer>
          <Meta>Saved locally</Meta>
        </Card.Footer>
      </Card.Root>

      <Modal.Root open={modalOpen} onOpenChange={setModalOpen}>
        <Modal.Portal>
          <Modal.Backdrop />
          <Modal.Content size="md">
            <form onSubmit={handleSave}>
              <Modal.Header>
                <div>
                  <Modal.Title>{editingSnippet ? 'Edit snippet' : 'Add snippet'}</Modal.Title>
                  <Modal.Description>
                    Keep frequently reused commands, replies, or templates one click away.
                  </Modal.Description>
                </div>
                <Modal.Close iconOnly variant="ghost" size="sm" aria-label="Close snippet modal">
                  <Icon name="x" size={14} />
                </Modal.Close>
              </Modal.Header>
              <Modal.Body>
                <Stack gap={3}>
                  <FormField.Root invalid={Boolean(titleError)}>
                    <FormField.Label>Title</FormField.Label>
                    <Input
                      placeholder="Standup template"
                      value={formTitle}
                      onChange={(event) => {
                        setFormTitle(event.target.value);
                        if (titleError) setTitleError('');
                      }}
                    />
                    {titleError ? <FormField.Error>{titleError}</FormField.Error> : null}
                  </FormField.Root>
                  <FormField.Root>
                    <FormField.Label optional>Tag</FormField.Label>
                    <Input
                      placeholder="git, email, work…"
                      maxLength={24}
                      value={formTag}
                      onChange={(event) => setFormTag(event.target.value)}
                    />
                  </FormField.Root>
                  <FormField.Root invalid={Boolean(contentError)}>
                    <FormField.Label>Content</FormField.Label>
                    <Textarea
                      mono
                      rows={5}
                      placeholder="Paste text to copy later…"
                      value={formContent}
                      onChange={(event) => {
                        setFormContent(event.target.value);
                        if (contentError) setContentError('');
                      }}
                    />
                    {contentError ? <FormField.Error>{contentError}</FormField.Error> : null}
                  </FormField.Root>
                  <Meta>Stored locally in your browser — avoid saving passwords or API keys.</Meta>
                </Stack>
              </Modal.Body>
              <Modal.Footer>
                <Modal.Close variant="ghost">Cancel</Modal.Close>
                <Button type="submit" variant="primary">
                  Save
                </Button>
              </Modal.Footer>
            </form>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    </>
  );
}

import { useState } from 'react';
import {
  Button,
  FormField,
  Grid,
  Icon,
  Input,
  Modal,
  SegmentedControl,
  Stack,
  Text,
  type LinkTileIcon,
  type LucideIconName,
} from '@/components';
import { getFaviconUrl, isLikelyUrl, normalizeUrl } from '@/lib/url';
import { useLinksStore, type QuickLink } from '@/stores/links.store';

const ICON_CHOICES: LucideIconName[] = [
  'code',
  'globe',
  'layers',
  'palette',
  'file-text',
  'book-open',
  'terminal',
  'calendar',
  'mail',
  'folder',
  'sparkles',
  'link',
];

export interface LinkModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingLink: QuickLink | null;
}

/**
 * Add/Edit QuickLink modal with URL validation and Website favicon / Lucide / Emoji icon picker.
 */
export function LinkModal({ open, onOpenChange, editingLink }: LinkModalProps) {
  const { addLink, updateLink } = useLinksStore();
  const [name, setName] = useState(editingLink?.name ?? '');
  const [url, setUrl] = useState(editingLink?.url ?? '');
  const [iconKind, setIconKind] = useState<LinkTileIcon['kind']>(
    editingLink?.icon.kind ?? 'favicon',
  );
  const [iconValue, setIconValue] = useState(editingLink?.icon.value ?? 'globe');
  const [failedPreviewSrc, setFailedPreviewSrc] = useState<string | null>(null);
  const [error, setError] = useState('');

  const faviconPreview = isLikelyUrl(url) ? getFaviconUrl(url) : null;

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim()) {
      setError('Enter a shortcut name.');
      return;
    }
    if (!isLikelyUrl(url)) {
      setError('Enter a valid URL (e.g., linear.app).');
      return;
    }

    const payload = {
      name: name.trim(),
      url: normalizeUrl(url),
      icon: { kind: iconKind, value: iconValue.trim() || 'globe' },
    };

    if (editingLink) {
      updateLink(editingLink.id, payload);
    } else {
      addLink(payload);
    }
    onOpenChange(false);
  };

  return (
    <Modal.Root open={open} onOpenChange={onOpenChange}>
      <Modal.Portal>
        <Modal.Backdrop />
        <Modal.Content size="sm">
          <Modal.Header>
            <div>
              <Modal.Title>{editingLink ? 'Edit shortcut' : 'Add shortcut'}</Modal.Title>
              <Modal.Description>Pin a site to Quick links.</Modal.Description>
            </div>
            <Modal.Close iconOnly variant="ghost" size="sm" aria-label="Close modal">
              <Icon name="x" size={14} />
            </Modal.Close>
          </Modal.Header>
          <form onSubmit={handleSave}>
            <Modal.Body>
              <Stack gap={4}>
                <FormField.Root required>
                  <FormField.Label>Name</FormField.Label>
                  <Input
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Linear"
                  />
                </FormField.Root>

                <FormField.Root required invalid={Boolean(error)}>
                  <FormField.Label>URL</FormField.Label>
                  <Input
                    value={url}
                    onChange={(e) => {
                      setUrl(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="https://linear.app"
                  />
                  <FormField.Hint>Adds https:// automatically if missing.</FormField.Hint>
                  {error ? <FormField.Error>{error}</FormField.Error> : null}
                </FormField.Root>

                <Stack gap={2}>
                  <SegmentedControl.Root
                    size="sm"
                    aria-label="Icon type"
                    value={iconKind}
                    onChange={(val) => {
                      const next = val as LinkTileIcon['kind'];
                      setIconKind(next);
                      if (next === 'emoji' && !iconValue.trim()) {
                        setIconValue('⚡');
                      } else if (next === 'lucide' && !ICON_CHOICES.includes(iconValue as LucideIconName)) {
                        setIconValue('globe');
                      }
                    }}
                  >
                    <SegmentedControl.Item value="favicon">Website</SegmentedControl.Item>
                    <SegmentedControl.Item value="lucide">Icon</SegmentedControl.Item>
                    <SegmentedControl.Item value="emoji">Emoji</SegmentedControl.Item>
                  </SegmentedControl.Root>

                  {iconKind === 'favicon' ? (
                    <Stack direction="row" gap={2} align="center">
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: 32,
                          height: 32,
                          borderRadius: 6,
                          border: '1px solid var(--border, #2a2f3a)',
                          flexShrink: 0,
                        }}
                      >
                        {faviconPreview && failedPreviewSrc !== faviconPreview ? (
                          <img
                            src={faviconPreview}
                            alt=""
                            width={18}
                            height={18}
                            referrerPolicy="no-referrer"
                            onError={() => setFailedPreviewSrc(faviconPreview)}
                          />
                        ) : (
                          <Icon name="globe" size={16} />
                        )}
                      </span>
                      <Text size="xs" tone="muted">
                        Uses the site&apos;s own favicon (/favicon.ico) automatically. Falls back to
                        a letter or icon if unavailable.
                      </Text>
                    </Stack>
                  ) : iconKind === 'lucide' ? (
                    <Grid columns={6} gap={2}>
                      {ICON_CHOICES.map((iconName) => (
                        <Button
                          key={iconName}
                          iconOnly
                          size="sm"
                          variant={iconValue === iconName ? 'primary' : 'secondary'}
                          aria-label={`Use ${iconName} icon`}
                          onClick={() => setIconValue(iconName)}
                        >
                          <Icon name={iconName} size={14} />
                        </Button>
                      ))}
                    </Grid>
                  ) : (
                    <Input
                      aria-label="Emoji character"
                      value={iconValue}
                      onChange={(e) => setIconValue(e.target.value)}
                      placeholder="⚡"
                    />
                  )}
                </Stack>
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
  );
}

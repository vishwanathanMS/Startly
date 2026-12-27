import {
  Button,
  Card,
  ContextMenu,
  DropdownMenu,
  EmptyState,
  Grid,
  Icon,
  LinkTile,
  SectionHeader,
  useToast,
} from '@/components';
import { useLinksStore, type QuickLink } from '@/stores/links.store';
import { useSettingsStore } from '@/stores/settings.store';

export interface QuickLinksWidgetProps {
  onAddLink: () => void;
  onEditLink: (link: QuickLink) => void;
  highlighted?: boolean;
}

/**
 * Pinned quick-links widget card with contextual edit/delete and Undo toast.
 */
export function QuickLinksWidget({ onAddLink, onEditLink, highlighted }: QuickLinksWidgetProps) {
  const { links, removeLink, restoreLastRemoved } = useLinksStore();
  const openInNewTab = useSettingsStore((s) => s.openInNewTab);
  const toast = useToast();

  const handleDelete = (link: QuickLink) => {
    removeLink(link.id);
    toast.show({
      title: `Removed ${link.name}`,
      action: { label: 'Undo', onClick: restoreLastRemoved },
    });
  };

  return (
    <Card.Root id="widget-links" data-tour="quick-links" highlighted={highlighted}>
      <Card.Header>
        <SectionHeader title="Quick links" meta={`${links.length} pinned`} />
      </Card.Header>
      <Card.Body>
        {links.length === 0 ? (
          <EmptyState
            compact
            title="No shortcuts yet"
            description="Pin your favorite sites for instant access."
            action={
              <Button size="sm" variant="primary" onClick={onAddLink}>
                Add your first shortcut
              </Button>
            }
          />
        ) : (
          <Grid columns="auto-fit" minItemWidth="165px" gap={2}>
            {links.map((link) => (
              <ContextMenu.Root key={link.id}>
                <ContextMenu.Trigger asChild>
                  <LinkTile
                    name={link.name}
                    url={link.url}
                    icon={link.icon}
                    openInNewTab={openInNewTab}
                    menu={
                      <DropdownMenu.Root>
                        <DropdownMenu.Trigger asChild>
                          <Button
                            iconOnly
                            size="sm"
                            variant="ghost"
                            aria-label={`Actions for ${link.name}`}
                          >
                            <Icon name="more-horizontal" size={14} />
                          </Button>
                        </DropdownMenu.Trigger>
                        <DropdownMenu.Portal>
                          <DropdownMenu.Positioner>
                            <DropdownMenu.Content>
                              <DropdownMenu.Item
                                icon={<Icon name="pencil" size={14} />}
                                onSelect={() => onEditLink(link)}
                              >
                                Edit
                              </DropdownMenu.Item>
                              <DropdownMenu.Separator />
                              <DropdownMenu.Item
                                icon={<Icon name="trash" size={14} />}
                                tone="danger"
                                onSelect={() => handleDelete(link)}
                              >
                                Delete
                              </DropdownMenu.Item>
                            </DropdownMenu.Content>
                          </DropdownMenu.Positioner>
                        </DropdownMenu.Portal>
                      </DropdownMenu.Root>
                    }
                  />
                </ContextMenu.Trigger>
                <ContextMenu.Portal>
                  <ContextMenu.Positioner>
                    <ContextMenu.Content>
                      <ContextMenu.Item
                        icon={<Icon name="pencil" size={14} />}
                        onSelect={() => onEditLink(link)}
                      >
                        Edit
                      </ContextMenu.Item>
                      <ContextMenu.Separator />
                      <ContextMenu.Item
                        icon={<Icon name="trash" size={14} />}
                        tone="danger"
                        onSelect={() => handleDelete(link)}
                      >
                        Delete
                      </ContextMenu.Item>
                    </ContextMenu.Content>
                  </ContextMenu.Positioner>
                </ContextMenu.Portal>
              </ContextMenu.Root>
            ))}
            <LinkTile
              variant="add"
              name="Add shortcut"
              url=""
              icon={{ kind: 'lucide', value: 'plus' }}
              onClick={onAddLink}
            />
          </Grid>
        )}
      </Card.Body>
    </Card.Root>
  );
}

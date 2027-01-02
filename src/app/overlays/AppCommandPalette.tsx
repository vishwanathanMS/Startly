import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CommandPalette, Icon, useTheme, useToast } from '@/components';
import { copyTextToClipboard } from '@/lib/clipboard';
import { useLinksStore } from '@/stores/links.store';
import { useSnippetsStore } from '@/stores/snippets.store';
import { useTasksStore } from '@/stores/tasks.store';
import { useSettingsStore } from '@/stores/settings.store';
import { componentDocs } from '@/showcase/registry';

export interface AppCommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenSettings: (tab?: string) => void;
  onStartTour: () => void;
}

/**
 * Global Ctrl+K Command Palette wiring navigation, quick task creation, and app actions.
 */
export function AppCommandPalette({
  open,
  onOpenChange,
  onOpenSettings,
  onStartTour,
}: AppCommandPaletteProps) {
  const navigate = useNavigate();
  const { toggleTheme } = useTheme();
  const toast = useToast();
  const links = useLinksStore((s) => s.links);
  const snippets = useSnippetsStore((s) => s.snippets);
  const addTask = useTasksStore((s) => s.addTask);
  const tasksVisible = useSettingsStore(
    (s) => s.widgets.find((w) => w.id === 'tasks')?.visible ?? true,
  );
  const linksVisible = useSettingsStore(
    (s) => s.widgets.find((w) => w.id === 'links')?.visible ?? true,
  );
  const snippetsVisible = useSettingsStore(
    (s) => s.widgets.find((w) => w.id === 'snippets')?.visible ?? true,
  );
  const openInNewTab = useSettingsStore((s) => s.openInNewTab);
  const [query, setQuery] = useState('');

  return (
    <CommandPalette.Root
      open={open}
      onOpenChange={onOpenChange}
      query={query}
      onQueryChange={setQuery}
    >
      <CommandPalette.Backdrop />
      <CommandPalette.Content>
        <CommandPalette.Input placeholder="Search links, components, or run an action…" />
        <CommandPalette.List>
          {query.trim() && tasksVisible ? (
            <CommandPalette.Group heading="Tasks">
              <CommandPalette.Item
                value={`add-task-${query}`}
                icon={<Icon name="plus" size={14} />}
                onSelect={() => addTask(query)}
              >
                Add task: {query.trim()}
              </CommandPalette.Item>
            </CommandPalette.Group>
          ) : null}

          <CommandPalette.Group heading="Actions">
            <CommandPalette.Item
              value="toggle-theme"
              keywords={['dark', 'light', 'theme']}
              icon={<Icon name="sun" size={14} />}
              shortcut={['D']}
              onSelect={toggleTheme}
            >
              Toggle light / dark theme
            </CommandPalette.Item>
            <CommandPalette.Item
              value="open-settings"
              keywords={['preferences', 'widgets']}
              icon={<Icon name="settings" size={14} />}
              shortcut={['Ctrl', ',']}
              onSelect={() => onOpenSettings('general')}
            >
              Open settings
            </CommandPalette.Item>
            <CommandPalette.Item
              value="go-components"
              keywords={['showcase', 'library', 'docs']}
              icon={<Icon name="layers" size={14} />}
              onSelect={() => navigate('/components')}
            >
              Go to Components showcase
            </CommandPalette.Item>
            <CommandPalette.Item
              value="replay-tour"
              keywords={['onboarding', 'guide', 'help']}
              icon={<Icon name="sparkles" size={14} />}
              onSelect={onStartTour}
            >
              Take the tour
            </CommandPalette.Item>
          </CommandPalette.Group>

          {snippetsVisible && snippets.length > 0 ? (
            <CommandPalette.Group heading="Snippets">
              {snippets.map((snippet) => (
                <CommandPalette.Item
                  key={snippet.id}
                  value={`snippet-${snippet.id}`}
                  keywords={[snippet.title, snippet.tag ?? '', snippet.content]}
                  icon={<Icon name="copy" size={14} />}
                  onSelect={() => {
                    void copyTextToClipboard(snippet.content).then((ok) => {
                      if (ok) {
                        toast.show({ title: `Copied ${snippet.title}`, tone: 'success' });
                      } else {
                        toast.show({
                          title: 'Copy failed',
                          description: 'Clipboard permission was denied.',
                          tone: 'danger',
                        });
                      }
                    });
                  }}
                >
                  {snippet.title}
                </CommandPalette.Item>
              ))}
            </CommandPalette.Group>
          ) : null}

          {linksVisible && links.length > 0 ? (
            <CommandPalette.Group heading="Quick links">
              {links.map((link) => (
                <CommandPalette.Item
                  key={link.id}
                  value={`link-${link.id}`}
                  keywords={[link.name, link.url]}
                  icon={<Icon name="external-link" size={14} />}
                  onSelect={() => {
                    if (openInNewTab) {
                      window.open(link.url, '_blank', 'noopener,noreferrer');
                    } else {
                      window.location.assign(link.url);
                    }
                  }}
                >
                  {link.name}
                </CommandPalette.Item>
              ))}
            </CommandPalette.Group>
          ) : null}

          {componentDocs.length > 0 ? (
            <CommandPalette.Group heading="Components">
              {componentDocs.map((doc) => (
                <CommandPalette.Item
                  key={doc.slug}
                  value={`doc-${doc.slug}`}
                  keywords={[doc.title, doc.category]}
                  icon={<Icon name="code" size={14} />}
                  onSelect={() => navigate(`/components/${doc.slug}`)}
                >
                  {doc.title}
                </CommandPalette.Item>
              ))}
            </CommandPalette.Group>
          ) : null}

          <CommandPalette.Empty>No results found.</CommandPalette.Empty>
        </CommandPalette.List>
      </CommandPalette.Content>
    </CommandPalette.Root>
  );
}

import { Link as RouterLink } from 'react-router-dom';
import { Button, Icon, StatusDot, ThemeToggle, Tooltip } from '@/components';
import { useClock } from '@/hooks/useClock';
import { formatTime } from '@/lib/time';
import { useSettingsStore } from '@/stores/settings.store';
import { StartlyLogo } from './StartlyLogo';
import styles from './AppHeader.module.scss';

function ClockPill() {
  const now = useClock('second');
  const clockFormat = useSettingsStore((s) => s.clock);
  return (
    <div className={styles.clockPill} aria-label="Current time">
      <StatusDot tone="live" pulse />
      <span aria-hidden="true">{formatTime(now, { clock: clockFormat })}</span>
    </div>
  );
}

export interface AppHeaderProps {
  onOpenSettings: () => void;
  settingsBtnRef?: React.RefObject<HTMLButtonElement | null>;
}

/**
 * Application top bar hosting Logo, optional ClockPill, Components link, ThemeToggle, and Settings.
 */
export function AppHeader({ onOpenSettings, settingsBtnRef }: AppHeaderProps) {
  const showClockPill = useSettingsStore((s) => s.sections.clockPill);

  return (
    <header className={styles.header}>
      <RouterLink to="/" className={styles.logo} aria-label="Startly">
        <StartlyLogo />
      </RouterLink>
      <div className={styles.controls}>
        {showClockPill ? <ClockPill /> : null}
        <Tooltip.Root>
          <Tooltip.Trigger asChild>
            <Button
              asChild
              size="sm"
              variant="secondary"
              data-tour="components-btn"
              leftIcon={<Icon name="layers" size={14} />}
            >
              <RouterLink to="/components">Components</RouterLink>
            </Button>
          </Tooltip.Trigger>
          <Tooltip.Portal>
            <Tooltip.Positioner>
              <Tooltip.Content>See how Startly is built</Tooltip.Content>
            </Tooltip.Positioner>
          </Tooltip.Portal>
        </Tooltip.Root>
        <ThemeToggle data-tour="theme-toggle" />
        <Tooltip.Root>
          <Tooltip.Trigger asChild>
            <Button
              ref={settingsBtnRef}
              iconOnly
              size="md"
              variant="ghost"
              data-tour="settings-btn"
              aria-label="Settings"
              onClick={onOpenSettings}
            >
              <Icon name="settings" size={16} />
            </Button>
          </Tooltip.Trigger>
          <Tooltip.Portal>
            <Tooltip.Positioner>
              <Tooltip.Content shortcut="Ctrl+,">Settings</Tooltip.Content>
            </Tooltip.Positioner>
          </Tooltip.Portal>
        </Tooltip.Root>
      </div>
    </header>
  );
}

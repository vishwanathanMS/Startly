import { useState } from 'react';
import {
  Button,
  Checkbox,
  Divider,
  FormField,
  Input,
  Modal,
  SegmentedControl,
  Stack,
  useTheme,
} from '@/components';
import { PAGE_SECTIONS_META, WIDGET_REGISTRY } from '@/widgets/registry';
import { useSettingsStore } from '@/stores/settings.store';
import type { ThemeMode } from '@/hooks/useTheme';

export interface FirstRunWizardProps {
  open: boolean;
  onComplete: (startTour: boolean) => void;
}

/**
 * Two-step first-run onboarding modal: Welcome (name + theme) -> Widget picker -> optional Tour.
 */
export function FirstRunWizard({ open, onComplete }: FirstRunWizardProps) {
  const settings = useSettingsStore();
  const { mode, setMode } = useTheme();
  const [step, setStep] = useState<'welcome' | 'widgets'>('welcome');

  const finish = (startTour: boolean) => {
    settings.update({ onboardingComplete: true });
    onComplete(startTour);
  };

  return (
    <Modal.Root open={open} onOpenChange={() => undefined} closeOnBackdropClick={false} closeOnEsc={false}>
      <Modal.Portal>
        <Modal.Backdrop />
        <Modal.Content size="sm">
          {step === 'welcome' ? (
            <>
              <Modal.Header>
                <div>
                  <Modal.Title>Welcome to Startly</Modal.Title>
                  <Modal.Description>
                    A calm, local-first start page built from our own component library.
                  </Modal.Description>
                </div>
              </Modal.Header>
              <Modal.Body>
                <Stack gap={4}>
                  <FormField.Root>
                    <FormField.Label optional>Your name</FormField.Label>
                    <Input
                      value={settings.name}
                      onChange={(e) => settings.update({ name: e.target.value })}
                      placeholder="Elena"
                    />
                  </FormField.Root>
                  <Stack gap={2}>
                    <span style={{ fontSize: '12px', fontWeight: 500 }}>Theme</span>
                    <SegmentedControl.Root
                      aria-label="Theme mode"
                      value={mode}
                      onChange={(val) => {
                        const next = val as ThemeMode;
                        setMode(next);
                        settings.update({ themeMode: next });
                      }}
                    >
                      <SegmentedControl.Item value="light">Light</SegmentedControl.Item>
                      <SegmentedControl.Item value="dark">Dark</SegmentedControl.Item>
                      <SegmentedControl.Item value="system">System</SegmentedControl.Item>
                    </SegmentedControl.Root>
                  </Stack>
                </Stack>
              </Modal.Body>
              <Modal.Footer>
                <Button variant="ghost" onClick={() => finish(false)}>
                  Skip setup
                </Button>
                <Button variant="primary" onClick={() => setStep('widgets')}>
                  Next
                </Button>
              </Modal.Footer>
            </>
          ) : (
            <>
              <Modal.Header>
                <div>
                  <Modal.Title>Choose your widgets</Modal.Title>
                  <Modal.Description>
                    Every widget is optional. Change these anytime in Settings &gt; Widgets.
                  </Modal.Description>
                </div>
              </Modal.Header>
              <Modal.Body>
                <Stack gap={3}>
                  {WIDGET_REGISTRY.map((meta) => {
                    const cfg = settings.widgets.find((w) => w.id === meta.id);
                    return (
                      <Checkbox
                        key={meta.id}
                        checked={cfg?.visible ?? true}
                        onCheckedChange={(v) => settings.setWidgetVisible(meta.id, v)}
                        label={meta.title}
                        description={meta.description}
                      />
                    );
                  })}
                  <Divider label="Page sections" />
                  {PAGE_SECTIONS_META.map((sec) => (
                    <Checkbox
                      key={sec.id}
                      checked={settings.sections[sec.id]}
                      onCheckedChange={(v) => settings.setSectionVisible(sec.id, v)}
                      label={sec.title}
                      description={sec.description}
                    />
                  ))}
                </Stack>
              </Modal.Body>
              <Modal.Footer>
                <Button variant="secondary" onClick={() => setStep('welcome')}>
                  Back
                </Button>
                <Button variant="primary" onClick={() => finish(true)}>
                  Get started
                </Button>
              </Modal.Footer>
            </>
          )}
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  );
}

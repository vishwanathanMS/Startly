import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { Tour, useTour, type TourStep } from '@/components/tour';
import { renderWithProviders } from '../utils/renderWithProviders';

function TourHarness({ autoStart = false }: { autoStart?: boolean }) {
  const steps: TourStep[] = [
    {
      id: 'welcome',
      type: 'dialog',
      title: 'Welcome to Startly',
      description: 'Quick walkthrough.',
      actions: [
        { label: 'Skip', action: 'skip', variant: 'ghost' },
        { label: 'Next', action: 'next', variant: 'primary' },
      ],
    },
    {
      id: 'palette',
      type: 'floating',
      title: 'Command palette',
      description: 'Press Ctrl+K anywhere.',
      actions: [
        { label: 'Back', action: 'prev', variant: 'secondary' },
        { label: 'Finish', action: 'finish', variant: 'primary' },
      ],
    },
  ];

  const tour = useTour({ steps, keyboardNavigation: true });

  return (
    <div>
      <button type="button" onClick={() => tour.start()}>
        Start tour
      </button>
      {autoStart && !tour.open && tour.status === 'idle' ? (
        <button type="button" onClick={() => tour.start()}>
          Auto
        </button>
      ) : null}
      <Tour.Root tour={tour}>
        <Tour.Backdrop />
        <Tour.Spotlight />
        <Tour.Positioner>
          <Tour.Content>
            <Tour.Arrow>
              <Tour.ArrowTip />
            </Tour.Arrow>
            <Tour.Title />
            <Tour.Description />
            <Tour.ProgressText />
            <Tour.CloseTrigger />
            <Tour.Actions>
              <Tour.ActionTrigger />
            </Tour.Actions>
          </Tour.Content>
        </Tour.Positioner>
      </Tour.Root>
    </div>
  );
}

describe('Tour', () => {
  it('completes multi-step dialog/floating flow via actions and keyboard', async () => {
    const user = userEvent.setup();
    renderWithProviders(<TourHarness />);

    await user.click(screen.getByRole('button', { name: 'Start tour' }));
    expect(screen.getByRole('dialog', { name: 'Welcome to Startly' })).toBeInTheDocument();
    expect(screen.getByText('1 of 2')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('dialog', { name: 'Command palette' })).toBeInTheDocument();
    expect(screen.getByText('2 of 2')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('passes axe when open in light and dark themes', async () => {
    const user = userEvent.setup();
    const light = renderWithProviders(<TourHarness />, { theme: 'light' });
    await user.click(screen.getByRole('button', { name: 'Start tour' }));
    expect(await axe(document.body)).toHaveNoViolations();
    light.unmount();

    renderWithProviders(<TourHarness />, { theme: 'dark' });
    await user.click(screen.getByRole('button', { name: 'Start tour' }));
    expect(await axe(document.body)).toHaveNoViolations();
  });
});

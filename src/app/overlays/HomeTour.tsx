import { Tour } from '@/components';
import type { useHomeTourController } from './useHomeTourController';

/**
 * Renders the Startly v2 Home onboarding Tour overlay.
 */
export function HomeTour({ tour }: { tour: ReturnType<typeof useHomeTourController> }) {
  return (
    <Tour.Root tour={tour}>
      <Tour.Backdrop />
      <Tour.Spotlight />
      <Tour.Positioner>
        <Tour.Content>
          <Tour.Arrow>
            <Tour.ArrowTip />
          </Tour.Arrow>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Tour.ProgressText />
            <Tour.CloseTrigger />
          </div>
          <Tour.Title />
          <Tour.Description />
          <Tour.Actions>
            <Tour.ActionTrigger />
          </Tour.Actions>
        </Tour.Content>
      </Tour.Positioner>
    </Tour.Root>
  );
}

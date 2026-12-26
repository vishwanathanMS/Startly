import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Toast, useToast } from '@/components/toast';
import { renderWithProviders } from '../utils/renderWithProviders';

function ToastTrigger({ onUndo }: { onUndo: () => void }) {
  const toast = useToast();
  return (
    <div>
      <button
        type="button"
        onClick={() =>
          toast.show({
            title: 'Shortcut removed',
            duration: 0,
            action: { label: 'Undo', onClick: onUndo },
          })
        }
      >
        Remove
      </button>
      <button
        type="button"
        onClick={() => {
          toast.show({ title: 'T1', duration: 0 });
          toast.show({ title: 'T2', duration: 0 });
          toast.show({ title: 'T3', duration: 0 });
          toast.show({ title: 'T4', duration: 0 });
        }}
      >
        Flood
      </button>
    </div>
  );
}

describe('Toast', () => {
  it('shows undo toast, invokes action, and enforces maxVisible cap of 3', async () => {
    const user = userEvent.setup();
    const onUndo = vi.fn();

    renderWithProviders(
      <Toast.Provider maxVisible={3}>
        <ToastTrigger onUndo={onUndo} />
      </Toast.Provider>,
    );

    await user.click(screen.getByRole('button', { name: 'Remove' }));
    expect(screen.getByText('Shortcut removed')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(onUndo).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('Shortcut removed')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Flood' }));
    expect(screen.queryByText('T1')).not.toBeInTheDocument();
    expect(screen.getByText('T2')).toBeInTheDocument();
    expect(screen.getByText('T4')).toBeInTheDocument();
  });
});

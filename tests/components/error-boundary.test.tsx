import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ErrorBoundary } from '@/components/error-boundary';
import { renderWithProviders } from '../utils/renderWithProviders';

function Boom({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) throw new Error('Widget crashed');
  return <div>Recovered</div>;
}

describe('ErrorBoundary', () => {
  it('catches errors, invokes onError, and resets via Retry or resetKeys', async () => {
    const user = userEvent.setup();
    const consoleErr = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const onError = vi.fn();

    const { rerender } = renderWithProviders(
      <ErrorBoundary onError={onError} resetKeys={[1]}>
        <Boom shouldThrow />
      </ErrorBoundary>,
    );

    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    expect(screen.getByText('Widget crashed')).toBeInTheDocument();
    expect(onError).toHaveBeenCalledTimes(1);

    rerender(
      <ErrorBoundary onError={onError} resetKeys={[2]}>
        <Boom shouldThrow={false} />
      </ErrorBoundary>,
    );

    expect(screen.getByText('Recovered')).toBeInTheDocument();

    rerender(
      <ErrorBoundary onError={onError} resetKeys={[3]}>
        <Boom shouldThrow />
      </ErrorBoundary>,
    );
    await user.click(screen.getByRole('button', { name: 'Retry' }));
    expect(screen.getByText('Something went wrong')).toBeInTheDocument();

    consoleErr.mockRestore();
  });
});

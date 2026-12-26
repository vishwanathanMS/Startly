import { Component, type ErrorInfo } from 'react';
import { EmptyState } from '@/components/empty-state';
import { Button } from '@/components/button';
import { Icon } from '@/components/icon';

/** Indicates error context passed to a custom ErrorBoundary fallback renderer. */
export interface ErrorBoundaryFallbackContext {
  /** Indicates the caught runtime error. */
  error: Error;
  /** Indicates a function clearing the error and retrying render. */
  reset: () => void;
}

/** Indicates configuration props for ErrorBoundary widget isolation. */
export interface ErrorBoundaryProps {
  /** Indicates the protected child subtree. */
  children: React.ReactNode;
  /** Indicates fallback UI or render function overriding default EmptyState. */
  fallback?: React.ReactNode | ((ctx: ErrorBoundaryFallbackContext) => React.ReactNode);
  /** Indicates an optional error reporting callback. */
  onError?: (error: Error, info: ErrorInfo) => void;
  /** Indicates keys that auto-reset the boundary when changed. */
  resetKeys?: unknown[];
}

interface ErrorBoundaryState {
  error: Error | null;
}

/**
 * Class ErrorBoundary isolating failing widgets from blanking the start page.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    this.props.onError?.(error, info);
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps): void {
    if (!this.state.error) return;
    const prevKeys = prevProps.resetKeys ?? [];
    const nextKeys = this.props.resetKeys ?? [];
    if (
      prevKeys.length !== nextKeys.length ||
      prevKeys.some((key, idx) => !Object.is(key, nextKeys[idx]))
    ) {
      this.reset();
    }
  }

  reset = (): void => {
    this.setState({ error: null });
  };

  render(): React.ReactNode {
    const { error } = this.state;
    const { children, fallback } = this.props;

    if (!error) return children;
    if (typeof fallback === 'function') {
      return fallback({ error, reset: this.reset });
    }
    if (fallback !== undefined) {
      return fallback;
    }

    return (
      <EmptyState
        compact
        icon={<Icon name="alert-triangle" size={20} />}
        title="Something went wrong"
        description={error.message || 'This widget encountered an unexpected error.'}
        action={
          <Button size="sm" variant="secondary" onClick={this.reset}>
            Retry
          </Button>
        }
      />
    );
  }
}

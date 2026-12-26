import type React from 'react';

/** Indicates a registered live preview, usage snippet, and accessibility notes for a component doc page. */
export interface ComponentPreviewEntry {
  /** Indicates the live interactive component preview renderer. */
  render: () => React.ReactNode;
  /** Indicates the canonical JSX/TSX usage snippet shown in CodeBlock. */
  code: string;
  /** Indicates key accessibility behaviors verified for this component. */
  a11y: string[];
}

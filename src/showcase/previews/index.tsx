import { foundationPreviews } from './foundations';
import { primitivePreviews } from './primitives';
import { formPreviews } from './forms';
import { surfacePreviews } from './surfaces';
import { overlayPreviews } from './overlays';
import { dataPreviews } from './data';
import type { ComponentPreviewEntry } from './types';

export type { ComponentPreviewEntry } from './types';

/** Registry mapping every documented component slug to its live preview, snippet, and a11y notes. */
export const COMPONENT_PREVIEWS: Record<string, ComponentPreviewEntry> = {
  ...foundationPreviews,
  ...primitivePreviews,
  ...formPreviews,
  ...surfacePreviews,
  ...overlayPreviews,
  ...dataPreviews,
};

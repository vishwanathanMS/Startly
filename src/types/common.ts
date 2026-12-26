/** Indicates the standard compact or medium size scale. */
export type Size = 'sm' | 'md';

/** Indicates the extended size scale for larger surfaces or indicators. */
export type ExtendedSize = 'sm' | 'md' | 'lg';

/** Indicates the preferred placement of a floating overlay relative to its anchor. */
export type Placement =
  | 'top'
  | 'top-start'
  | 'top-end'
  | 'bottom'
  | 'bottom-start'
  | 'bottom-end'
  | 'left'
  | 'left-start'
  | 'left-end'
  | 'right'
  | 'right-start'
  | 'right-end';

/** Indicates horizontal and vertical pixel offsets applied between anchor and floating element. */
export interface PositionOffset {
  /** Indicates horizontal pixel offset. @default 0 */
  x?: number;
  /** Indicates vertical pixel offset. @default 6 */
  y?: number;
}

/** Indicates a non-DOM virtual anchor used for pointer-based positioning. */
export interface VirtualElement {
  /** Indicates a function returning the anchor bounding rectangle in viewport coordinates. */
  getBoundingClientRect: () => DOMRect;
}

/** Indicates either a DOM element ref or a virtual coordinate anchor. */
export type AnchorRef = React.RefObject<HTMLElement | null> | VirtualElement;

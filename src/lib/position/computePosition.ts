import type { Placement, PositionOffset } from '@/types/common';

/** Indicates the base geometric rectangle dimensions used by computePosition. */
export interface Rect {
  /** Indicates the left coordinate in viewport pixels. */
  left: number;
  /** Indicates the top coordinate in viewport pixels. */
  top: number;
  /** Indicates element width in pixels. */
  width: number;
  /** Indicates element height in pixels. */
  height: number;
  /** Indicates the right coordinate (left + width). */
  right: number;
  /** Indicates the bottom coordinate (top + height). */
  bottom: number;
}

/** Indicates floating overlay dimensions measured prior to positioning. */
export interface FloatingSize {
  /** Indicates floating width in pixels. */
  width: number;
  /** Indicates floating height in pixels. */
  height: number;
}

/** Indicates configuration options for pure computePosition calculations. */
export interface PositionOptions {
  /** Indicates preferred side and alignment relative to the anchor. @default 'bottom' */
  placement?: Placement;
  /** Indicates horizontal (x) and vertical (y) pixel offsets. @default { x: 0, y: 6 } */
  offset?: PositionOffset;
  /** Indicates whether the overlay flips sides when overflowing the boundary. @default true */
  flip?: boolean;
  /** Indicates whether the overlay shifts along the cross axis to stay visible. @default true */
  shift?: boolean;
  /** Indicates minimum boundary clearance in pixels. @default 8 */
  padding?: number;
  /** Indicates arrow square size in pixels (0 disables arrow math). @default 0 */
  arrowSize?: number;
  /** Indicates minimum distance keeping arrow away from rounded corners. @default 8 */
  arrowPadding?: number;
  /** Indicates whether floating width matches anchor width. @default false */
  matchAnchorWidth?: boolean;
  /** Indicates clipping boundary rect or viewport fallback. */
  boundary?: Rect;
}

/** Indicates computed arrow coordinates relative to the floating element. */
export interface ComputedArrowPosition {
  /** Indicates horizontal arrow offset in pixels (top/bottom placements). */
  x?: number;
  /** Indicates vertical arrow offset in pixels (left/right placements). */
  y?: number;
  /** Indicates which edge of the floating box holds the arrow. */
  side: 'top' | 'bottom' | 'left' | 'right';
}

/** Indicates pure geometry output returned by computePosition. */
export interface ComputedPosition {
  /** Indicates final viewport X coordinate in pixels. */
  x: number;
  /** Indicates final viewport Y coordinate in pixels. */
  y: number;
  /** Indicates final resolved placement after flip/shift. */
  placement: Placement;
  /** Indicates optional arrow placement coordinates. */
  arrow?: ComputedArrowPosition;
}

type Side = 'top' | 'bottom' | 'left' | 'right';
type Align = 'start' | 'center' | 'end';

function parsePlacement(placement: Placement): { side: Side; align: Align } {
  const [side, align] = placement.split('-') as [Side, Align | undefined];
  return { side, align: align ?? 'center' };
}

function oppositeSide(side: Side): Side {
  switch (side) {
    case 'top':
      return 'bottom';
    case 'bottom':
      return 'top';
    case 'left':
      return 'right';
    case 'right':
      return 'left';
  }
}

function buildPlacement(side: Side, align: Align): Placement {
  return align === 'center' ? side : (`${side}-${align}` as Placement);
}

function getBaseCoords(
  anchor: Rect,
  floating: FloatingSize,
  side: Side,
  align: Align,
  offset: Required<PositionOffset>,
): { x: number; y: number } {
  let x = 0;
  let y = 0;

  // Main axis placement + directional offset
  if (side === 'top') {
    y = anchor.top - floating.height - offset.y;
  } else if (side === 'bottom') {
    y = anchor.bottom + offset.y;
  } else if (side === 'left') {
    x = anchor.left - floating.width - offset.x;
  } else {
    x = anchor.right + offset.x;
  }

  // Cross axis alignment
  if (side === 'top' || side === 'bottom') {
    if (align === 'start') x = anchor.left + offset.x;
    else if (align === 'end') x = anchor.right - floating.width + offset.x;
    else x = anchor.left + anchor.width / 2 - floating.width / 2 + offset.x;
  } else {
    if (align === 'start') y = anchor.top + offset.y;
    else if (align === 'end') y = anchor.bottom - floating.height + offset.y;
    else y = anchor.top + anchor.height / 2 - floating.height / 2 + offset.y;
  }

  return { x, y };
}

function visibleArea(
  x: number,
  y: number,
  floating: FloatingSize,
  boundary: Rect,
): number {
  const left = Math.max(x, boundary.left);
  const top = Math.max(y, boundary.top);
  const right = Math.min(x + floating.width, boundary.right);
  const bottom = Math.min(y + floating.height, boundary.bottom);
  return Math.max(0, right - left) * Math.max(0, bottom - top);
}

function clamp(value: number, min: number, max: number): number {
  if (min > max) return min;
  return Math.min(Math.max(value, min), max);
}

/**
 * Pure positioning geometry engine computing floating coordinates, flip, shift,
 * and clamped arrow offsets with zero DOM dependencies.
 */
export function computePosition(
  anchorRect: Rect,
  rawFloatingSize: FloatingSize,
  options: PositionOptions = {},
): ComputedPosition {
  const {
    placement = 'bottom',
    offset: rawOffset,
    flip = true,
    shift = true,
    padding = 8,
    arrowSize = 0,
    arrowPadding = 8,
    matchAnchorWidth = false,
    boundary = { left: 0, top: 0, width: 1280, height: 800, right: 1280, bottom: 800 },
  } = options;

  const offset: Required<PositionOffset> = {
    x: rawOffset?.x ?? 0,
    y: rawOffset?.y ?? 6,
  };

  const floating: FloatingSize = matchAnchorWidth
    ? { width: anchorRect.width, height: rawFloatingSize.height }
    : rawFloatingSize;

  const { side: initialSide, align } = parsePlacement(placement);

  // Pick best side if flip is enabled
  let resolvedSide: Side = initialSide;
  let coords = getBaseCoords(anchorRect, floating, initialSide, align, offset);

  const innerBoundary: Rect = {
    left: boundary.left + padding,
    top: boundary.top + padding,
    right: boundary.right - padding,
    bottom: boundary.bottom - padding,
    width: Math.max(0, boundary.width - padding * 2),
    height: Math.max(0, boundary.height - padding * 2),
  };

  if (flip) {
    const fullArea = floating.width * floating.height;
    const currentVisible = visibleArea(coords.x, coords.y, floating, innerBoundary);
    if (currentVisible < fullArea) {
      const candidates: Side[] = [
        initialSide,
        oppositeSide(initialSide),
        ...(['top', 'bottom', 'left', 'right'] as Side[]).filter(
          (s) => s !== initialSide && s !== oppositeSide(initialSide),
        ),
      ];

      let bestSide = initialSide;
      let bestArea = currentVisible;
      let bestCoords = coords;

      for (const candidate of candidates) {
        const candidateCoords = getBaseCoords(anchorRect, floating, candidate, align, offset);
        const area = visibleArea(candidateCoords.x, candidateCoords.y, floating, innerBoundary);
        if (area > bestArea) {
          bestArea = area;
          bestSide = candidate;
          bestCoords = candidateCoords;
        }
      }

      resolvedSide = bestSide;
      coords = bestCoords;
    }
  }

  let { x, y } = coords;

  if (shift) {
    const maxX = Math.max(innerBoundary.left, innerBoundary.right - floating.width);
    const maxY = Math.max(innerBoundary.top, innerBoundary.bottom - floating.height);
    x = clamp(x, innerBoundary.left, maxX);
    y = clamp(y, innerBoundary.top, maxY);
  }

  const resolvedPlacement = buildPlacement(resolvedSide, align);

  let arrow: ComputedArrowPosition | undefined;
  if (arrowSize > 0) {
    const arrowSide = oppositeSide(resolvedSide);
    if (resolvedSide === 'top' || resolvedSide === 'bottom') {
      const anchorCenterX = anchorRect.left + anchorRect.width / 2;
      const rawArrowX = anchorCenterX - x - arrowSize / 2;
      arrow = {
        side: arrowSide,
        x: Math.round(clamp(rawArrowX, arrowPadding, floating.width - arrowPadding - arrowSize)),
      };
    } else {
      const anchorCenterY = anchorRect.top + anchorRect.height / 2;
      const rawArrowY = anchorCenterY - y - arrowSize / 2;
      arrow = {
        side: arrowSide,
        y: Math.round(clamp(rawArrowY, arrowPadding, floating.height - arrowPadding - arrowSize)),
      };
    }
  }

  return {
    x: Math.round(x),
    y: Math.round(y),
    placement: resolvedPlacement,
    arrow,
  };
}

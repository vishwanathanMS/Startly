import { describe, expect, it } from 'vitest';
import { computePosition, type Rect } from '@/lib/position';
import type { Placement } from '@/types/common';

const boundary: Rect = { left: 0, top: 0, width: 1000, height: 800, right: 1000, bottom: 800 };
const centerAnchor: Rect = { left: 450, top: 380, width: 100, height: 40, right: 550, bottom: 420 };
const floating = { width: 200, height: 80 };

describe('computePosition', () => {
  const cases: { placement: Placement; x: number; y: number }[] = [
    { placement: 'top', x: 400, y: 294 },
    { placement: 'top-start', x: 450, y: 294 },
    { placement: 'top-end', x: 350, y: 294 },
    { placement: 'bottom', x: 400, y: 426 },
    { placement: 'bottom-start', x: 450, y: 426 },
    { placement: 'bottom-end', x: 350, y: 426 },
    { placement: 'left', x: 250, y: 366 },
    { placement: 'left-start', x: 250, y: 386 },
    { placement: 'left-end', x: 250, y: 346 },
    { placement: 'right', x: 550, y: 366 },
    { placement: 'right-start', x: 550, y: 386 },
    { placement: 'right-end', x: 550, y: 346 },
  ];

  it.each(cases)('computes base placement $placement accurately', ({ placement, x, y }) => {
    const res = computePosition(centerAnchor, floating, {
      placement,
      offset: { x: 0, y: 6 },
      boundary,
    });
    expect(res.placement).toBe(placement);
    expect(res.x).toBe(x);
    expect(res.y).toBe(y);
  });

  it('applies custom { x, y } offset on both axes', () => {
    const res = computePosition(centerAnchor, floating, {
      placement: 'bottom-start',
      offset: { x: 12, y: 16 },
      boundary,
    });
    expect(res.x).toBe(462);
    expect(res.y).toBe(436);
  });

  it('flips from bottom to top near the bottom edge', () => {
    const nearBottom: Rect = { left: 400, top: 750, width: 100, height: 40, right: 500, bottom: 790 };
    const res = computePosition(nearBottom, floating, {
      placement: 'bottom',
      offset: { x: 0, y: 8 },
      boundary,
    });
    expect(res.placement).toBe('top');
    expect(res.y).toBe(662);
  });

  it('flips from right to left near the right edge', () => {
    const nearRight: Rect = { left: 900, top: 380, width: 80, height: 40, right: 980, bottom: 420 };
    const res = computePosition(nearRight, floating, {
      placement: 'right',
      offset: { x: 10, y: 0 },
      boundary,
    });
    expect(res.placement).toBe('left');
    expect(res.x).toBe(690);
  });

  it('shifts along cross axis and clamps arrow inside rounded corners', () => {
    const nearLeft: Rect = { left: 4, top: 380, width: 40, height: 40, right: 44, bottom: 420 };
    const res = computePosition(nearLeft, floating, {
      placement: 'bottom',
      flip: false,
      arrowSize: 8,
      arrowPadding: 10,
      padding: 8,
      boundary,
    });
    expect(res.x).toBe(8);
    expect(res.arrow).toEqual({ side: 'top', x: 12 });
  });

  it('supports matchAnchorWidth for Select dropdowns', () => {
    const res = computePosition(centerAnchor, { width: 50, height: 120 }, {
      placement: 'bottom-start',
      matchAnchorWidth: true,
      boundary,
    });
    expect(res.x).toBe(450);
  });

  it('handles zero-size anchors and oversized floating elements without NaN', () => {
    const zeroAnchor: Rect = { left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0 };
    const res = computePosition(zeroAnchor, { width: 1200, height: 900 }, {
      placement: 'bottom',
      boundary,
    });
    expect(Number.isFinite(res.x)).toBe(true);
    expect(Number.isFinite(res.y)).toBe(true);
    expect(res.x).toBe(8);
    expect(res.y).toBe(8);
  });
});

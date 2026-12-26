import { useCallback, useLayoutEffect, useMemo, useState } from 'react';
import {
  computePosition,
  type PositionOptions,
  type Rect,
} from '@/lib/position';
import type { AnchorRef, Placement } from '@/types/common';

/** Indicates parameters accepted by the usePosition React hook. */
export interface UsePositionParams {
  /** Indicates the anchor element ref or virtual coordinate anchor. */
  anchor: AnchorRef | null;
  /** Indicates the ref pointing to the floating overlay DOM element. */
  floatingRef: React.RefObject<HTMLElement | null>;
  /** Indicates whether positioning listeners are active (only while open). */
  open: boolean;
  /** Indicates optional placement, offset, flip, shift, and arrow rules. */
  options?: PositionOptions;
}

/** Indicates computed positioning styles and metadata returned by usePosition. */
export interface UsePositionResult {
  /** Indicates inline CSS styles positioning the floating element. */
  styles: React.CSSProperties;
  /** Indicates the resolved placement string after flip/shift. */
  placement: Placement;
  /** Indicates inline CSS styles positioning an optional arrow element. */
  arrowStyles: React.CSSProperties;
  /** Indicates whether the first valid measurement completed. */
  isPositioned: boolean;
  /** Indicates an imperative helper forcing immediate recalculation. */
  update: () => void;
}

function getAnchorRect(anchor: AnchorRef | null): Rect | null {
  if (!anchor) return null;
  const target = 'current' in anchor ? anchor.current : anchor;
  if (!target) return null;
  const rect = target.getBoundingClientRect();
  return {
    left: rect.left,
    top: rect.top,
    width: rect.width,
    height: rect.height,
    right: rect.right,
    bottom: rect.bottom,
  };
}

function getViewportRect(): Rect {
  return {
    left: 0,
    top: 0,
    width: window.innerWidth,
    height: window.innerHeight,
    right: window.innerWidth,
    bottom: window.innerHeight,
  };
}

/**
 * React hook wrapping pure computePosition with ResizeObserver, scroll, and resize tracking.
 */
export function usePosition({
  anchor,
  floatingRef,
  open,
  options,
}: UsePositionParams): UsePositionResult {
  const initialPlacement: Placement = options?.placement ?? 'bottom';
  const [state, setState] = useState<{
    x: number;
    y: number;
    placement: Placement;
    arrow?: { x?: number; y?: number; side: 'top' | 'bottom' | 'left' | 'right' };
    width?: number;
    isPositioned: boolean;
  }>({
    x: 0,
    y: 0,
    placement: initialPlacement,
    isPositioned: false,
  });

  const placementOpt = options?.placement;
  const offsetX = options?.offset?.x;
  const offsetY = options?.offset?.y;
  const flip = options?.flip;
  const shift = options?.shift;
  const padding = options?.padding;
  const arrowSize = options?.arrowSize;
  const arrowPadding = options?.arrowPadding;
  const matchAnchorWidth = options?.matchAnchorWidth;
  const boundary = options?.boundary;

  const update = useCallback(() => {
    if (!open) return;
    const anchorRect = getAnchorRect(anchor);
    const floatingEl = floatingRef.current;
    if (!anchorRect || !floatingEl) return;

    const floatRect = floatingEl.getBoundingClientRect();
    const result = computePosition(
      anchorRect,
      { width: floatRect.width, height: floatRect.height },
      {
        placement: placementOpt,
        offset:
          offsetX !== undefined || offsetY !== undefined
            ? { x: offsetX, y: offsetY }
            : undefined,
        flip,
        shift,
        padding,
        arrowSize,
        arrowPadding,
        matchAnchorWidth,
        boundary: boundary ?? getViewportRect(),
      },
    );

    setState({
      x: result.x,
      y: result.y,
      placement: result.placement,
      arrow: result.arrow,
      width: matchAnchorWidth ? anchorRect.width : undefined,
      isPositioned: true,
    });
  }, [
    anchor,
    floatingRef,
    open,
    placementOpt,
    offsetX,
    offsetY,
    flip,
    shift,
    padding,
    arrowSize,
    arrowPadding,
    matchAnchorWidth,
    boundary,
  ]);

  useLayoutEffect(() => {
    if (!open) return;
    let rafId = 0;

    const scheduleUpdate = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();

    window.addEventListener('resize', scheduleUpdate);
    window.addEventListener('scroll', scheduleUpdate, true);

    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(scheduleUpdate) : null;

    if (observer) {
      if (floatingRef.current) observer.observe(floatingRef.current);
      if (anchor && 'current' in anchor && anchor.current) {
        observer.observe(anchor.current);
      }
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', scheduleUpdate);
      window.removeEventListener('scroll', scheduleUpdate, true);
      observer?.disconnect();
    };
  }, [anchor, floatingRef, open, update]);

  const styles = useMemo<React.CSSProperties>(
    () => ({
      position: 'fixed',
      top: 0,
      left: 0,
      transform: `translate3d(${state.x}px, ${state.y}px, 0)`,
      visibility: state.isPositioned ? 'visible' : 'hidden',
      ...(state.width !== undefined ? { width: `${state.width}px` } : {}),
    }),
    [state.isPositioned, state.width, state.x, state.y],
  );

  const arrowX = state.arrow?.x;
  const arrowY = state.arrow?.y;
  const hasArrow = Boolean(state.arrow);
  const arrowStyles = useMemo<React.CSSProperties>(
    () =>
      hasArrow
        ? {
            position: 'absolute',
            ...(arrowX !== undefined ? { left: `${arrowX}px` } : {}),
            ...(arrowY !== undefined ? { top: `${arrowY}px` } : {}),
          }
        : {},
    [arrowX, arrowY, hasArrow],
  );

  return {
    styles,
    placement: state.placement,
    arrowStyles,
    isPositioned: state.isPositioned,
    update,
  };
}

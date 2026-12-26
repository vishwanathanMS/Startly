import {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/cn';
import { mergeRefs } from '@/lib/mergeRefs';
import { usePosition } from '@/hooks/usePosition';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import type { TourController, TourStepAction } from '@/hooks/useTour';
import type { VirtualElement } from '@/types/common';
import styles from './Tour.module.scss';

interface TourContextValue {
  tour: TourController;
  titleId: string;
  descId: string;
  floatingRef: React.RefObject<HTMLDivElement | null>;
  contentRef: React.RefObject<HTMLDivElement | null>;
  spotlightRect: { x: number; y: number; width: number; height: number } | null;
  arrowStyles: React.CSSProperties;
  setArrowStyles: React.Dispatch<React.SetStateAction<React.CSSProperties>>;
}

const TourContext = createContext<TourContextValue | null>(null);

function useTourContext(): TourContextValue {
  const ctx = useContext(TourContext);
  if (!ctx) throw new Error('Tour sub-components must be used inside Tour.Root.');
  return ctx;
}

/** Indicates configuration props for Tour.Root wrapping the compound Tour anatomy. */
export interface TourRootProps {
  /** Indicates the controller instance returned by useTour(). */
  tour: TourController;
  /** Indicates Tour sub-components. */
  children: React.ReactNode;
}

const SPOTLIGHT_PADDING = 8;

function TourRoot({ tour, children }: TourRootProps) {
  const uid = useId();
  const titleId = `tour-title-${uid}`;
  const descId = `tour-desc-${uid}`;
  const floatingRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [arrowStyles, setArrowStyles] = useState<React.CSSProperties>({});
  const [spotlightRect, setSpotlightRect] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);

  const isDialogLike = tour.step?.type === 'dialog' || tour.step?.type === 'floating';
  useFocusTrap(contentRef, tour.open && Boolean(isDialogLike), { restoreFocus: true });

  // Measure target spotlight rect with resize/scroll/ResizeObserver
  useLayoutEffect(() => {
    const el = tour.targetEl;
    if (!tour.open || !el) {
      return;
    }

    const measure = () => {
      const r = el.getBoundingClientRect();
      setSpotlightRect({
        x: r.left - SPOTLIGHT_PADDING,
        y: r.top - SPOTLIGHT_PADDING,
        width: r.width + SPOTLIGHT_PADDING * 2,
        height: r.height + SPOTLIGHT_PADDING * 2,
      });
    };

    let raf = 0;
    const schedule = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('resize', schedule);
    window.addEventListener('scroll', schedule, true);
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : null;
    observer?.observe(el);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('scroll', schedule, true);
      observer?.disconnect();
    };
  }, [tour.open, tour.targetEl]);

  // Keyboard navigation
  useEffect(() => {
    if (!tour.open || !tour.keyboardNavigation) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        tour.dismiss();
      } else if (event.key === 'ArrowRight' && tour.step?.type !== 'wait') {
        event.preventDefault();
        tour.next();
      } else if (event.key === 'ArrowLeft' && tour.hasPrevStep) {
        event.preventDefault();
        tour.prev();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [tour]);

  const ctx = useMemo<TourContextValue>(
    () => ({
      tour,
      titleId,
      descId,
      floatingRef,
      contentRef,
      spotlightRect: tour.targetEl ? spotlightRect : null,
      arrowStyles,
      setArrowStyles,
    }),
    [arrowStyles, descId, spotlightRect, titleId, tour],
  );

  if (!tour.open || !tour.step || typeof document === 'undefined') return null;

  const announcement =
    tour.step.type === 'wait'
      ? ''
      : `Step ${tour.getProgressText()}: ${tour.step.title ?? ''}`;

  return createPortal(
    <TourContext.Provider value={ctx}>
      {children}
      <span className="sr-only" aria-live="polite">
        {announcement}
      </span>
    </TourContext.Provider>,
    document.body,
  );
}
TourRoot.displayName = 'Tour.Root';

const TourBackdrop = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...rest }, ref) => {
    const { tour, spotlightRect } = useTourContext();
    if (!tour.step || tour.step.backdrop === false || tour.step.type === 'wait') return null;

    return (
      <div
        ref={ref}
        aria-hidden="true"
        data-scope="tour"
        data-part="backdrop"
        data-state="open"
        data-type={tour.step.type}
        data-has-spotlight={spotlightRect ? '' : undefined}
        className={cn(styles.backdrop, className)}
        {...rest}
      />
    );
  },
);
TourBackdrop.displayName = 'Tour.Backdrop';

const TourSpotlight = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, style, ...rest }, ref) => {
    const { tour, spotlightRect } = useTourContext();
    if (!tour.step || !spotlightRect) return null;

    const vars = {
      '--spotlight-x': `${spotlightRect.x}px`,
      '--spotlight-y': `${spotlightRect.y}px`,
      '--spotlight-width': `${spotlightRect.width}px`,
      '--spotlight-height': `${spotlightRect.height}px`,
    } as React.CSSProperties;

    return (
      <div
        ref={ref}
        aria-hidden="true"
        data-scope="tour"
        data-part="spotlight"
        data-state="open"
        data-type={tour.step.type}
        data-step={tour.step.id}
        className={cn(styles.spotlight, className)}
        style={{ ...vars, ...style }}
        {...rest}
      />
    );
  },
);
TourSpotlight.displayName = 'Tour.Spotlight';

const TourPositioner = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, style, ...rest }, ref) => {
    const { tour, floatingRef, spotlightRect, setArrowStyles } = useTourContext();
    const step = tour.step;

    const virtualAnchor = useMemo<VirtualElement | null>(() => {
      if (!spotlightRect) return null;
      return {
        getBoundingClientRect: () =>
          ({
            left: spotlightRect.x,
            top: spotlightRect.y,
            width: spotlightRect.width,
            height: spotlightRect.height,
            right: spotlightRect.x + spotlightRect.width,
            bottom: spotlightRect.y + spotlightRect.height,
            x: spotlightRect.x,
            y: spotlightRect.y,
            toJSON: () => ({}),
          }) as DOMRect,
      };
    }, [spotlightRect]);

    const isTooltip = step?.type === 'tooltip';
    const pos = usePosition({
      anchor: isTooltip ? virtualAnchor : null,
      floatingRef,
      open: tour.open && Boolean(isTooltip && virtualAnchor),
      options: {
        placement: step?.placement ?? 'bottom',
        offset: step?.offset ?? { x: 0, y: 12 },
        arrowSize: step?.arrow === false ? 0 : 10,
      },
    });

    useEffect(() => {
      if (!isTooltip) return;
      setArrowStyles((prev) =>
        prev.left === pos.arrowStyles.left && prev.top === pos.arrowStyles.top
          ? prev
          : pos.arrowStyles,
      );
    }, [isTooltip, pos.arrowStyles, setArrowStyles]);

    if (!step || step.type === 'wait') return null;

    return (
      <div
        ref={mergeRefs(floatingRef, ref)}
        data-scope="tour"
        data-part="positioner"
        data-state="open"
        data-type={step.type}
        data-step={step.id}
        data-placement={isTooltip ? pos.placement : undefined}
        className={cn(styles.positioner, className)}
        style={isTooltip ? { ...pos.styles, ...style } : style}
        {...rest}
      />
    );
  },
);
TourPositioner.displayName = 'Tour.Positioner';

const TourContent = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...rest }, ref) => {
    const { tour, titleId, descId, contentRef } = useTourContext();
    if (!tour.step || tour.step.type === 'wait') return null;
    const isModal = tour.step.type === 'dialog' || tour.step.type === 'floating';

    return (
      <div
        ref={mergeRefs(contentRef, ref)}
        role="dialog"
        aria-modal={isModal}
        aria-labelledby={titleId}
        aria-describedby={descId}
        tabIndex={-1}
        data-scope="tour"
        data-part="content"
        data-state="open"
        data-type={tour.step.type}
        data-step={tour.step.id}
        className={cn(styles.content, className)}
        {...rest}
      />
    );
  },
);
TourContent.displayName = 'Tour.Content';

const TourArrow = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, style, ...rest }, ref) => {
    const { tour, arrowStyles } = useTourContext();
    if (tour.step?.type !== 'tooltip' || tour.step.arrow === false) return null;

    return (
      <div
        ref={ref}
        aria-hidden="true"
        data-scope="tour"
        data-part="arrow"
        className={cn(styles.arrow, className)}
        style={{ ...arrowStyles, ...style }}
        {...rest}
      />
    );
  },
);
TourArrow.displayName = 'Tour.Arrow';

const TourArrowTip = forwardRef<HTMLSpanElement, React.HTMLAttributes<HTMLSpanElement>>(
  ({ className, ...rest }, ref) => (
    <span
      ref={ref}
      aria-hidden="true"
      data-scope="tour"
      data-part="arrow-tip"
      className={cn(styles.arrowTip, className)}
      {...rest}
    />
  ),
);
TourArrowTip.displayName = 'Tour.ArrowTip';

const TourTitle = forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, children, ...rest }, ref) => {
    const { tour, titleId } = useTourContext();
    return (
      <h2
        ref={ref}
        id={titleId}
        data-scope="tour"
        data-part="title"
        className={cn(styles.title, className)}
        {...rest}
      >
        {children ?? tour.step?.title}
      </h2>
    );
  },
);
TourTitle.displayName = 'Tour.Title';

const TourDescription = forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, children, ...rest }, ref) => {
  const { tour, descId } = useTourContext();
  return (
    <p
      ref={ref}
      id={descId}
      data-scope="tour"
      data-part="description"
      className={cn(styles.description, className)}
      {...rest}
    >
      {children ?? tour.step?.description}
    </p>
  );
});
TourDescription.displayName = 'Tour.Description';

const TourProgressText = forwardRef<HTMLSpanElement, React.HTMLAttributes<HTMLSpanElement>>(
  ({ className, children, ...rest }, ref) => {
    const { tour } = useTourContext();
    return (
      <span
        ref={ref}
        data-scope="tour"
        data-part="progress-text"
        className={cn(styles.progress, className)}
        {...rest}
      >
        {children ?? tour.getProgressText()}
      </span>
    );
  },
);
TourProgressText.displayName = 'Tour.ProgressText';

const TourCloseTrigger = forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
  ({ 'aria-label': ariaLabel = 'Close tour', onClick, ...rest }, ref) => {
    const { tour } = useTourContext();
    return (
      <Button
        ref={ref}
        iconOnly
        size="sm"
        variant="ghost"
        data-scope="tour"
        data-part="close-trigger"
        aria-label={ariaLabel}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) tour.dismiss();
        }}
        {...rest}
      >
        <Icon name="x" size={14} />
      </Button>
    );
  },
);
TourCloseTrigger.displayName = 'Tour.CloseTrigger';

const TourActions = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...rest }, ref) => (
    <div
      ref={ref}
      data-scope="tour"
      data-part="actions"
      className={cn(styles.actions, className)}
      {...rest}
    />
  ),
);
TourActions.displayName = 'Tour.Actions';

/** Indicates props for Tour.ActionTrigger rendering step footer actions. */
export interface TourActionTriggerProps {
  /** Indicates an optional explicit action overriding step.actions iteration. */
  action?: TourStepAction;
}

function TourActionTrigger({ action }: TourActionTriggerProps) {
  const { tour } = useTourContext();
  const actions = action ? [action] : (tour.step?.actions ?? []);

  const handleAction = (kind: TourStepAction['action']) => {
    if (kind === 'next' || kind === 'finish') tour.next();
    else if (kind === 'prev') tour.prev();
    else if (kind === 'skip') tour.skip();
  };

  return (
    <>
      {actions.map((item) => (
        <Button
          key={`${item.action}-${item.label}`}
          size="sm"
          variant={item.variant ?? (item.action === 'next' || item.action === 'finish' ? 'primary' : 'secondary')}
          data-scope="tour"
          data-part="action-trigger"
          onClick={() => handleAction(item.action)}
        >
          {item.label}
        </Button>
      ))}
    </>
  );
}
TourActionTrigger.displayName = 'Tour.ActionTrigger';

/** Composite Tour namespace modeled on Ark UI Tour anatomy. */
export const Tour = {
  Root: TourRoot,
  Backdrop: TourBackdrop,
  Spotlight: TourSpotlight,
  Positioner: TourPositioner,
  Content: TourContent,
  Arrow: TourArrow,
  ArrowTip: TourArrowTip,
  Title: TourTitle,
  Description: TourDescription,
  ProgressText: TourProgressText,
  CloseTrigger: TourCloseTrigger,
  Actions: TourActions,
  ActionTrigger: TourActionTrigger,
};

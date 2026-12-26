import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { localStorageAdapter } from '@/lib/storage';
import { emitEvent } from '@/lib/events';
import type { ButtonVariant } from '@/components/button';
import type { Placement, PositionOffset } from '@/types/common';

/** Indicates the rendering mode of a Tour step. */
export type TourStepType = 'tooltip' | 'dialog' | 'floating' | 'wait';

/** Indicates the lifecycle state of a Tour controller. */
export type TourStatus =
  | 'idle'
  | 'running'
  | 'completed'
  | 'skipped'
  | 'dismissed'
  | 'not-found';

/** Indicates a footer action button rendered by Tour.ActionTrigger. */
export interface TourStepAction {
  /** Indicates the visible button text. */
  label: string;
  /** Indicates the built-in step transition invoked on click. */
  action: 'next' | 'prev' | 'skip' | 'finish';
  /** Indicates optional Button variant styling. */
  variant?: ButtonVariant;
}

/** Indicates context helpers passed into a step's effect function. */
export interface TourEffectContext {
  /** Indicates a function advancing immediately to the next step. */
  next: () => void;
  /** Indicates a function displaying step UI after async work (invalid in 'wait' steps). */
  show: () => void;
  /** Indicates a function patching current step fields dynamically. */
  update: (patch: Partial<TourStep>) => void;
}

/** Indicates a single step definition in a Tour sequence. */
export interface TourStep {
  /** Indicates the unique step identifier. */
  id: string;
  /** Indicates the presentation mode. */
  type: TourStepType;
  /** Indicates a predicate evaluated on start; false skips the step. */
  enabled?: () => boolean;
  /** Indicates the heading rendered in Tour.Title. */
  title?: string;
  /** Indicates body copy rendered in Tour.Description. */
  description?: string;
  /** Indicates a resolver returning the target element (required for 'tooltip'). */
  target?: () => HTMLElement | null;
  /** Indicates preferred tooltip placement. @default 'bottom' */
  placement?: Placement;
  /** Indicates horizontal and vertical offset from the spotlight. @default { x: 0, y: 12 } */
  offset?: PositionOffset;
  /** Indicates whether an arrow displays on tooltip steps. @default true */
  arrow?: boolean;
  /** Indicates whether the dimmed backdrop cutout renders. @default true */
  backdrop?: boolean;
  /** Indicates footer action buttons. */
  actions?: TourStepAction[];
  /** Indicates a setup effect run before opening, returning optional cleanup. */
  effect?: (ctx: TourEffectContext) => void | (() => void);
}

/** Indicates configuration options for useTour. */
export interface UseTourOptions {
  /** Indicates ordered step definitions. */
  steps: TourStep[];
  /** Indicates whether Arrow and Escape navigation are enabled. @default true */
  keyboardNavigation?: boolean;
  /** Indicates max milliseconds to wait for missing targets. @default 3000 */
  targetTimeout?: number;
  /** Indicates a custom target scroll helper. */
  scrollToTargetFn?: (el: HTMLElement) => void;
  /** Indicates a callback invoked on step transitions. */
  onStepChange?: (info: { stepId: string; stepIndex: number }) => void;
  /** Indicates a callback invoked when tour status changes. */
  onStatusChange?: (info: { status: TourStatus; stepId?: string }) => void;
  /** Indicates an optional persistence key storing completion state. */
  persistKey?: string;
}

/** Indicates the controller API returned by useTour. */
export interface TourController {
  /** Indicates whether the tour is currently running. */
  open: boolean;
  /** Indicates current lifecycle status. */
  status: TourStatus;
  /** Indicates the active step definition, or null when idle/closed. */
  step: TourStep | null;
  /** Indicates the resolved target DOM element for the active step. */
  targetEl: HTMLElement | null;
  /** Indicates zero-based index among non-wait steps. */
  stepIndex: number;
  /** Indicates total count of non-wait steps. */
  totalSteps: number;
  /** Indicates whether the current step is the first visible step. */
  firstStep: boolean;
  /** Indicates whether the current step is the last visible step. */
  lastStep: boolean;
  /** Indicates whether a subsequent step exists. */
  hasNextStep: boolean;
  /** Indicates whether a previous visible step exists. */
  hasPrevStep: boolean;
  /** Indicates whether Arrow/Esc keyboard navigation is enabled. */
  keyboardNavigation: boolean;
  /** Indicates a function starting the tour at the first or given step ID. */
  start: (stepId?: string) => void;
  /** Indicates a function advancing to the next step. */
  next: () => void;
  /** Indicates a function moving back to the previous visible step. */
  prev: () => void;
  /** Indicates a function skipping remaining steps. */
  skip: () => void;
  /** Indicates a function closing the tour with status 'dismissed'. */
  dismiss: () => void;
  /** Indicates a function jumping directly to a step ID. */
  setStep: (stepId: string) => void;
  /** Indicates a function replacing the entire step array. */
  setSteps: (steps: TourStep[]) => void;
  /** Indicates a function inserting a step at an optional index. */
  addStep: (step: TourStep, index?: number) => void;
  /** Indicates a function removing a step by ID. */
  removeStep: (stepId: string) => void;
  /** Indicates a function patching a step definition by ID. */
  updateStep: (stepId: string, patch: Partial<TourStep>) => void;
  /** Indicates whether the given ID exists in the active step sequence. */
  isValidStep: (stepId: string) => boolean;
  /** Indicates whether the given ID matches the current step. */
  isCurrentStep: (stepId: string) => boolean;
  /** Indicates a helper returning formatted progress text (e.g., "3 of 11"). */
  getProgressText: () => string;
  /** Indicates a helper returning completion percentage (0–100). */
  getProgressPercent: () => number;
}

/**
 * State machine hook implementing Ark UI-modeled Tour semantics (step types,
 * effects/cleanup, wait steps, targetTimeout MutationObserver, conditional enabled).
 */
export function useTour(options: UseTourOptions): TourController {
  const {
    steps: initialSteps,
    keyboardNavigation = true,
    targetTimeout = 3000,
    scrollToTargetFn,
    onStepChange,
    onStatusChange,
    persistKey,
  } = options;

  const [allSteps, setAllSteps] = useState<TourStep[]>(initialSteps);
  const [activeSteps, setActiveSteps] = useState<TourStep[]>(initialSteps);
  const [rawIndex, setRawIndex] = useState<number>(-1);
  const [status, setStatus] = useState<TourStatus>('idle');
  const [targetEl, setTargetEl] = useState<HTMLElement | null>(null);
  const [stepVisible, setStepVisible] = useState(true);

  const open = status === 'running' && rawIndex >= 0 && rawIndex < activeSteps.length;
  const currentStep = open ? (activeSteps[rawIndex] ?? null) : null;
  const currentStepRef = useRef<TourStep | null>(currentStep);

  const onStatusChangeRef = useRef(onStatusChange);
  const onStepChangeRef = useRef(onStepChange);
  const scrollToTargetRef = useRef(scrollToTargetFn);
  const initialStepsRef = useRef(initialSteps);
  const customStepsSetRef = useRef(false);

  useEffect(() => {
    currentStepRef.current = currentStep;
    onStatusChangeRef.current = onStatusChange;
    onStepChangeRef.current = onStepChange;
    scrollToTargetRef.current = scrollToTargetFn;
    initialStepsRef.current = initialSteps;
  });

  const finishWithStatus = useCallback(
    (nextStatus: Exclude<TourStatus, 'idle' | 'running'>) => {
      const finishedStepId = currentStepRef.current?.id;
      setStatus(nextStatus);
      setRawIndex(-1);
      setTargetEl(null);
      if (persistKey) {
        localStorageAdapter.set(
          persistKey,
          JSON.stringify({ status: nextStatus, completedAt: Date.now(), version: 1 }),
        );
      }
      onStatusChangeRef.current?.({ status: nextStatus, stepId: finishedStepId });
      emitEvent('tour:finished', { status: nextStatus });
    },
    [persistKey],
  );

  const start = useCallback(
    (stepId?: string) => {
      const sourceSteps = customStepsSetRef.current ? allSteps : initialStepsRef.current;
      const filtered = sourceSteps.filter((s) => (s.enabled ? s.enabled() : true));
      if (filtered.length === 0) {
        finishWithStatus('completed');
        return;
      }
      const startIdx = stepId ? Math.max(0, filtered.findIndex((s) => s.id === stepId)) : 0;
      setAllSteps(sourceSteps);
      setActiveSteps(filtered);
      setRawIndex(startIdx);
      setStepVisible(true);
      setStatus('running');
      onStatusChangeRef.current?.({ status: 'running' });
      const first = filtered[startIdx];
      if (first) {
        onStepChangeRef.current?.({ stepId: first.id, stepIndex: startIdx });
      }
    },
    [allSteps, finishWithStatus],
  );

  const next = useCallback(() => {
    if (status !== 'running') return;
    const nextIdx = rawIndex + 1;
    if (nextIdx >= activeSteps.length) {
      finishWithStatus('completed');
      return;
    }
    setRawIndex(nextIdx);
    setStepVisible(true);
    const step = activeSteps[nextIdx];
    if (step) {
      onStepChangeRef.current?.({ stepId: step.id, stepIndex: nextIdx });
    }
  }, [activeSteps, finishWithStatus, rawIndex, status]);

  const prev = useCallback(() => {
    if (status !== 'running') return;
    let idx = rawIndex - 1;
    while (idx >= 0 && activeSteps[idx]?.type === 'wait') {
      idx -= 1;
    }
    if (idx < 0) return;
    setRawIndex(idx);
    setStepVisible(true);
    const step = activeSteps[idx];
    if (step) {
      onStepChangeRef.current?.({ stepId: step.id, stepIndex: idx });
    }
  }, [activeSteps, rawIndex, status]);

  const skip = useCallback(() => finishWithStatus('skipped'), [finishWithStatus]);
  const dismiss = useCallback(() => finishWithStatus('dismissed'), [finishWithStatus]);

  const setStep = useCallback(
    (stepId: string) => {
      const idx = activeSteps.findIndex((s) => s.id === stepId);
      if (idx === -1) return;
      setRawIndex(idx);
      setStepVisible(true);
      onStepChangeRef.current?.({ stepId, stepIndex: idx });
    },
    [activeSteps],
  );

  const setSteps = useCallback((steps: TourStep[]) => {
    customStepsSetRef.current = true;
    setAllSteps(steps);
    setActiveSteps(steps);
  }, []);

  const addStep = useCallback((step: TourStep, index?: number) => {
    const insert = (list: TourStep[]) => {
      const nextList = [...list];
      if (index === undefined) nextList.push(step);
      else nextList.splice(index, 0, step);
      return nextList;
    };
    setAllSteps(insert);
    setActiveSteps(insert);
  }, []);

  const removeStep = useCallback((stepId: string) => {
    const remove = (list: TourStep[]) => list.filter((s) => s.id !== stepId);
    setAllSteps(remove);
    setActiveSteps(remove);
  }, []);

  const updateStep = useCallback((stepId: string, patch: Partial<TourStep>) => {
    const apply = (list: TourStep[]) =>
      list.map((s) => (s.id === stepId ? { ...s, ...patch } : s));
    setAllSteps(apply);
    setActiveSteps(apply);
  }, []);

  // Run step effect & cleanup cleanly
  useEffect(() => {
    if (!currentStep?.effect) return;

    const cleanup = currentStep.effect({
      next,
      show: () => {
        if (currentStep.type === 'wait') {
          throw new Error('Tour show() cannot be called inside a "wait" step.');
        }
        setStepVisible(true);
      },
      update: (patch) => updateStep(currentStep.id, patch),
    });

    return () => {
      if (typeof cleanup === 'function') {
        cleanup();
      }
    };
    // Intentionally scoped to active step identity/type changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStep?.id, currentStep?.type]);

  // Resolve target element with MutationObserver + targetTimeout
  useEffect(() => {
    if (!open || !currentStep || !currentStep.target) {
      return;
    }

    const resolve = () => currentStep.target?.() ?? null;
    const found = resolve();
    if (found) {
      if (scrollToTargetRef.current) {
        scrollToTargetRef.current(found);
      } else {
        found.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
      }
      const raf = requestAnimationFrame(() => setTargetEl(found));
      return () => cancelAnimationFrame(raf);
    }

    let timeoutId: number | null = null;
    const observer = new MutationObserver(() => {
      const nextTarget = resolve();
      if (nextTarget) {
        observer.disconnect();
        if (timeoutId !== null) window.clearTimeout(timeoutId);
        if (scrollToTargetRef.current) {
          scrollToTargetRef.current(nextTarget);
        } else {
          nextTarget.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
        }
        setTargetEl(nextTarget);
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });

    if (Number.isFinite(targetTimeout)) {
      timeoutId = window.setTimeout(() => {
        observer.disconnect();
        if (currentStep.type === 'tooltip') {
          finishWithStatus('not-found');
        }
      }, targetTimeout);
    }

    return () => {
      observer.disconnect();
      if (timeoutId !== null) window.clearTimeout(timeoutId);
    };
  }, [currentStep, finishWithStatus, open, targetTimeout]);

  // Compute progress excluding wait steps
  const visibleSteps = useMemo(
    () => activeSteps.filter((s) => s.type !== 'wait'),
    [activeSteps],
  );
  const visibleIndex = currentStep
    ? visibleSteps.findIndex((s) => s.id === currentStep.id)
    : -1;
  const totalSteps = visibleSteps.length;
  const stepIndex = visibleIndex >= 0 ? visibleIndex : 0;

  const hasPrevStep = useMemo(() => {
    for (let i = rawIndex - 1; i >= 0; i--) {
      if (activeSteps[i]?.type !== 'wait') return true;
    }
    return false;
  }, [activeSteps, rawIndex]);

  const hasNextStep = rawIndex >= 0 && rawIndex < activeSteps.length - 1;

  const getProgressText = useCallback(
    () => (totalSteps > 0 ? `${stepIndex + 1} of ${totalSteps}` : ''),
    [stepIndex, totalSteps],
  );

  const getProgressPercent = useCallback(
    () => (totalSteps > 0 ? Math.round(((stepIndex + 1) / totalSteps) * 100) : 0),
    [stepIndex, totalSteps],
  );

  return {
    open: open && stepVisible,
    status,
    step: currentStep,
    targetEl: currentStep?.target ? targetEl : null,
    stepIndex,
    totalSteps,
    firstStep: stepIndex === 0,
    lastStep: totalSteps > 0 && stepIndex === totalSteps - 1,
    hasNextStep,
    hasPrevStep,
    keyboardNavigation,
    start,
    next,
    prev,
    skip,
    dismiss,
    setStep,
    setSteps,
    addStep,
    removeStep,
    updateStep,
    isValidStep: (stepId) => activeSteps.some((s) => s.id === stepId),
    isCurrentStep: (stepId) => currentStep?.id === stepId,
    getProgressText,
    getProgressPercent,
  };
}

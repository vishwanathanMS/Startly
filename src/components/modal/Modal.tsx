import {
  cloneElement,
  createContext,
  forwardRef,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/cn';
import { mergeRefs } from '@/lib/mergeRefs';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import { useScrollLock } from '@/hooks/useScrollLock';
import { isTopOverlay, pushOverlay, removeOverlay } from '@/lib/overlayStack';
import { Button, type ButtonBaseProps } from '@/components/button';
import type { ExtendedSize } from '@/types/common';
import styles from './Modal.module.scss';

interface ModalContextValue {
  open: boolean;
  setOpen: (next: boolean) => void;
  titleId: string;
  descId: string;
  contentRef: React.RefObject<HTMLDivElement | null>;
  closeOnBackdropClick: boolean;
  closeOnEsc: boolean;
  initialFocusRef?: React.RefObject<HTMLElement | null>;
}

const ModalContext = createContext<ModalContextValue | null>(null);

function useModalContext(): ModalContextValue {
  const ctx = useContext(ModalContext);
  if (!ctx) throw new Error('Modal sub-components must be used inside Modal.Root.');
  return ctx;
}

/** Indicates configuration props for Modal.Root managing dialog state and focus trap. */
export interface ModalRootProps {
  /** Indicates Modal sub-components. */
  children: React.ReactNode;
  /** Indicates controlled open state. */
  open?: boolean;
  /** Indicates uncontrolled initial open state. @default false */
  defaultOpen?: boolean;
  /** Indicates a callback fired when dialog opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Indicates the element receiving initial focus upon opening. */
  initialFocusRef?: React.RefObject<HTMLElement | null>;
  /** Indicates whether clicking the backdrop closes the dialog. @default true */
  closeOnBackdropClick?: boolean;
  /** Indicates whether pressing Escape closes the dialog. @default true */
  closeOnEsc?: boolean;
}

function ModalRoot({
  children,
  open,
  defaultOpen = false,
  onOpenChange,
  initialFocusRef,
  closeOnBackdropClick = true,
  closeOnEsc = true,
}: ModalRootProps) {
  const uid = useId();
  const contentRef = useRef<HTMLDivElement>(null);
  const [uncontrolled, setUncontrolled] = useState(defaultOpen);
  const isOpen = open ?? uncontrolled;

  const setOpen = useCallback(
    (next: boolean) => {
      if (open === undefined) setUncontrolled(next);
      onOpenChange?.(next);
    },
    [onOpenChange, open],
  );

  useFocusTrap(contentRef, isOpen, { initialFocusRef, restoreFocus: true });
  useScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const overlayId = Symbol('modal');
    pushOverlay(overlayId);

    const onKeyDown = (event: KeyboardEvent) => {
      if (closeOnEsc && event.key === 'Escape' && isTopOverlay(overlayId)) {
        event.preventDefault();
        setOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      removeOverlay(overlayId);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [closeOnEsc, isOpen, setOpen]);

  const ctx = useMemo<ModalContextValue>(
    () => ({
      open: isOpen,
      setOpen,
      titleId: `modal-title-${uid}`,
      descId: `modal-desc-${uid}`,
      contentRef,
      closeOnBackdropClick,
      closeOnEsc,
      initialFocusRef,
    }),
    [closeOnBackdropClick, closeOnEsc, initialFocusRef, isOpen, setOpen, uid],
  );

  return <ModalContext.Provider value={ctx}>{children}</ModalContext.Provider>;
}
ModalRoot.displayName = 'Modal.Root';

const ModalTrigger = forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement> & { asChild?: boolean }>(
  ({ asChild = true, onClick, children, ...rest }, ref) => {
    const ctx = useModalContext();
    if (asChild && isValidElement(children)) {
      const child = children as React.ReactElement<
        Record<string, unknown> & { ref?: React.Ref<unknown> }
      >;
      return cloneElement(child, {
        ...rest,
        ...child.props,
        // eslint-disable-next-line react-hooks/refs -- composing forwarded ref with child ref in asChild trigger
        ref: mergeRefs(ref as React.Ref<unknown>, child.props.ref),
        onClick: (event: React.MouseEvent<HTMLElement>) => {
          onClick?.(event);
          (child.props.onClick as ((e: React.MouseEvent<HTMLElement>) => void) | undefined)?.(event);
          ctx.setOpen(true);
        },
      });
    }
    return (
      <button
        ref={ref as React.Ref<HTMLButtonElement>}
        type="button"
        onClick={(event) => {
          onClick?.(event);
          ctx.setOpen(true);
        }}
        {...(rest as React.ButtonHTMLAttributes<HTMLButtonElement>)}
      >
        {children}
      </button>
    );
  },
);
ModalTrigger.displayName = 'Modal.Trigger';

function ModalPortal({ children }: { children: React.ReactNode }) {
  const ctx = useModalContext();
  if (!ctx.open || typeof document === 'undefined') return null;
  return createPortal(children, document.body);
}
ModalPortal.displayName = 'Modal.Portal';

const ModalBackdrop = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, onClick, ...rest }, ref) => {
    const ctx = useModalContext();
    return (
      <div
        ref={ref}
        aria-hidden="true"
        className={cn(styles.backdrop, className)}
        onClick={(event) => {
          onClick?.(event);
          if (ctx.closeOnBackdropClick) ctx.setOpen(false);
        }}
        {...rest}
      />
    );
  },
);
ModalBackdrop.displayName = 'Modal.Backdrop';

/** Indicates props for Modal.Content panel (role="dialog" aria-modal="true"). */
export interface ModalContentProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates dialog max-width preset ('sm' 400px, 'md' 520px, 'lg' 640px). @default 'md' */
  size?: ExtendedSize;
}

const ModalContent = forwardRef<HTMLDivElement, ModalContentProps>(
  ({ size = 'md', className, ...rest }, ref) => {
    const ctx = useModalContext();
    return (
      <div className={styles.positioner}>
        <div
          ref={mergeRefs(ctx.contentRef, ref)}
          role="dialog"
          aria-modal="true"
          aria-labelledby={ctx.titleId}
          aria-describedby={ctx.descId}
          tabIndex={-1}
          data-size={size}
          data-state="open"
          className={cn(styles.content, className)}
          {...rest}
        />
      </div>
    );
  },
);
ModalContent.displayName = 'Modal.Content';

const ModalHeader = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...rest }, ref) => (
    <div ref={ref} className={cn(styles.header, className)} {...rest} />
  ),
);
ModalHeader.displayName = 'Modal.Header';

/** Indicates props for Modal.Title linked via aria-labelledby. */
export type ModalTitleProps = React.HTMLAttributes<HTMLHeadingElement>;

const ModalTitle = forwardRef<HTMLHeadingElement, ModalTitleProps>(
  ({ className, ...rest }, ref) => {
    const ctx = useModalContext();
    return <h2 ref={ref} id={ctx.titleId} className={cn(styles.title, className)} {...rest} />;
  },
);
ModalTitle.displayName = 'Modal.Title';

/** Indicates props for Modal.Description linked via aria-describedby. */
export type ModalDescriptionProps = React.HTMLAttributes<HTMLParagraphElement>;

const ModalDescription = forwardRef<HTMLParagraphElement, ModalDescriptionProps>(
  ({ className, ...rest }, ref) => {
    const ctx = useModalContext();
    return <p ref={ref} id={ctx.descId} className={cn(styles.description, className)} {...rest} />;
  },
);
ModalDescription.displayName = 'Modal.Description';

const ModalBody = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...rest }, ref) => (
    <div ref={ref} className={cn(styles.body, className)} {...rest} />
  ),
);
ModalBody.displayName = 'Modal.Body';

const ModalFooter = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...rest }, ref) => (
    <div ref={ref} className={cn(styles.footer, className)} {...rest} />
  ),
);
ModalFooter.displayName = 'Modal.Footer';

/** Indicates props for Modal.Close button dismissing the enclosing modal. */
export interface ModalCloseProps extends ButtonBaseProps {
  /** Indicates icon-only geometry for close trigger buttons. */
  iconOnly?: boolean;
}

const ModalClose = forwardRef<HTMLButtonElement, ModalCloseProps>(
  ({ iconOnly, onClick, ...rest }, ref) => {
    const ctx = useModalContext();
    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(event);
      if (!event.defaultPrevented) ctx.setOpen(false);
    };

    if (iconOnly) {
      return <Button ref={ref} iconOnly onClick={handleClick} {...rest} />;
    }
    return <Button ref={ref} onClick={handleClick} {...rest} />;
  },
);
ModalClose.displayName = 'Modal.Close';

/** Composite Modal namespace implementing an accessible focus-trapped dialog. */
export const Modal = {
  Root: ModalRoot,
  Trigger: ModalTrigger,
  Portal: ModalPortal,
  Backdrop: ModalBackdrop,
  Content: ModalContent,
  Header: ModalHeader,
  Title: ModalTitle,
  Description: ModalDescription,
  Body: ModalBody,
  Footer: ModalFooter,
  Close: ModalClose,
};

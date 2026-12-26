import { forwardRef } from 'react';
import { cn } from '@/lib/cn';
import { Modal, type ModalRootProps } from '@/components/modal';
import type { ExtendedSize } from '@/types/common';
import styles from './SlideOver.module.scss';

/** Indicates configuration props for SlideOver.Root extending Modal dialog behavior. */
export type SlideOverRootProps = ModalRootProps;

/** Indicates props for SlideOver.Content drawer sliding from left or right edge. */
export interface SlideOverContentProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates the viewport edge the drawer slides from. @default 'right' */
  side?: 'left' | 'right';
  /** Indicates drawer width preset ('sm' 360px, 'md' 460px, 'lg' 560px). @default 'md' */
  size?: ExtendedSize;
}

const SlideOverContent = forwardRef<HTMLDivElement, SlideOverContentProps>(
  ({ side = 'right', size = 'md', className, ...rest }, ref) => (
    <Modal.Content
      ref={ref}
      data-side={side}
      data-size={size}
      className={cn(styles.panel, className)}
      {...rest}
    />
  ),
);
SlideOverContent.displayName = 'SlideOver.Content';

const SlideOverHeader = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...rest }, ref) => (
    <Modal.Header ref={ref} className={cn(styles.header, className)} {...rest} />
  ),
);
SlideOverHeader.displayName = 'SlideOver.Header';

const SlideOverTitle = forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...rest }, ref) => (
    <Modal.Title ref={ref} className={cn(styles.title, className)} {...rest} />
  ),
);
SlideOverTitle.displayName = 'SlideOver.Title';

const SlideOverDescription = forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...rest }, ref) => (
  <Modal.Description ref={ref} className={cn(styles.description, className)} {...rest} />
));
SlideOverDescription.displayName = 'SlideOver.Description';

const SlideOverBody = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...rest }, ref) => (
    <Modal.Body ref={ref} className={cn(styles.body, className)} {...rest} />
  ),
);
SlideOverBody.displayName = 'SlideOver.Body';

const SlideOverFooter = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...rest }, ref) => (
    <Modal.Footer ref={ref} className={cn(styles.footer, className)} {...rest} />
  ),
);
SlideOverFooter.displayName = 'SlideOver.Footer';

/** Composite SlideOver drawer namespace reusing Modal focus-trap and scroll-lock semantics. */
export const SlideOver = {
  Root: Modal.Root,
  Trigger: Modal.Trigger,
  Portal: Modal.Portal,
  Backdrop: Modal.Backdrop,
  Content: SlideOverContent,
  Header: SlideOverHeader,
  Title: SlideOverTitle,
  Description: SlideOverDescription,
  Body: SlideOverBody,
  Footer: SlideOverFooter,
  Close: Modal.Close,
};

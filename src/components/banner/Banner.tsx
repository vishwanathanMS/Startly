import { createContext, forwardRef, useContext } from 'react';
import { cn } from '@/lib/cn';
import { Button, type ButtonBaseProps } from '@/components/button';
import { Icon, type LucideIconName } from '@/components/icon';
import styles from './Banner.module.scss';

/** Indicates the semantic tone of an inline Banner callout. */
export type BannerTone = 'info' | 'success' | 'warning' | 'danger';

const BannerToneContext = createContext<BannerTone>('info');

const TONE_ICONS: Record<BannerTone, LucideIconName> = {
  info: 'info',
  success: 'check-circle',
  warning: 'alert-triangle',
  danger: 'alert-circle',
};

/** Indicates configuration props for Banner.Root. */
export interface BannerRootProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates visual severity and ARIA role ('status' vs 'alert'). @default 'info' */
  tone?: BannerTone;
}

const BannerRoot = forwardRef<HTMLDivElement, BannerRootProps>(
  ({ tone = 'info', role, className, children, ...rest }, ref) => {
    const resolvedRole =
      role ?? (tone === 'warning' || tone === 'danger' ? 'alert' : 'status');

    return (
      <BannerToneContext.Provider value={tone}>
        <div
          ref={ref}
          role={resolvedRole}
          data-tone={tone}
          className={cn(styles.root, className)}
          {...rest}
        >
          {children}
        </div>
      </BannerToneContext.Provider>
    );
  },
);
BannerRoot.displayName = 'Banner.Root';

const BannerIcon = forwardRef<HTMLSpanElement, React.HTMLAttributes<HTMLSpanElement>>(
  ({ className, children, ...rest }, ref) => {
    const tone = useContext(BannerToneContext);
    return (
      <span ref={ref} className={cn(styles.icon, className)} aria-hidden="true" {...rest}>
        {children ?? <Icon name={TONE_ICONS[tone]} size={16} />}
      </span>
    );
  },
);
BannerIcon.displayName = 'Banner.Icon';

const BannerContent = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...rest }, ref) => (
    <div ref={ref} className={cn(styles.content, className)} {...rest} />
  ),
);
BannerContent.displayName = 'Banner.Content';

const BannerTitle = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...rest }, ref) => (
    <div ref={ref} className={cn(styles.title, className)} {...rest} />
  ),
);
BannerTitle.displayName = 'Banner.Title';

const BannerDescription = forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  ({ className, ...rest }, ref) => (
    <p ref={ref} className={cn(styles.description, className)} {...rest} />
  ),
);
BannerDescription.displayName = 'Banner.Description';

const BannerAction = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...rest }, ref) => (
    <div ref={ref} className={cn(styles.action, className)} {...rest} />
  ),
);
BannerAction.displayName = 'Banner.Action';

/** Indicates props for Banner.Close dismiss button. */
export type BannerCloseProps = ButtonBaseProps;

const BannerClose = forwardRef<HTMLButtonElement, BannerCloseProps>(
  ({ variant = 'ghost', size = 'sm', 'aria-label': ariaLabel = 'Dismiss', children, ...rest }, ref) => (
    <Button ref={ref} iconOnly variant={variant} size={size} aria-label={ariaLabel} {...rest}>
      {children ?? <Icon name="x" size={14} />}
    </Button>
  ),
);
BannerClose.displayName = 'Banner.Close';

/** Composite Banner namespace for inline status and alert callouts. */
export const Banner = {
  Root: BannerRoot,
  Icon: BannerIcon,
  Content: BannerContent,
  Title: BannerTitle,
  Description: BannerDescription,
  Action: BannerAction,
  Close: BannerClose,
};

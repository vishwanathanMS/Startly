import { forwardRef, useEffect, useState } from 'react';
import { cn } from '@/lib/cn';
import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import styles from './CodeBlock.module.scss';

/** Indicates supported syntax label values for CodeBlock. */
export type CodeLanguage = 'tsx' | 'ts' | 'scss' | 'css' | 'json' | 'bash';

/** Indicates configuration props for formatted read-only code snippets. */
export interface CodeBlockProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Indicates the raw source code string. */
  code: string;
  /** Indicates the language label. @default 'tsx' */
  language?: CodeLanguage;
  /** Indicates an optional filename title in the header. */
  title?: string;
  /** Indicates whether the copy-to-clipboard Button is rendered. @default true */
  copyable?: boolean;
}

/**
 * Formatted monospace code block with accessible copy-to-clipboard button.
 */
export const CodeBlock = forwardRef<HTMLDivElement, CodeBlockProps>(
  ({ code, language = 'tsx', title, copyable = true, className, ...rest }, ref) => {
    const [copied, setCopied] = useState(false);

    useEffect(() => {
      if (!copied) return;
      const timer = window.setTimeout(() => setCopied(false), 1500);
      return () => window.clearTimeout(timer);
    }, [copied]);

    const handleCopy = async () => {
      try {
        await navigator.clipboard?.writeText(code);
        setCopied(true);
      } catch {
        setCopied(false);
      }
    };

    return (
      <div ref={ref} className={cn(styles.block, className)} {...rest}>
        <div className={styles.header}>
          <span className={styles.meta}>
            {title ? <span>{title}</span> : null}
            <span>{language}</span>
          </span>
          {copyable ? (
            <Button
              iconOnly
              size="sm"
              variant="ghost"
              aria-label={copied ? 'Copied' : 'Copy code'}
              onClick={() => void handleCopy()}
            >
              <Icon name={copied ? 'check' : 'copy'} size={14} />
            </Button>
          ) : null}
        </div>
        <pre className={styles.pre}>
          <code>{code}</code>
        </pre>
        <span className="sr-only" aria-live="polite">
          {copied ? 'Code copied to clipboard' : ''}
        </span>
      </div>
    );
  },
);

CodeBlock.displayName = 'CodeBlock';

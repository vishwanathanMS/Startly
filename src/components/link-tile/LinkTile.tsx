import { forwardRef, useState } from 'react';
import { cn } from '@/lib/cn';
import { getFaviconUrl, normalizeUrl } from '@/lib/url';
import { Icon, ICON_NAMES, type LucideIconName } from '@/components/icon';
import styles from './LinkTile.module.scss';

/** Indicates the icon definition rendered inside a LinkTile. */
export interface LinkTileIcon {
  /** Indicates whether to try the site's favicon first, a bundled Lucide icon, or an emoji. */
  kind: 'favicon' | 'lucide' | 'emoji';
  /** Indicates the icon name or emoji glyph (also used as fallback when favicon fails). */
  value: string;
}

/** Indicates configuration props for a pinned shortcut tile. */
export interface LinkTileProps extends React.HTMLAttributes<HTMLElement> {
  /** Indicates the display name of the shortcut. */
  name: string;
  /** Indicates the target URL. */
  url: string;
  /** Indicates the icon definition rendered in the tile box. */
  icon: LinkTileIcon;
  /** Indicates whether the link opens in a new tab. @default false */
  openInNewTab?: boolean;
  /** Indicates an optional trailing menu slot (DropdownMenu). */
  menu?: React.ReactNode;
  /** Indicates standard link tile or dashed 'add' button tile. @default 'default' */
  variant?: 'default' | 'add';
}

function renderFallbackGlyph(value: string, fallbackName: string): React.ReactNode {
  if (ICON_NAMES.includes(value as LucideIconName)) {
    return <Icon name={value as LucideIconName} size={16} />;
  }
  return <span aria-hidden="true">{fallbackName.trim().charAt(0).toUpperCase() || '·'}</span>;
}

function TileGlyph({
  icon,
  url,
  fallbackName,
}: {
  icon: LinkTileIcon;
  url: string;
  fallbackName: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (icon.kind === 'emoji' && icon.value.trim()) {
    return <span aria-hidden="true">{icon.value}</span>;
  }

  if (icon.kind === 'favicon') {
    const faviconUrl = getFaviconUrl(url);
    if (faviconUrl && failedSrc !== faviconUrl) {
      return (
        <img
          src={faviconUrl}
          alt=""
          aria-hidden="true"
          width={20}
          height={20}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className={styles.favicon}
          onError={() => setFailedSrc(faviconUrl)}
        />
      );
    }
  }

  return renderFallbackGlyph(icon.value, fallbackName);
}

/**
 * Pinned quick-link tile showing site favicon first with bundled icon/emoji/initial fallback.
 */
export const LinkTile = forwardRef<HTMLElement, LinkTileProps>(
  (
    {
      name,
      url,
      icon,
      openInNewTab = false,
      menu,
      variant = 'default',
      className,
      onClick,
      ...rest
    },
    ref,
  ) => {
    if (variant === 'add') {
      return (
        <button
          ref={ref as React.Ref<HTMLButtonElement>}
          type="button"
          className={cn(styles.addTile, className)}
          data-variant="add"
          onClick={onClick as React.MouseEventHandler<HTMLButtonElement>}
          {...(rest as React.ButtonHTMLAttributes<HTMLButtonElement>)}
        >
          <Icon name="plus" size={16} />
          <span>{name}</span>
        </button>
      );
    }

    const href = normalizeUrl(url);

    return (
      <div
        ref={ref as React.Ref<HTMLDivElement>}
        className={cn(styles.tile, className)}
        data-variant="default"
        {...rest}
      >
        <a
          href={href}
          target={openInNewTab ? '_blank' : undefined}
          rel={openInNewTab ? 'noopener noreferrer' : undefined}
          className={styles.anchor}
          onClick={onClick as React.MouseEventHandler<HTMLAnchorElement>}
        >
          <span className={styles.iconBox}>
            <TileGlyph icon={icon} url={url} fallbackName={name} />
          </span>
          <span className={styles.name}>{name}</span>
        </a>
        {menu ? <div className={styles.menuSlot}>{menu}</div> : null}
      </div>
    );
  },
);

LinkTile.displayName = 'LinkTile';

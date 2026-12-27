import { forwardRef } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  Bell,
  BellOff,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Code2,
  Command,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Folder,
  Globe,
  Info,
  Layers,
  LayoutGrid,
  Link2,
  Mail,
  Menu,
  MessageSquare,
  Moon,
  MoreHorizontal,
  Palette,
  Pause,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Search,
  Settings,
  Sparkles,
  Sun,
  Terminal,
  Trash2,
  Upload,
  X,
  type LucideProps,
} from 'lucide-react';

const ICON_MAP = {
  'alert-circle': AlertCircle,
  'alert-triangle': AlertTriangle,
  'arrow-down': ArrowDown,
  'arrow-left': ArrowLeft,
  'arrow-right': ArrowRight,
  'arrow-up': ArrowUp,
  bell: Bell,
  'bell-off': BellOff,
  'book-open': BookOpen,
  calendar: Calendar,
  check: Check,
  'check-circle': CheckCircle2,
  'chevron-down': ChevronDown,
  'chevron-left': ChevronLeft,
  'chevron-right': ChevronRight,
  'chevron-up': ChevronUp,
  clock: Clock,
  code: Code2,
  command: Command,
  copy: Copy,
  download: Download,
  'external-link': ExternalLink,
  'file-text': FileText,
  folder: Folder,
  globe: Globe,
  info: Info,
  layers: Layers,
  'layout-grid': LayoutGrid,
  link: Link2,
  mail: Mail,
  menu: Menu,
  'message-square': MessageSquare,
  moon: Moon,
  'more-horizontal': MoreHorizontal,
  palette: Palette,
  pause: Pause,
  pencil: Pencil,
  play: Play,
  plus: Plus,
  'rotate-ccw': RotateCcw,
  search: Search,
  settings: Settings,
  sparkles: Sparkles,
  sun: Sun,
  terminal: Terminal,
  trash: Trash2,
  upload: Upload,
  x: X,
} as const;

/** Indicates the supported registry of tree-shaken Lucide icon names. */
export type LucideIconName = keyof typeof ICON_MAP;

/** Indicates supported icon pixel dimensions aligned to the 4px spacing scale. */
export type IconSize = 14 | 16 | 20 | 24;

/** Indicates configuration props for the Lucide icon wrapper. */
export interface IconProps extends Omit<LucideProps, 'size'> {
  /** Indicates the registered Lucide icon name. */
  name: LucideIconName;
  /** Indicates the width and height in pixels. @default 16 */
  size?: IconSize;
  /** Indicates an accessible label. When omitted, the icon is aria-hidden. */
  label?: string;
}

/**
 * Tree-shaken Lucide icon wrapper with strict size and accessibility defaults.
 */
export const Icon = forwardRef<SVGSVGElement, IconProps>(
  ({ name, size = 16, label, ...rest }, ref) => {
    const Glyph = ICON_MAP[name];
    if (!Glyph) return null;

    return (
      <Glyph
        ref={ref}
        size={size}
        strokeWidth={1.75}
        role={label ? 'img' : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
        {...rest}
      />
    );
  },
);

Icon.displayName = 'Icon';
export const ICON_NAMES = Object.keys(ICON_MAP) as LucideIconName[];

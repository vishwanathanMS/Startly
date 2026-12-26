/** Indicates metadata exported by each component `.doc.tsx` file for Showcase discovery. */
export interface ComponentDocMeta {
  /** Indicates the URL slug used under /#/components/:slug. */
  slug: string;
  /** Indicates the human-readable component title. */
  title: string;
  /** Indicates the sidebar category grouping. */
  category:
    | 'foundations'
    | 'primitives'
    | 'forms'
    | 'surfaces'
    | 'overlays'
    | 'data'
    | 'widgets'
    | 'hooks';
  /** Indicates release readiness status. */
  status: 'stable' | 'beta';
  /** Indicates a one-line summary of the component. */
  description: string;
}

const docModules = import.meta.glob<{ default: ComponentDocMeta }>(
  '../components/**/*.doc.tsx',
  { eager: true },
);

/** All discovered component docs sorted alphabetically by title. */
export const componentDocs: ComponentDocMeta[] = Object.values(docModules)
  .map((mod) => mod.default)
  .filter(Boolean)
  .sort((a, b) => a.title.localeCompare(b.title));

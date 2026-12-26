/** Indicates the abstract storage contract enabling interchangeable persistence backends. */
export interface StorageAdapter {
  /** Indicates a method reading a raw string value by key. */
  get: (key: string) => string | null;
  /** Indicates a method persisting a raw string value by key. */
  set: (key: string, value: string) => void;
  /** Indicates a method deleting a key from storage. */
  remove: (key: string) => void;
  /** Indicates a method subscribing to external storage changes for a key. */
  subscribe: (key: string, listener: (value: string | null) => void) => () => void;
  /** Indicates whether storage degraded to an in-memory fallback. */
  isDegraded: () => boolean;
}

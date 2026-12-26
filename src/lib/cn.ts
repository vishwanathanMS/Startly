/**
 * Indicates a minimal class-name joiner filtering out falsy entries.
 */
export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}

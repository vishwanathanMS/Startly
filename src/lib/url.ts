/** Indicates supported Startly search engine identifiers. */
export type SearchEngineId =
  | 'google'
  | 'duckduckgo'
  | 'github'
  | 'perplexity'
  | 'bing'
  | 'youtube';

const ENGINE_URLS: Record<SearchEngineId, (q: string) => string> = {
  google: (q) => `https://www.google.com/search?q=${encodeURIComponent(q)}`,
  duckduckgo: (q) => `https://duckduckgo.com/?q=${encodeURIComponent(q)}`,
  github: (q) => `https://github.com/search?q=${encodeURIComponent(q)}`,
  perplexity: (q) => `https://www.perplexity.ai/search?q=${encodeURIComponent(q)}`,
  bing: (q) => `https://www.bing.com/search?q=${encodeURIComponent(q)}`,
  youtube: (q) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`,
};

const BANG_ENGINES: Record<string, (q: string) => string> = {
  '!yt': ENGINE_URLS.youtube,
  '!gh': ENGINE_URLS.github,
  '!mdn': (q) => `https://developer.mozilla.org/en-US/search?q=${encodeURIComponent(q)}`,
  '!npm': (q) => `https://www.npmjs.com/search?q=${encodeURIComponent(q)}`,
  '!ddg': ENGINE_URLS.duckduckgo,
  '!g': ENGINE_URLS.google,
};

/**
 * Checks whether raw input resembles a navigable URL (scheme, domain, localhost, or IPv4).
 */
export function isLikelyUrl(input: string): boolean {
  const trimmed = input.trim();
  if (!trimmed || /\s/.test(trimmed)) return false;
  if (/^https?:\/\//i.test(trimmed)) return true;
  if (/^localhost(:\d+)?(\/.*)?$/i.test(trimmed)) return true;
  if (/^(\d{1,3}\.){3}\d{1,3}(:\d+)?(\/.*)?$/.test(trimmed)) return true;
  return /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/.*)?$/i.test(trimmed);
}

/**
 * Normalizes a URL string by prepending `https://` when no scheme is provided.
 */
export function normalizeUrl(input: string): string {
  const trimmed = input.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^(localhost|(\d{1,3}\.){3}\d{1,3})(:\d+)?(\/.*)?$/i.test(trimmed)) {
    return `http://${trimmed}`;
  }
  return `https://${trimmed}`;
}

/**
 * Resolves a search input string into a direct URL, bang-shortcut URL, or engine search URL.
 */
export function resolveSearchUrl(input: string, defaultEngine: SearchEngineId = 'google'): string {
  const trimmed = input.trim();
  if (!trimmed) return '';

  const bangMatch = trimmed.match(/^(!\w+)\s+(.*)$/);
  if (bangMatch) {
    const [, prefix, query] = bangMatch;
    const bangBuilder = prefix ? BANG_ENGINES[prefix.toLowerCase()] : undefined;
    if (bangBuilder && query?.trim()) {
      return bangBuilder(query.trim());
    }
  }

  if (isLikelyUrl(trimmed)) {
    return normalizeUrl(trimmed);
  }

  return ENGINE_URLS[defaultEngine](trimmed);
}

/**
 * Extracts a clean hostname label from a URL for subtitles and display labels.
 */
export function getDomainLabel(rawUrl: string): string {
  try {
    const url = new URL(normalizeUrl(rawUrl));
    return url.hostname.replace(/^www\./, '');
  } catch {
    return rawUrl;
  }
}

/**
 * Builds a direct same-origin `/favicon.ico` URL without relying on third-party services.
 */
export function getFaviconUrl(rawUrl: string): string | null {
  if (!rawUrl.trim()) return null;
  try {
    const url = new URL(normalizeUrl(rawUrl));
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    return `${url.origin}/favicon.ico`;
  } catch {
    return null;
  }
}

import { describe, expect, it } from 'vitest';
import { getDomainLabel, isLikelyUrl, normalizeUrl, resolveSearchUrl } from '@/lib/url';

describe('url helpers', () => {
  it('detects URLs accurately including scheme, domain, localhost, and IPv4', () => {
    expect(isLikelyUrl('https://github.com')).toBe(true);
    expect(isLikelyUrl('github.com/vishwanathanMS/Startly')).toBe(true);
    expect(isLikelyUrl('localhost:5173')).toBe(true);
    expect(isLikelyUrl('127.0.0.1:8080/api')).toBe(true);
    expect(isLikelyUrl('react testing library')).toBe(false);
    expect(isLikelyUrl('   ')).toBe(false);
  });

  it('normalizes URLs and handles localhost with http', () => {
    expect(normalizeUrl('linear.app')).toBe('https://linear.app');
    expect(normalizeUrl('localhost:3000')).toBe('http://localhost:3000');
    expect(normalizeUrl('http://example.com')).toBe('http://example.com');
  });

  it('resolves direct URLs, bang shortcuts, and default search engines', () => {
    expect(resolveSearchUrl('github.com', 'google')).toBe('https://github.com');
    expect(resolveSearchUrl('!gh react 19', 'google')).toBe('https://github.com/search?q=react%2019');
    expect(resolveSearchUrl('!yt lofi', 'google')).toBe('https://www.youtube.com/results?search_query=lofi');
    expect(resolveSearchUrl('css layers', 'duckduckgo')).toBe('https://duckduckgo.com/?q=css%20layers');
    expect(resolveSearchUrl('', 'google')).toBe('');
  });

  it('extracts clean domain labels without www', () => {
    expect(getDomainLabel('https://www.github.com/openai')).toBe('github.com');
  });
});

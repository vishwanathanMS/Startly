import { describe, expect, it } from 'vitest';
import { fuzzyMatch } from '@/lib/fuzzy';

describe('fuzzyMatch', () => {
  it('returns indices and prefers prefix/word-boundary matches', () => {
    const prefix = fuzzyMatch('btn', 'Button');
    const loose = fuzzyMatch('btn', 'About Now');
    expect(prefix).not.toBeNull();
    expect(loose).not.toBeNull();
    expect(prefix!.score).toBeGreaterThan(loose!.score);
    expect(prefix!.indices).toEqual([0, 2, 5]);
  });

  it('returns null when characters cannot match in order', () => {
    expect(fuzzyMatch('xyz', 'Button')).toBeNull();
  });

  it('returns zero score for empty query', () => {
    expect(fuzzyMatch('   ', 'Button')).toEqual({ score: 0, indices: [] });
  });
});

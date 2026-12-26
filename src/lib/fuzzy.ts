/** Indicates a fuzzy match result with score and matched character indices. */
export interface FuzzyMatchResult {
  /** Indicates the relevance score (higher is better). */
  score: number;
  /** Indicates character indices matched within the target string. */
  indices: number[];
}

/**
 * Performs lightweight subsequence fuzzy matching with bonus scoring for
 * contiguous runs and word-boundary hits.
 */
export function fuzzyMatch(query: string, target: string): FuzzyMatchResult | null {
  const q = query.trim().toLowerCase();
  if (!q) return { score: 0, indices: [] };

  const t = target.toLowerCase();
  let qi = 0;
  let score = 0;
  let consecutive = 0;
  const indices: number[] = [];

  for (let ti = 0; ti < t.length && qi < q.length; ti++) {
    if (t[ti] === q[qi]) {
      indices.push(ti);
      consecutive += 1;
      score += 1 + consecutive * 2;
      if (ti === 0) {
        score += 10;
      } else if (/[\s\-_/]/.test(t[ti - 1] ?? '')) {
        score += 5;
      }
      qi += 1;
    } else {
      consecutive = 0;
    }
  }

  if (qi < q.length) return null;
  if (t.startsWith(q)) score += 10;
  return { score, indices };
}

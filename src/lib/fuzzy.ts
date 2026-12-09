export type FuzzyMatch = {
  score: number;
  /** Positions in the text that matched the query, for highlighting. */
  indices: number[];
};

const CONSECUTIVE_BONUS = 5;
const WORD_START_BONUS = 8;
const GAP_PENALTY = 1;

function isWordStart(text: string, index: number) {
  if (index === 0) return true;
  return /[\s\-_/.·]/.test(text[index - 1] ?? "");
}

/**
 * fzf-style subsequence match: every query character must appear in order, case ignored.
 * Matches that run together or start a word score higher. Spaces in the query are ignored.
 */
export function fuzzyMatch(query: string, text: string): FuzzyMatch | null {
  const needle = query.toLowerCase().replace(/\s+/g, "");
  if (needle === "") return { score: 0, indices: [] };

  const haystack = text.toLowerCase();
  const indices: number[] = [];
  let score = 0;
  let from = 0;

  // Greedy: each character takes its next occurrence. Good enough for lists this small.
  for (const char of needle) {
    const index = haystack.indexOf(char, from);
    if (index === -1) return null;

    const previous = indices[indices.length - 1];
    if (previous !== undefined && index === previous + 1) score += CONSECUTIVE_BONUS;
    else if (previous !== undefined) score -= GAP_PENALTY * (index - previous - 1);
    if (isWordStart(text, index)) score += WORD_START_BONUS;

    indices.push(index);
    from = index + 1;
  }

  // Earlier first match ranks higher ("blog" over "my blog").
  score -= indices[0] ?? 0;
  return { score, indices };
}

/**
 * Filters and ranks items by how well `getText(item)` matches the query.
 * An empty query keeps every item in its original order; ties keep their original order too.
 */
export function fuzzyFilter<T>(query: string, items: T[], getText: (item: T) => string) {
  const results: { item: T; match: FuzzyMatch; order: number }[] = [];

  items.forEach((item, order) => {
    const match = fuzzyMatch(query, getText(item));
    if (match) results.push({ item, match, order });
  });

  return results.sort((a, b) => b.match.score - a.match.score || a.order - b.order);
}

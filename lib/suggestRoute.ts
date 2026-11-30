export interface RouteTarget {
  keyword: string;
  href: string;
}

export const SITE_ROUTE_TARGETS: readonly RouteTarget[] = [
  { keyword: "about", href: "/about" },
  { keyword: "projects", href: "/projects" },
  { keyword: "contact", href: "/contact" },
  { keyword: "home", href: "/" },
] as const;

const MIN_WORD_LENGTH = 3;
const MATCH_THRESHOLD = 0.6;

/**
 * Splits a URL path or route string into normalized alphanumeric lowercase words.
 */
export function splitPathIntoWords(path: string): string[] {
  return path
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

/**
 * Computes the Levenshtein edit distance between two lowercase strings.
 */
function levenshtein(a: string, b: string): number {
  const rows = a.length + 1;
  const cols = b.length + 1;
  const dp: number[] = Array.from({ length: rows * cols }, () => 0);

  for (let i = 0; i < rows; i++) dp[i * cols] = i;
  for (let j = 0; j < cols; j++) dp[j] = j;

  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i * cols + j] = Math.min(
        dp[(i - 1) * cols + j] + 1,
        dp[i * cols + (j - 1)] + 1,
        dp[(i - 1) * cols + (j - 1)] + cost
      );
    }
  }

  return dp[rows * cols - 1];
}

/**
 * Scores fuzzy similarity in [0, 1] between a URL word and a route keyword.
 */
function scoreWords(urlWord: string, routeWord: string): number {
  if (urlWord === routeWord) return 1;
  if (
    Math.min(urlWord.length, routeWord.length) < MIN_WORD_LENGTH &&
    urlWord !== routeWord
  ) {
    return 0;
  }

  if (routeWord.startsWith(urlWord) || urlWord.startsWith(routeWord)) {
    const ratio =
      Math.min(urlWord.length, routeWord.length) /
      Math.max(urlWord.length, routeWord.length);
    return Math.max(0.75, ratio);
  }

  const maxLen = Math.max(urlWord.length, routeWord.length);
  const distance = levenshtein(urlWord, routeWord);
  return 1 - distance / maxLen;
}

/**
 * Splits a missing URL into words and fuzzy-matches them against
 * ["about", "projects", "contact", "home"], returning the best matching route
 * path (e.g. "/projects" or "/") or null when nothing matches well.
 */
export function suggestRoute(
  missingPath: string,
  targets: readonly RouteTarget[] = SITE_ROUTE_TARGETS
): string | null {
  const urlWords = splitPathIntoWords(missingPath);
  if (urlWords.length === 0) return null;

  let bestHref: string | null = null;
  let bestScore = 0;

  for (const target of targets) {
    const keyword = target.keyword.toLowerCase();
    for (const urlWord of urlWords) {
      const score = scoreWords(urlWord, keyword);
      if (score >= MATCH_THRESHOLD && score > bestScore) {
        bestScore = score;
        bestHref = target.href;
      }
    }
  }

  return bestHref;
}

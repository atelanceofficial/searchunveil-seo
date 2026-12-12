/**
 * Reads robots.txt the way the Robots Exclusion Protocol (RFC 9309) describes: crawlers follow
 * the group for their own name, or the `*` group when none names them; within a group the
 * longest matching rule wins, and `Allow` wins a tie. Paths may use `*` and a final `$`.
 */

export interface RobotsGroup {
  /** The crawler names the group applies to, lower-cased; `*` for every crawler. */
  readonly agents: readonly string[];
  readonly rules: readonly { readonly allow: boolean; readonly path: string }[];
}

export interface RobotsFile {
  readonly groups: readonly RobotsGroup[];
  /** Sitemap addresses the file lists. */
  readonly sitemaps: readonly string[];
}

/** Larger files are cut here, as RFC 9309 lets crawlers do (it names at least 500 KiB). */
export const ROBOTS_MAX_CHARS = 500 * 1024;

const encoder = new TextEncoder();

/** Googlebot/2.1 and Googlebot* name Googlebot. Googlebot-Image is a separate product. */
function productName(value: string): string {
  return value === '*' ? '*' : (value.split(/[/*\s]/, 1)[0]?.toLowerCase() ?? '');
}

export function parseRobots(text: string): RobotsFile {
  const groups: { agents: string[]; rules: { allow: boolean; path: string }[] }[] = [];
  const sitemaps: string[] = [];
  let current: { agents: string[]; rules: { allow: boolean; path: string }[] } | null = null;
  let lastWasAgent = false;

  const bytes = encoder.encode(text.slice(0, ROBOTS_MAX_CHARS));
  const limited = new TextDecoder().decode(bytes.subarray(0, ROBOTS_MAX_CHARS));
  for (const rawLine of limited.split(/\r\n|\r|\n/)) {
    const line = rawLine.replace(/#.*$/, '').trim();
    const colon = line.indexOf(':');
    if (colon === -1) continue;
    const field = line.slice(0, colon).trim().toLowerCase();
    const value = line.slice(colon + 1).trim();
    if (field === 'user-agent') {
      const name = productName(value);
      if (name === '') continue;
      // Consecutive user-agent lines share one group.
      if (current === null || !lastWasAgent) {
        current = { agents: [], rules: [] };
        groups.push(current);
      }
      current.agents.push(name);
      lastWasAgent = true;
      continue;
    }
    if (field === 'sitemap') {
      if (value !== '') sitemaps.push(value);
    } else if ((field === 'allow' || field === 'disallow') && current !== null) {
      // Sitemaps and unsupported fields do not end a list of user agents.
      lastWasAgent = false;
      // An empty Disallow allows everything; it adds no rule.
      if (value !== '') current.rules.push({ allow: field === 'allow', path: value });
    }
  }
  return { groups, sitemaps };
}

export interface RobotsRule {
  readonly allow: boolean;
  readonly path: string;
}

/**
 * The rule that decides whether `agent` (such as `googlebot`) may crawl `path` (the URL path
 * with its query, such as `/shop/?page=2`), or `null` when no rule matches: then crawling is
 * allowed. With no group for the agent and no `*` group, no rule applies.
 */
export function robotsRule(robots: RobotsFile, agent: string, path: string): RobotsRule | null {
  const name = productName(agent);
  const own = robots.groups.filter((g) => g.agents.includes(name));
  const groups = own.length > 0 ? own : robots.groups.filter((g) => g.agents.includes('*'));
  const decodedPath = decodeSafely(path);
  let best: RobotsRule | null = null;
  let bestLength = -1;
  for (const group of groups) {
    for (const rule of group.rules) {
      if (!pathMatches(rule.path, decodedPath)) continue;
      const length = encoder.encode(decodeSafely(rule.path)).byteLength;
      if (length > bestLength || (length === bestLength && rule.allow)) {
        best = rule;
        bestLength = length;
      }
    }
  }
  return best;
}

/** Whether `agent` may crawl `path`; see {@link robotsRule}. */
export function robotsAllows(robots: RobotsFile, agent: string, path: string): boolean {
  return robotsRule(robots, agent, path)?.allow ?? true;
}

function pathMatches(pattern: string, path: string): boolean {
  const anchored = pattern.endsWith('$');
  // Split before decoding so %2A is a literal asterisk. Consume each piece once, reserving
  // an anchored suffix for the end. This also avoids regex backtracking across wildcards.
  const body = anchored ? pattern.slice(0, -1) : pattern;
  const [prefix = '', ...parts] = body.split('*').map(decodeSafely);
  if (!path.startsWith(prefix)) return false;
  if (parts.length === 0) return !anchored || path === prefix;
  const suffix = anchored ? (parts.pop() ?? '') : '';
  if (!path.endsWith(suffix)) return false;
  let cursor = prefix.length;
  for (const part of parts) {
    const start = path.indexOf(part, cursor);
    if (start === -1) return false;
    cursor = start + part.length;
  }
  return cursor <= path.length - suffix.length;
}

function decodeSafely(path: string): string {
  try {
    return decodeURI(path);
  } catch {
    return path;
  }
}

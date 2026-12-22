import { readLinks, normalizedHost } from './links.ts';
import { matchBrand, onSite, siteKey, type Presence } from './match.ts';
import type { Brand } from './plan.ts';
import { ANSWER_LIMITS } from './record.ts';

export interface AnswerInspection {
  /** A URL explicitly present in pasted text does not prove the assistant consulted it. */
  readonly presence: Presence;
  readonly ownLinks: readonly string[];
  readonly otherSites: readonly string[];
  readonly truncated: boolean;
}

/** Inspect a single pasted answer locally. Keep the first normalized URL of each page,
 * stripping parameters and fragments; never expose other sites' private paths. */
export function inspectAnswer(brand: Brand, pasted: string): AnswerInspection {
  const site = siteKey(brand.site);
  if (site === null) throw new RangeError('Invalid site');
  const text = pasted.slice(0, ANSWER_LIMITS.textLength);
  let truncated = pasted.length > text.length;
  const pages = new Map<string, string>();
  const others = new Set<string>();
  readLinks(text, ({ url, explicit }) => {
    if (!explicit) return;
    const host = normalizedHost(url);
    url.hash = '';
    url.search = '';
    const key = host + ':' + url.port + url.pathname;
    if (pages.has(key)) return;
    if (url.href.length > ANSWER_LIMITS.sourceLength || pages.size >= ANSWER_LIMITS.sources) {
      truncated = true;
      return;
    }
    pages.set(key, url.href);
    if (!onSite(host, site)) others.add(host);
  });
  const sources = [...pages.values()];
  const ownLinks = sources.filter((url) => onSite(normalizedHost(new URL(url)), site));
  return {
    presence: matchBrand(brand, { text, sources }).presence,
    ownLinks,
    otherSites: [...others],
    truncated,
  };
}

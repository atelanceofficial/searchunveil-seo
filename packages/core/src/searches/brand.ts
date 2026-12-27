import { fold } from '../text/fold.ts';

/**
 * Tells searches for the site itself from all others. People who type a site's name want that
 * site and click it far more often, whatever its place, so they are looked at separately.
 */

/** Parts in front of a name that say what a page is for, not whose it is. */
const SERVICES = new Set([
  ...['www', 'www2', 'm', 'mobile', 'amp', 'shop', 'store', 'blog', 'news', 'help', 'support'],
  ...['docs', 'app', 'web', 'en', 'tr', 'de', 'es', 'fr', 'ar', 'zh', 'cn', 'us', 'uk'],
]);

/** Second-level endings in front of a country code: `com` in `acme.com.tr`, `co` in `acme.co.uk`. */
const SECOND_LEVEL = new Set([
  ...['com', 'co', 'org', 'or', 'net', 'ne', 'gen', 'web', 'info', 'biz', 'name', 'firm', 'ind'],
  ...['edu', 'ac', 'k12', 'sch', 'gov', 'gouv', 'gob', 'gv', 'go', 'gos', 'mil', 'bel', 'pol'],
  ...['av', 'dr', 'tv', 'asso', 'nom', 'ltd', 'plc', 'me', 'nhs', 'id', 'res', 'art', 'eco'],
]);

/** Addresses under which many sites live, each with its own name in front. */
const HOSTING = new Set([
  ...['myshopify.com', 'wordpress.com', 'blogspot.com', 'wixsite.com', 'webflow.io'],
  ...['github.io', 'gitlab.io', 'pages.dev', 'web.app', 'vercel.app', 'netlify.app'],
  ...['substack.com', 'tumblr.com', 'weebly.com', 'squarespace.com', 'business.site'],
]);

/** Names this short are part of many other words, so they only count as a word of their own. */
const SHORT = 4;

/** The site's own name, as people type it, read from the exported page addresses. */
export function brandTerms(pages: readonly string[]): readonly string[] {
  const hosts = new Map<string, number>();
  for (const page of pages) {
    const host = /^https?:\/\/([^/?#:@\s]+)/i.exec(page.trim())?.[1]?.toLowerCase();
    if (host !== undefined) hosts.set(host, (hosts.get(host) ?? 0) + 1);
  }
  const [most] = [...hosts].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  const written = most === undefined ? '' : siteName(most[0]);
  const name = joined(written);
  // One letter, or a name that is stored in code (`xn--…`), is nothing people would search for.
  return Array.from(name).length < 2 || written.startsWith('xn--') ? [] : [name];
}

/** The part of a host that someone chose: `acme-coffee` in `www.acme-coffee.com.tr`. */
function siteName(host: string): string {
  const labels = host.split('.').filter((label) => label !== '');
  while (labels.length > 2 && SERVICES.has(labels[0] ?? '')) labels.shift();
  const [last = ''] = labels.slice(-1);
  // An address of numbers has no name, and neither has a computer on the own network.
  if (labels.length < 2 || /^\d+$/.test(last)) return '';
  const second = labels.at(-2) ?? '';
  const third = labels.at(-3);
  const longEnding =
    HOSTING.has(`${second}.${last}`) || (last.length === 2 && SECOND_LEVEL.has(second));
  return longEnding && third !== undefined ? third : second;
}

const joined = (text: string) => fold(text).replaceAll(' ', '');

/** Whether a search contains the site's name, spelled together or apart. */
export function isBrandSearch(query: string, brands: readonly string[]): boolean {
  const words = fold(query).split(' ');
  return brands.some((brand) => {
    if (brand === '') return false;
    return words.some((_, start) => {
      // Joins one word after the other until the name is complete, or can't become it any more.
      let text = '';
      for (const word of words.slice(start)) {
        text += word;
        if (text === brand) return true;
        if (text.startsWith(brand)) return brand.length > SHORT;
        if (!brand.startsWith(text)) return false;
      }
      return false;
    });
  });
}

import { siteAddress } from '../audit/address.ts';

/** The visible words and URL hosts are separate evidence. A name inside a referrer,
 * path, query or another site's hostname isn't a mention. Never follow the links. */
interface Address {
  readonly url: URL;
  readonly explicit: boolean;
}

// Keep URL tokens intact, including a redirect's entire query. Reject unsupported
// schemes and credentials as a whole instead of re-reading a nested URL.
const LINKS =
  /[a-z][a-z\d+.-]*:\/\/[^\s<>"'`\u2018\u2019\u201c\u201d\u00ab\u00bb，。！？、；【】（）]*|[\p{L}\p{M}\d_-]+(?:\.[\p{L}\p{M}\d_-]+)+(?::\d+)?(?:[/?#][^\s<>"'`\u2018\u2019\u201c\u201d\u00ab\u00bb，。！？、；【】（）]*)?|[\p{L}\p{M}\d_-]+/giu;

function withoutSuffix(token: string): string {
  let parens = 0,
    brackets = 0;
  for (const c of token) {
    if (c === '(') parens++;
    if (c === ')') parens--;
    if (c === '[') brackets++;
    if (c === ']') brackets--;
  }
  let end = token.length;
  while (end > 0) {
    const c = token[end - 1] ?? '';
    if (c === ')' && parens < 0) parens++;
    else if (c === ']' && brackets < 0) brackets++;
    else if (!'.,:;!?*،؛؟'.includes(c)) break;
    end--;
  }
  return token.slice(0, end);
}

/** Remove URL tokens from prose. Consume ordinary words in one step to avoid rescanning
 * every suffix of a long unbroken string. Markdown labels remain ordinary prose. */
export function readLinks(text: string, found: (address: Address) => void): string {
  return text.normalize('NFC').replace(LINKS, (token) => {
    if (!token.includes('.') && !token.includes('://')) return token;
    const clean = withoutSuffix(token);
    const absolute = siteAddress(clean);
    if (absolute !== null) {
      const url = new URL(absolute);
      found({ url, explicit: /^https?:\/\//i.test(clean) });
    }
    return ' ';
  });
}

export function normalizedHost(url: URL): string {
  return url.hostname.replace(/\.$/, '').replace(/^www\./, '');
}

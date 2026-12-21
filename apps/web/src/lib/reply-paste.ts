import { ANSWER_LIMITS, siteAddress } from '@searchunveil/core';
import { parseInertHtml } from './inert-html.ts';

const visibleText = (s: string) => s.normalize('NFC').replace(/\s+/g, ' ').trim();

/**
 * Clipboard text often drops the destination of a citation chip. Only suggest
 * absolute web links whose label actually occurs in the user's pasted text.
 * Never navigate, import markup or silently count a suggestion as a source.
 */
export function suggestedLinks(data: DataTransfer | null): string[] {
  if (!data) return [];
  try {
    const text = data.getData('text/plain');
    if (!text || text.length > ANSWER_LIMITS.textLength) return [];
    const markup = data.getData('text/html');
    if (!markup || markup.length > 512_000 || !/<a\s/i.test(markup)) return [];
    const body = parseInertHtml(markup).body;
    const plain = visibleText(text);
    const links = new Set<string>();
    let room = ANSWER_LIMITS.textLength - text.length;
    const anchors = body.querySelectorAll('a[href]');
    for (const anchor of Array.from(anchors).slice(0, 200)) {
      if (anchor.closest('[hidden],[aria-hidden="true"],[inert],script,style,template,noscript'))
        continue;
      if (
        anchor instanceof HTMLElement &&
        (anchor.style.display === 'none' || anchor.style.visibility === 'hidden')
      )
        continue;
      const label = visibleText(anchor.textContent);
      const raw = anchor.getAttribute('href')?.trim() ?? '';
      if (
        !label ||
        !plain.includes(label) ||
        !/^https?:\/\//i.test(raw) ||
        raw.length > ANSWER_LIMITS.sourceLength
      )
        continue;
      const link = siteAddress(raw);
      if (!link) continue;
      const url = new URL(link);
      url.search = '';
      url.hash = '';
      const canonical = url.href;
      if (
        plain.includes(canonical) ||
        (url.pathname === '/' && plain.includes(url.origin)) ||
        links.has(canonical)
      )
        continue;
      if (canonical.length > ANSWER_LIMITS.sourceLength || canonical.length + 1 > room) continue;
      links.add(canonical);
      room -= canonical.length + 1;
      if (links.size === ANSWER_LIMITS.sources) break;
    }
    return [...links];
  } catch {
    // Rich clipboard data and HTML parsing are optional. Plain paste stays native.
    return [];
  }
}

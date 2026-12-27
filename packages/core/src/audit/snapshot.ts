/**
 * The facts a page review needs, extracted from a parsed HTML document.
 *
 * Extraction uses only standard DOM interfaces, so it works with a browser's `DOMParser`
 * (which parses exactly as browsers do and never runs scripts or loads resources) and with
 * spec-compliant implementations such as jsdom. Review rules then work on this plain data.
 */

export interface PageSnapshot {
  /** The page's address, when the person provided a valid one. */
  readonly url: string | null;
  readonly lang: string | null;
  readonly titles: readonly HeadValue[];
  readonly descriptions: readonly HeadValue[];
  readonly robots: readonly RobotsDirective[];
  readonly canonicals: readonly HeadValue[];
  readonly viewport: string | null;
  readonly charset: string | null;
  readonly headings: readonly Heading[];
  readonly images: readonly PageImage[];
  readonly links: readonly PageLink[];
  readonly alternates: readonly Alternate[];
  readonly structuredData: readonly StructuredDataBlock[];
  readonly openGraph: Readonly<Record<string, string>>;
  readonly baseHref: string | null;
  /** SEO-relevant head elements that the HTML parser placed in the body. */
  readonly misplaced: readonly string[];
  /** The first element or text that ended the `<head>` early, as written. */
  readonly headBreaker: string | null;
  /** True when the `<head>` ends with a `<noscript>` element. */
  readonly headEndsWithNoscript: boolean;
  /** Words in the text a visitor reads (scripts, styles and templates left out). */
  readonly words: number;
  /**
   * The start of that text, for summaries; at most {@link TEXT_SAMPLE_LENGTH} characters, with
   * each block of text (paragraph, heading, list item) on its own line.
   */
  readonly textSample: string;
}

/** How much of a page's text a snapshot keeps. */
export const TEXT_SAMPLE_LENGTH = 6000;

export interface HeadValue {
  readonly value: string;
  readonly inHead: boolean;
}

export interface RobotsDirective {
  /** `robots`, or a crawler-specific name such as `googlebot`. */
  readonly name: string;
  readonly content: string;
  readonly inHead: boolean;
}

export interface Heading {
  readonly level: 1 | 2 | 3 | 4 | 5 | 6;
  readonly text: string;
}

export interface PageImage {
  readonly src: string;
  /** `null` when the `alt` attribute is missing; `''` marks a decorative image. */
  readonly alt: string | null;
  /** Hidden from assistive technology, so it needs no text alternative. */
  readonly hidden: boolean;
}

export interface PageLink {
  readonly href: string;
  /** The name assistive technology announces for the link. */
  readonly name: string;
  readonly nofollow: boolean;
}

export interface Alternate {
  readonly hreflang: string;
  readonly href: string;
}

export interface StructuredDataBlock {
  readonly valid: boolean;
  readonly types: readonly string[];
}

const HTML_NS = 'http://www.w3.org/1999/xhtml';
const ROBOTS_NAMES = /^(robots|googlebot|googlebot-news|bingbot)$/i;
/** Elements that may legitimately appear in the `<head>`. */
const HEAD_ELEMENTS = new Set([
  'base',
  'link',
  'meta',
  'noscript',
  'script',
  'style',
  'template',
  'title',
]);
const SNIPPET_LENGTH = 160;
// DOM constants, spelled out because `Node` and `NodeFilter` are not globals outside browsers.
const ELEMENT_NODE = 1;
const TEXT_NODE = 3;
const SHOW_ELEMENT = 0x1;
const SHOW_TEXT = 0x4;

function text(node: Node | null): string {
  return (node?.textContent ?? '').replace(/\s+/g, ' ').trim();
}

/**
 * Lines that go on without a space, told by the characters around the break. Chinese and Japanese
 * put none between words. A word broken after its hyphen goes on too (`Award-<br>winning`), unless
 * the hyphen stands for a word still to come (`Vor-<br>und Nachteile`).
 */
const GOES_ON =
  /[\p{scx=Han}\p{scx=Hira}\p{scx=Kana}\uFF01-\uFF60]\n[\p{scx=Han}\p{scx=Hira}\p{scx=Kana}\uFF01-\uFF60]|[\p{L}\p{N}][-\u00AD\u2010]\n(?!(?:and|or|und|oder) )[\p{L}\p{N}]/u;

/** Whether an element's text stands on lines of its own: its own style says so, or its kind. */
function isBlock(element: Element): boolean {
  const own = /(?:^|;)\s*display\s*:\s*([a-z]+)/i.exec(element.getAttribute('style') ?? '')?.[1];
  return own === undefined ? BLOCKS.has(element.localName) : !/^(?:inline|contents)$/i.test(own);
}

/**
 * An element's text with a space wherever a visitor sees a new line: `Fresh<br>coffee` reads
 * "Fresh coffee". Words split across inline elements, as in `<b>c</b>offee`, stay whole.
 */
function spacedText(element: Element | null, document: Document): string {
  if (element === null) return '';
  const walker = document.createTreeWalker(element, SHOW_ELEMENT | SHOW_TEXT);
  const lines = [''];
  let last: Element | null = null;
  for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
    if (node.nodeType === ELEMENT_NODE) {
      if ((node as Element).localName === 'br' || isBlock(node as Element)) lines.push('');
      continue;
    }
    let block = node.parentElement;
    while (block !== null && block !== element && !isBlock(block)) block = block.parentElement;
    if (block !== last) lines.push('');
    lines.push((lines.pop() ?? '') + (node.nodeValue ?? ''));
    last = block;
  }
  return lines
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter((line) => line !== '')
    .reduce((before, line) => {
      const goesOn = GOES_ON.test(`${before.slice(-3)}\n${line.slice(0, 5)}`);
      return `${before}${goesOn ? '' : ' '}${line}`;
    }, '')
    .trim();
}

function tokens(value: string | null): string[] {
  return (value ?? '').toLowerCase().split(/\s+/).filter(Boolean);
}

function isHtml(element: Element): boolean {
  return element.namespaceURI === HTML_NS;
}

/** The start tag of an element, as a short snippet for evidence. */
export function startTag(element: Element): string {
  const attributes = Array.from(element.attributes)
    .map((a) => (a.value === '' ? ` ${a.name}` : ` ${a.name}="${a.value.slice(0, 80)}"`))
    .join('');
  const tag = `<${element.localName}${attributes}>`;
  return tag.length > SNIPPET_LENGTH ? `${tag.slice(0, SNIPPET_LENGTH - 2)}…>` : tag;
}

/** Text a screen reader would announce for an element: a close, deliberately simple approximation. */
function accessibleName(element: Element, document: Document): string {
  const label = element.getAttribute('aria-label')?.trim();
  if (label) return label;
  // Unlike other token lists, ids keep their case: `cartLabel` is not `cartlabel`.
  const labelledBy = (element.getAttribute('aria-labelledby') ?? '')
    .split(/\s+/)
    .filter(Boolean)
    .map((id) => spacedText(document.getElementById(id), document))
    .join(' ')
    .trim();
  if (labelledBy) return labelledBy;
  const content = [
    spacedText(element, document),
    ...Array.from(element.querySelectorAll('img[alt]'), (img) => img.getAttribute('alt') ?? ''),
  ]
    .join(' ')
    .trim();
  if (content) return content;
  return element.getAttribute('title')?.trim() ?? '';
}

function metaByName(document: Document, pattern: RegExp): Element[] {
  return Array.from(document.querySelectorAll('meta[name]')).filter((m) =>
    pattern.test(m.getAttribute('name')?.trim() ?? ''),
  );
}

function linksWithRel(document: Document, rel: string): Element[] {
  return Array.from(document.querySelectorAll('link[rel]')).filter((l) =>
    tokens(l.getAttribute('rel')).includes(rel),
  );
}

function collectTypes(value: unknown, into: Set<string>, depth = 0): void {
  if (depth > 20 || value === null || typeof value !== 'object') return;
  if (Array.isArray(value)) {
    for (const item of value) collectTypes(item, into, depth + 1);
    return;
  }
  for (const [key, item] of Object.entries(value)) {
    if (key === '@type') {
      for (const type of Array.isArray(item) ? item : [item])
        if (typeof type === 'string') into.add(type);
    } else {
      collectTypes(item, into, depth + 1);
    }
  }
}

export function extractSnapshot(document: Document, url: string | null = null): PageSnapshot {
  const head = document.head;
  const inHead = (element: Element) => head.contains(element);

  const titles = Array.from(document.getElementsByTagName('title'))
    .filter(isHtml)
    .map((t) => ({ value: text(t), inHead: inHead(t) }));
  const descriptions = metaByName(document, /^description$/i).map((m) => ({
    value: (m.getAttribute('content') ?? '').trim(),
    inHead: inHead(m),
  }));
  const robots = metaByName(document, ROBOTS_NAMES).map((m) => ({
    name: (m.getAttribute('name') ?? '').trim().toLowerCase(),
    content: (m.getAttribute('content') ?? '').trim(),
    inHead: inHead(m),
  }));
  const canonicalLinks = linksWithRel(document, 'canonical');
  const alternateLinks = linksWithRel(document, 'alternate').filter((l) =>
    l.hasAttribute('hreflang'),
  );
  const viewport = metaByName(document, /^viewport$/i)[0]?.getAttribute('content') ?? null;

  let charset = document.querySelector('meta[charset]')?.getAttribute('charset') ?? null;
  if (charset === null) {
    const equiv = Array.from(document.querySelectorAll('meta[http-equiv]')).find(
      (m) => m.getAttribute('http-equiv')?.toLowerCase() === 'content-type',
    );
    charset = /charset=([^;\s]+)/i.exec(equiv?.getAttribute('content') ?? '')?.[1] ?? null;
  }

  const headings = Array.from(document.body.querySelectorAll('h1, h2, h3, h4, h5, h6')).map(
    (h) => ({
      level: Number(h.localName.charAt(1)) as Heading['level'],
      text: accessibleName(h, document),
    }),
  );

  const images = Array.from(document.body.getElementsByTagName('img')).map((img) => ({
    src: img.getAttribute('src') ?? img.getAttribute('data-src') ?? '',
    alt: img.getAttribute('alt'),
    hidden: isUnseen(img),
  }));

  const links = Array.from(document.body.querySelectorAll('a[href]')).map((a) => ({
    href: (a.getAttribute('href') ?? '').trim(),
    name: accessibleName(a, document),
    nofollow: tokens(a.getAttribute('rel')).includes('nofollow'),
  }));

  const structuredData = Array.from(document.querySelectorAll('script[type]'))
    .filter((s) => s.getAttribute('type')?.trim().toLowerCase() === 'application/ld+json')
    .map((script) => {
      try {
        const types = new Set<string>();
        collectTypes(JSON.parse(script.textContent), types);
        return { valid: true, types: [...types] };
      } catch {
        return { valid: false, types: [] };
      }
    });

  const openGraph: Record<string, string> = {};
  for (const meta of document.querySelectorAll('meta[property]')) {
    const property = meta.getAttribute('property')?.trim().toLowerCase() ?? '';
    if (property.startsWith('og:') && !(property in openGraph)) {
      openGraph[property] = (meta.getAttribute('content') ?? '').trim();
    }
  }

  const { misplaced, headBreaker } = findMisplacedHeadElements(document);
  const { words, textSample } = readableText(document);

  return {
    url,
    lang: document.documentElement.getAttribute('lang'),
    titles,
    descriptions,
    robots,
    canonicals: canonicalLinks.map((l) => ({
      value: (l.getAttribute('href') ?? '').trim(),
      inHead: inHead(l),
    })),
    viewport,
    charset,
    headings,
    images,
    links,
    alternates: alternateLinks.map((l) => ({
      hreflang: (l.getAttribute('hreflang') ?? '').trim(),
      href: (l.getAttribute('href') ?? '').trim(),
    })),
    structuredData,
    openGraph,
    baseHref: document.querySelector('base[href]')?.getAttribute('href') ?? null,
    misplaced,
    headBreaker,
    headEndsWithNoscript: head.lastElementChild?.localName === 'noscript',
    words,
    textSample,
  };
}

/** Elements whose text a visitor never reads as page content. */
const NOT_READ = new Set(['script', 'style', 'noscript', 'template', 'svg', 'math']);

/** The page's readable text: every text node in the body outside scripts, styles and the like. */
/** Elements that start a new block of text: their text is kept on its own line. */
const BLOCKS = new Set([
  'address',
  'article',
  'aside',
  'blockquote',
  'dd',
  'details',
  'div',
  'dl',
  'dt',
  'figcaption',
  'figure',
  'footer',
  'form',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'header',
  'hr',
  'li',
  'main',
  'nav',
  'ol',
  'p',
  'pre',
  'section',
  'summary',
  'table',
  'td',
  'th',
  'tr',
  'ul',
]);

/**
 * The text a visitor reads, in document order. Each block (a paragraph, a heading, a list item)
 * starts a new line, so later readers can tell a menu or a heading from a sentence.
 */
function readableText(document: Document): { words: number; textSample: string } {
  let words = 0;
  let sample = '';
  let lastBlock: Element | null = null;
  const walker = document.createTreeWalker(document.body, SHOW_TEXT);
  for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
    let parent = node.parentElement;
    let block: Element | null = null;
    let skipped = false;
    while (parent !== null && parent !== document.body) {
      if (NOT_READ.has(parent.localName) || parent.hasAttribute('hidden')) {
        skipped = true;
        break;
      }
      if (block === null && BLOCKS.has(parent.localName)) block = parent;
      parent = parent.parentElement;
    }
    if (skipped) continue;
    const value = (node.nodeValue ?? '').replace(/\s+/g, ' ').trim();
    if (value === '') continue;
    words += value.split(' ').length;
    if (sample.length < TEXT_SAMPLE_LENGTH) {
      sample += (sample === '' ? '' : block === lastBlock ? ' ' : '\n') + value;
    }
    lastBlock = block;
  }
  return { words, textSample: sample.slice(0, TEXT_SAMPLE_LENGTH) };
}

/**
 * HTML parsers end the `<head>` at the first element or text that does not belong there; every
 * head element after it lands in the body, where search engines ignore it. This finds those
 * elements, and the element or text that ended the head.
 */
function findMisplacedHeadElements(document: Document): {
  misplaced: string[];
  headBreaker: string | null;
} {
  const body = document.body;
  const misplacedElements = Array.from(
    body.querySelectorAll('title, meta[name], link[rel]'),
  ).filter((element) => {
    if (element.localName === 'title') return isHtml(element);
    if (element.localName === 'meta') {
      return /^(description|robots|googlebot|viewport)$/i.test(
        element.getAttribute('name')?.trim() ?? '',
      );
    }
    const rel = tokens(element.getAttribute('rel'));
    return (
      rel.includes('canonical') || (rel.includes('alternate') && element.hasAttribute('hreflang'))
    );
  });
  const first = misplacedElements[0];
  if (first === undefined) return { misplaced: [], headBreaker: null };

  let headBreaker: string | null = null;
  const walker = document.createTreeWalker(body, SHOW_ELEMENT | SHOW_TEXT);
  for (let node = walker.nextNode(); node !== null && node !== first; node = walker.nextNode()) {
    if (node.nodeType === TEXT_NODE) {
      const value = (node.nodeValue ?? '').trim();
      const parent = node.parentElement?.localName ?? '';
      if (value !== '' && !HEAD_ELEMENTS.has(parent)) {
        headBreaker =
          value.length > SNIPPET_LENGTH ? `${value.slice(0, SNIPPET_LENGTH - 1)}…` : value;
        break;
      }
    } else if (node.nodeType === ELEMENT_NODE && !HEAD_ELEMENTS.has((node as Element).localName)) {
      headBreaker = startTag(node as Element);
      break;
    }
  }
  return { misplaced: misplacedElements.map(startTag), headBreaker };
}

/** Only a single-page review keeps this longer, separate search index. ZIP scans stay compact. */
export const EVIDENCE_LIMIT = 80_000;

export interface PageContent {
  readonly text: string;
  readonly truncated: boolean;
}

const OMIT_FROM_EVIDENCE = new Set([
  ...NOT_READ,
  'nav',
  'footer',
  'aside',
  'form',
  'button',
  'select',
  'textarea',
  'dialog',
  'iframe',
  'canvas',
  'object',
]);
const SUPPRESSED =
  /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse))\s*(?:!\s*important\s*)?(?:;|$)/i;

/** Whether an element's own attributes hide it, and all it holds, from every reader. */
const isSuppressing = (element: Element) =>
  element.hasAttribute('hidden') ||
  element.getAttribute('aria-hidden')?.toLowerCase() === 'true' ||
  SUPPRESSED.test(element.getAttribute('style') ?? '');

/**
 * Whether nobody is meant to perceive an image: it says so itself, assistive technology skips what
 * it is in, or it is a tracking pixel in a hidden place. An image that only waits in a closed tab
 * or on a later slide is none of these: visitors will see it.
 */
function isUnseen(img: Element): boolean {
  const role = img.getAttribute('role')?.trim().toLowerCase() ?? '';
  if (role === 'presentation' || role === 'none' || isSuppressing(img)) return true;
  const isPixel = ['width', 'height'].some((side) =>
    /^\s*[01](?:px)?\s*$/i.test(img.getAttribute(side) ?? ''),
  );
  for (let around = img.parentElement; around !== null; around = around.parentElement) {
    if (around.getAttribute('aria-hidden')?.toLowerCase() === 'true') return true;
    if (isPixel && isSuppressing(around)) return true;
  }
  return false;
}

/** Read text only. Keep paragraph boundaries so quotes never splice unrelated blocks. */
export function extractPageContent(doc: Document): PageContent {
  const root = doc.body.querySelector('main') ?? doc.body;
  const walker = doc.createTreeWalker(root, SHOW_TEXT);
  let last: Element | null = null;
  let text = '';
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const value = (node.nodeValue ?? '').replace(/\s+/g, ' ').trim();
    if (!value) continue;
    let block: Element | null = null;
    let omit = false;
    for (let parent = node.parentElement; parent; parent = parent.parentElement) {
      if (
        OMIT_FROM_EVIDENCE.has(parent.localName) ||
        isSuppressing(parent) ||
        (parent.localName === 'header' && root === doc.body)
      ) {
        omit = true;
        break;
      }
      if (!block && BLOCKS.has(parent.localName)) block = parent;
      if (parent === doc.body) break;
    }
    if (omit) continue;
    const space = !text ? '' : block === last ? ' ' : '\n';
    const room = EVIDENCE_LIMIT - text.length - space.length;
    if (value.length > room) {
      // A partial final word could change the meaning of a quote.
      const tail = value.slice(0, Math.max(0, room)).replace(/\S+$/u, '').trimEnd();
      return { text: tail ? text + space + tail : text, truncated: true };
    }
    text += space + value;
    last = block;
  }
  return { text, truncated: false };
}

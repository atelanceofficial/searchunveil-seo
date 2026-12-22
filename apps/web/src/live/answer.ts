import { mentionsName, onSite, siteKey, type Locale } from '@searchunveil/core';
import type { WebSource } from './search.ts';

export interface ResultCard extends Omit<WebSource, 'highlights'> {
  readonly excerpt: string;
}

export interface LiveReport {
  readonly sources: readonly ResultCard[];
  /** Original source order, zero-based. No attribution when we have no usable evidence. */
  readonly answer: { readonly source: number; readonly quotes: readonly string[] } | null;
}

interface Passage {
  readonly text: string;
  readonly score: number;
  readonly label: string;
}

const QUESTION_WORDS = new Set(
  'how why who where what which when the and for are does this that about can between from with any was whose there is it of to in do a an ve bu bir gibi ne nedir nelerdir nerede nelerden neden neye nasil hangi hakkinda icin mi mu kim kac kadar ile arasindaki fark da de nin nun un en la los las del que por cual como donde der die das wie ist was ein eine von den des und zu le les est qui ou une dans pour sur sont et من ما متى كيف هل هو هي على ماذا في عن'.split(
    ' ',
  ),
);

function terms(text: string): Set<string> {
  const normalized = text
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replaceAll('ı', 'i');
  const words = normalized.match(/[\p{L}\p{N}]+/gu) ?? [];
  const tokens = new Set<string>();
  for (const word of words) {
    if (/\p{Script=Han}/u.test(word)) {
      for (let i = 0; i + 1 < word.length; i++) tokens.add(word.slice(i, i + 2));
    } else if (word.length > 1 && !QUESTION_WORDS.has(word)) {
      tokens.add(word.length > 5 ? word.slice(0, 5) : word);
    }
  }
  return tokens;
}

function sentences(text: string, locale: Locale): string[] {
  const segmenter =
    typeof Intl.Segmenter === 'function'
      ? new Intl.Segmenter(locale, { granularity: 'sentence' })
      : null;
  const sentences: string[] = [];
  const paragraphs = text.split(/\n(?:\s*\n|(?=[-*#•] ))/u);
  for (const paragraph of paragraphs) {
    const line = paragraph
      .trim()
      .replace(/^[-*•]\s+/u, '')
      .replace(/!?\[([^\]\n]{1,250})\]\(https?:\/\/[^\s)]*\)/gu, '$1')
      .replace(/\[\d{1,3}\]/gu, '')
      .replaceAll('**', '')
      .replaceAll('__', '')
      .replace(/\s+/gu, ' ');
    if (!line || line.startsWith('#') || line.length > 5000) continue;
    const pieces =
      segmenter === null
        ? line.split(/(?<=[.!。！])\s+/u)
        : Array.from(segmenter.segment(line), (part) => part.segment);
    for (const raw of pieces) {
      const sentence = raw.trim();
      if (sentence.length < (locale === 'zh-CN' ? 9 : 24) || sentence.length > 360) continue;
      if (!/[.!。！][”"’»)]?$/u.test(sentence) || /^[\p{Ll}\s.,:…?]/u.test(sentence)) continue;
      if (
        /…|\.\.\.|https?:|[<>#|]|(?:ignore|disregard) (?:all |any )?(?:previous|prior) instructions|önceki talimat|abone ol|gizlilik politikası|click here|subscribe|cookies?|bu sayfa|bu yazıda|this (?:page|article)/iu.test(
          sentence,
        )
      )
        continue;
      sentences.push(sentence);
      if (sentences.length >= 90) return sentences;
    }
  }
  return sentences;
}

function rank(text: string, query: Set<string>, index: number): Passage | null {
  const words = terms(text);
  let matches = 0;
  for (const word of query) if (words.has(word)) matches++;
  if (!matches) return null;
  const label = /^([\p{L}\p{N} ][^:]{0,35})\s*[:：]\s*/u.exec(text)?.[1] ?? '';
  const subject = [...terms(label)].filter((word) => query.has(word));
  // Reward complete direct definitions. Do not use the text of unrelated headings.
  const direct = subject.length === 1 && terms(label).size === 1;
  const concise = Math.max(0, 1 - Math.abs(95 - text.length) / 155);
  const score = matches * 2 + concise + 1 / (index + 1) + (direct ? 2.2 : 0);
  return { text, score, label: direct ? (subject[0] ?? '') : '' };
}

/** Exa ranks web documents. Select verbatim evidence within them, never generate
 * new facts. A comparison can use two definitions from the same source. */
export function makeReport(
  question: string,
  results: readonly WebSource[],
  locale: Locale,
): LiveReport {
  const query = terms(question);
  const candidates = results.map((source) => {
    const ranked = sentences(source.highlights, locale)
      .map((text, index) => rank(text, query, index))
      .filter((item): item is Passage => item !== null)
      .sort((a, b) => b.score - a.score);
    const first = ranked[0];
    const definition = ranked.find((item) => item.label);
    const other = ranked.find((item) => item.label && item.label !== definition?.label);
    if (definition && other && definition.text.length + other.text.length <= 430) {
      return {
        score: Math.max(definition.score, other.score, first?.score ?? 0) + 3,
        quotes: [definition.text, other.text],
      };
    }
    return { score: first?.score ?? 0, quotes: first ? [first.text] : [] };
  });
  const sources = results.map(({ title, host, url }, index) => ({
    title,
    host,
    url,
    excerpt: candidates[index]?.quotes[0] ?? '',
  }));
  const best = candidates
    .map((candidate, index) => ({
      ...candidate,
      source: index,
      weight: candidate.score - Math.log2(index + 1) * 1.65,
    }))
    .filter((candidate) => candidate.quotes.length > 0)
    .sort((a, b) => b.weight - a.weight)[0];
  return { sources, answer: best ? { source: best.source, quotes: best.quotes } : null };
}

/** Count only the displayed content. A site match and a written name are different evidence. */
export function checkPresence(report: LiveReport, website: string, brand: string) {
  const site = siteKey(website);
  const name = brand.trim();
  const rows = report.sources.map((source, index) => {
    const excerpts = report.answer?.source === index ? report.answer.quotes : [source.excerpt];
    return {
      site: site !== null && onSite(source.host, site),
      brand: name !== '' && [source.title, ...excerpts].some((part) => mentionsName(part, name)),
    };
  });
  return {
    site,
    name,
    rows,
    sites: rows.filter((row) => row.site).length,
    mentions: rows.filter((row) => row.brand).length,
  };
}

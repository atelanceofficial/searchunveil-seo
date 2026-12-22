import type { PageReport } from '../audit/review.ts';
import { fold } from '../text/fold.ts';
import { baseLanguage, detectLanguage, isStopword, tokenize } from './language.ts';

/** A retrieval score orders excerpts internally. It is never a probability of truth. */
export interface Passage {
  /** One-based position among the page's extracted text blocks. */
  readonly block: number;
  readonly text: string;
  readonly heading: string | null;
  readonly matches: readonly string[];
}

export interface PageAnswer {
  readonly terms: readonly string[];
  readonly missing: readonly string[];
  readonly passages: readonly Passage[];
  readonly truncated: boolean;
}

export const QUESTION_LENGTH = 300;
const MAX_EXCERPT = 440;
const QUESTIONS: Readonly<Record<string, ReadonlySet<string>>> = {
  tr: new Set([
    'nedir',
    'neye',
    'hangi',
    'kaç',
    'kimdir',
    'nereden',
    'nasıl',
    'nasil',
    'kadar',
    'söyler',
    'misin',
    'mısınız',
    'zaman',
    'yapılır',
    'yapabilirim',
    'bulabilirim',
  ]),
  en: new Set(['much', 'please', 'tell', 'find', 'get', 'give']),
  fr: new Set(['combien', 'puis', 'trouver']),
  es: new Set(['cuánto', 'puedo', 'encontrar']),
  de: new Set(['viel', 'viele', 'lange', 'finde']),
  zh: new Set(['多少', '怎么', '如何', '什么', '哪里', '为什么']),
  ar: new Set(['متى', 'كيف', 'ماذا', 'هل', 'كم', 'أين']),
};
// No fuzzy edit distance for numbers or names. Limit weaker matches to common inflections.
const TURKISH_SUFFIX =
  /^(?:lar|ler)?(?:imiz|umuz|iniz|unuz|lari|leri|si|su|i|u|im|um)?(?:ndan|nden|dan|den|tan|ten|nda|nde|da|de|ta|te|ni|nu|yi|yu|nin|nun|in|un|na|ne|ya|ye|a|e|yla|yle|dir|dur|tir|tur)?$/;
// Very short stems are ambiguous (e.g. Turkish "al" in "alan"). Allow only
// common units for inflected phrases like "14 gündür" and "5 yıldır".
const SHORT_UNITS = new Set(['gun', 'yil', 'ay', 'kez', 'yuz', 'ton']);
function variant(a: string, b: string, lang: string | null): boolean {
  const [root, word] = a.length < b.length ? [a, b] : [b, a];
  if (
    (root.length < 4 && !(lang === 'tr' && SHORT_UNITS.has(root))) ||
    !word.startsWith(root) ||
    !/^\p{L}+$/u.test(word)
  )
    return false;
  const suffix = word.slice(root.length);
  return lang === 'tr' ? TURKISH_SUFFIX.test(suffix) : lang === 'en' && /^(s|es)$/.test(suffix);
}

interface SearchTerm {
  readonly word: string;
  readonly key: string;
}

function termsOf(text: string, lang: string | null): SearchTerm[] {
  const items: SearchTerm[] = [];
  for (const t of tokenize(text, lang)) {
    if (isStopword(t.norm, lang) || QUESTIONS[lang ?? '']?.has(t.norm)) continue;
    const key = fold(t.norm);
    if (key && (key.length > 1 || /[\p{N}\p{Script=Han}]/u.test(key)))
      items.push({ key, word: t.surface });
  }
  return items;
}

interface Candidate extends Passage {
  readonly terms: number;
  readonly frequencies: ReadonlyMap<number, number>;
  readonly adjacent: number;
}

/** Split long paragraphs at natural boundaries. Never join text from different blocks. */
function excerpts(line: string): string[] {
  const parts: string[] = [];
  let start = 0;
  while (start < line.length) {
    let end = Math.min(start + MAX_EXCERPT, line.length);
    if (end < line.length) {
      const chunk = line.slice(start, end);
      const breaks = [...chunk.matchAll(/[.!?。！？]\s*|\s+/gu)];
      const last = breaks.at(-1);
      if (last && last.index > MAX_EXCERPT / 2) end = start + last.index + last[0].length;
      if (/[\uD800-\uDBFF]/.test(line.charAt(end - 1))) end--;
    }
    const part = line.slice(start, end).trim();
    if (part) parts.push(part);
    start = end;
  }
  return parts;
}

/**
 * Rank the page's own passages using BM25, distinct query coverage and ordered pairs.
 * A heading may supply context for the first paragraph below it, never stand in for evidence.
 * Results always contain literal text copied from the parsed HTML.
 */
export function answerPage(report: PageReport, question: string): PageAnswer {
  const body = report.content?.text ?? report.facts.textSample;
  const truncated = report.content?.truncated ?? true;
  const detected = detectLanguage(body.slice(0, 6000));
  const lang =
    detected && detected.confidence >= 0.6
      ? detected.code
      : (baseLanguage(report.facts.lang) ?? detected?.code ?? null);
  const raw = termsOf(question.slice(0, QUESTION_LENGTH), lang);
  const query = [...new Map(raw.map((t) => [t.key, t])).values()];
  const terms = query.map((t) => t.word);
  if (!terms.length) return { terms, truncated, missing: [], passages: [] };
  const headings = new Set(report.facts.headings.map((h) => h.text));
  const documents: Candidate[] = [];
  const seen = new Set<string>();
  const frequencies = query.map(() => 0);
  const exact = new Map(query.map(({ key }, i) => [key, i]));
  const cache = new Map<string, number>();
  const lookup = (key: string) => {
    const saved = cache.get(key);
    if (saved !== undefined) return saved;
    const index = exact.get(key) ?? query.findIndex((t) => variant(key, t.key, lang));
    cache.set(key, index);
    return index;
  };
  let heading: string | null = null;
  let first = false;
  for (const [block, line] of body.split('\n').entries()) {
    if (headings.has(line)) {
      heading = line.slice(0, 180);
      first = true;
      continue;
    }
    const context =
      first && heading
        ? termsOf(heading, lang)
            .map((t) => lookup(t.key))
            .filter((i) => i >= 0)
        : [];
    first = false;
    for (const text of excerpts(line)) {
      const key = fold(text);
      if (!key || seen.has(key) || /[?？؟]$/u.test(text)) continue;
      seen.add(key);
      const words = termsOf(text, lang);
      if (!words.length) continue;
      const counts = new Map<number, number>();
      let adjacent = 0,
        previous = -1;
      for (const word of words) {
        const i = lookup(word.key);
        if (i >= 0) {
          counts.set(i, (counts.get(i) ?? 0) + (exact.has(word.key) ? 1 : 0.72));
          if (previous >= 0 && i === previous + 1) adjacent++;
        }
        previous = i;
      }
      if (
        words.length >= 2 &&
        (counts.size > 0 || context.length >= Math.ceil(query.length * 0.66))
      ) {
        for (const i of context) if (!counts.has(i)) counts.set(i, 0.45);
      }
      for (const i of counts.keys()) frequencies[i] = (frequencies[i] ?? 0) + 1;
      documents.push({
        block: block + 1,
        text,
        heading,
        terms: words.length,
        frequencies: counts,
        adjacent,
        matches: terms.filter((_, i) => counts.has(i)),
      });
    }
  }
  const n = documents.length;
  const avg = documents.reduce((sum, d) => sum + d.terms, 0) / Math.max(1, n);
  const idf = frequencies.map((f) => Math.log(1 + (n - f + 0.5) / (f + 0.5)));
  const score = (d: Candidate) => {
    const normalization = 1.2 * (0.25 + (0.75 * d.terms) / avg);
    let relevance = 0;
    for (const [i, count] of d.frequencies)
      relevance += ((idf[i] ?? 0) * 2.2 * count) / (count + normalization);
    const coverage = d.matches.length / terms.length;
    const phrase = 1 + 0.18 * Math.min(d.adjacent, 3);
    return relevance * coverage * phrase;
  };
  const ranked = documents
    .filter((d) => d.matches.length >= Math.ceil(terms.length * 0.5))
    .map((d) => ({ d, score: score(d) }))
    .sort((a, b) => b.score - a.score || a.d.block - b.d.block);
  const passages = ranked
    .slice(0, 3)
    .map(({ d: { block, text, heading, matches } }) => ({ block, text, heading, matches }));
  return { terms, truncated, passages, missing: terms.filter((_, i) => frequencies[i] === 0) };
}

import {
  brandMatcher,
  presenceRate,
  visibilityReport,
  type Brand,
  type CheckLevel,
  type Locale,
  type VisibilityRecord,
} from '@searchunveil/core';

/**
 * What the AI visibility form turns into, and what a finished check turns into: the plan sent
 * to the server, and the CSV a person can download. Kept apart from the screen so it can be
 * tested on its own.
 */

/** The country a check searches from, guessed from the interface's language. */
const COUNTRY_BY_LOCALE: Readonly<Record<Locale, string>> = {
  en: 'US',
  tr: 'TR',
  es: 'ES',
  de: 'DE',
  fr: 'FR',
  'zh-CN': 'CN',
  ar: 'SA',
};

export function defaultCountry(locale: Locale): string {
  return COUNTRY_BY_LOCALE[locale];
}

/** The questions, one per line, without blank lines. The server drops repeated ones. */
export function readQuestions(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line !== '');
}

/** Competitors, one per line: the site, then a comma and the name if given. */
export function readCompetitors(text: string): Brand[] {
  return readQuestions(text).map((line) => {
    const comma = line.indexOf(',');
    return comma === -1
      ? { site: line, name: '' }
      : { site: line.slice(0, comma).trim(), name: line.slice(comma + 1).trim() };
  });
}

export interface FormValues {
  readonly site: string;
  readonly brand: string;
  readonly competitors: string;
  readonly questions: string;
  readonly engines: readonly string[];
  readonly repeats: number;
  readonly country: string;
  readonly language: string;
  readonly level: CheckLevel;
}

/** The request body the server's estimate and check take. */
export function checkBody(values: FormValues, agreedQuestions?: number): Record<string, unknown> {
  return {
    plan: {
      brand: { site: values.site.trim(), name: values.brand.trim() },
      competitors: readCompetitors(values.competitors),
      questions: readQuestions(values.questions),
      engines: [...values.engines],
      repeats: values.repeats,
      country: values.country.trim().toUpperCase(),
      language: values.language.trim(),
    },
    level: values.level,
    ...(agreedQuestions === undefined ? {} : { agreedQuestions }),
  };
}

/**
 * A value for a CSV cell: quoted when it needs to be (RFC 4180), and never read as a formula by
 * a spreadsheet, which would run text that starts with `=`, `+`, `-` or `@`.
 */
export function csvCell(value: string | number): string {
  const raw = String(value);
  const text = typeof value === 'string' && /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/**
 * Every call of a check, one row each, for a spreadsheet: the question, the AI and model, the
 * attempt, whether it was answered or why not, how each brand appeared in that very answer
 * (`cited`, `named` or `absent`), the place of the person's site among the sources, and the
 * sources.
 */
export function recordToCsv(record: VisibilityRecord): string {
  const { plan } = record;
  const brands = visibilityReport(record).brands;
  const matchers = [plan.brand, ...plan.competitors].map(brandMatcher);
  const engines = new Map(record.engines.map((engine) => [engine.id, engine]));
  const header = [
    'question',
    'ai',
    'model',
    'attempt',
    'answered',
    'failure',
    ...brands.map((brand) => brand.label),
    'place',
    'sources',
  ];
  const rows = record.answers.map(({ question, engine: id, attempt, answer }) => {
    const engine = engines.get(id);
    const found = answer.ok ? matchers.map((match) => match(answer)) : [];
    return [
      plan.questions[question] ?? '',
      engine?.label ?? id,
      engine?.model ?? '',
      attempt,
      answer.ok ? 'yes' : 'no',
      answer.ok ? '' : answer.failure,
      ...brands.map((_, b) => found[b]?.presence ?? ''),
      found[0]?.position ?? '',
      answer.ok ? answer.sources.join(' ') : '',
    ];
  });
  return [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n') + '\r\n';
}

/** How often the person's own brand appeared in a check's answers, from 0 to 1. */
export function ownPresence(record: VisibilityRecord): number | null {
  const own = visibilityReport(record).totals[0];
  return own === undefined ? null : presenceRate(own);
}

/** A file name for a check's downloads: the site and the day it ran. */
export function fileStem(record: VisibilityRecord): string {
  const site = record.plan.brand.site
    .replace(/^https?:\/\//, '')
    .replace(/[^\p{L}\p{N}.-]+/gu, '-')
    .replace(/^-+|-+$/g, '');
  return `searchunveil-visibility-${site === '' ? 'check' : site}-${record.startedAt.slice(0, 10)}`;
}

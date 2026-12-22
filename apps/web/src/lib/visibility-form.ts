import {
  brandMatcher,
  onSite,
  siteAddress,
  siteKey,
  presenceRate,
  visibilityReport,
  type Brand,
  type CheckLevel,
  type Locale,
  type PlanError,
  type PlanField,
  type VisibilityPlan,
  type VisibilityRecord,
} from '@searchunveil/core';
import type { UiMessageKey } from '../messages/en.ts';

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

export interface CheckBody {
  readonly plan: VisibilityPlan;
  readonly level: CheckLevel;
  readonly agreedQuestions?: number;
}

/** The request body the server's estimate and check take. */
export function checkBody(values: FormValues, agreedQuestions?: number): CheckBody {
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

/** A problem with the check, as a message of the interface. */
export interface Problem {
  readonly key: UiMessageKey;
  readonly params: Readonly<Record<string, string | number>>;
}

/** What makes the check's plan unusable, for the person: the fields to mark, and why. */
export function planProblems(errors: readonly PlanError[]): {
  readonly fields: readonly PlanField[];
  readonly problems: readonly Problem[];
} {
  const problems: Problem[] = [];
  const add = (key: UiMessageKey, params: Problem['params'] = {}) => {
    const same = (p: Problem) =>
      p.key === key && JSON.stringify(p.params) === JSON.stringify(params);
    if (!problems.some(same)) problems.push({ key, params });
  };
  for (const { field, code, index = 0, max = 0 } of errors) {
    switch (field) {
      case 'brand.site':
        add('ui.visibility.problem.site');
        break;
      case 'brand.name':
        add('ui.visibility.problem.brand', { max });
        break;
      case 'questions':
        if (code === 'too-many') add('ui.visibility.problem.questions.too-many', { max });
        else if (code === 'too-long')
          add('ui.visibility.problem.questions.too-long', { index, max });
        else add('ui.visibility.problem.questions.required');
        break;
      case 'competitors':
        add('ui.visibility.problem.competitors.too-many', { max });
        break;
      case 'competitor.site':
      case 'competitor.name':
        add('ui.visibility.problem.competitor', { code, index });
        break;
      case 'engines':
        add('ui.visibility.problem.engines');
        break;
      case 'country':
        add('ui.visibility.problem.country');
        break;
      case 'language':
        add('ui.visibility.problem.language');
        break;
      case 'brand.aliases':
      case 'competitor.aliases':
      case 'repeats':
        add('ui.visibility.invalid');
        break;
    }
  }
  return { fields: [...new Set(errors.map((error) => error.field))], problems };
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
    const sources = answer.ok && record.level === 'full' ? answer.sources : [];
    const found = answer.ok ? matchers.map((match) => match({ text: answer.text, sources })) : [];
    return [
      plan.questions[question] ?? '',
      engine?.label ?? id,
      engine?.model ?? '',
      attempt,
      answer.ok ? 'yes' : 'no',
      answer.ok ? '' : answer.failure,
      ...brands.map((_, b) => found[b]?.presence ?? ''),
      found[0]?.position ?? '',
      sources.join(' '),
    ];
  });
  return [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n') + '\r\n';
}

/** How often the person's own brand appeared in a check's answers, from 0 to 1. */
export function ownPresence(record: VisibilityRecord): number | null {
  const own = visibilityReport(record).totals[0];
  return own === undefined ? null : presenceRate(own);
}

/**
 * The most frequently cited page on this site. Count a given page once per
 * answer, ignoring tracking queries and fragments. On ties, use the first
 * page cited. Return only a display label, never a navigable external link.
 */
export function mostCitedPage(record: VisibilityRecord): string | null {
  const site = siteKey(record.plan.brand.site);
  if (record.level === 'basic' || site === null) return null;
  const counts = new Map<string, number>();
  for (const { answer } of record.answers) {
    if (!answer.ok) continue;
    const pages = new Set<string>();
    for (const source of answer.sources) {
      const address = siteAddress(source);
      if (address === null) continue;
      const url = new URL(address);
      const host = url.hostname.replace(/\.$/, '').replace(/^www\./, '');
      if (!onSite(host, site)) continue;
      const port = url.port ? ':' + url.port : '';
      pages.add(host + port + (url.pathname === '/' ? '' : url.pathname));
    }
    for (const page of pages) counts.set(page, (counts.get(page) ?? 0) + 1);
  }
  let top = null;
  let most = 0;
  for (const [page, count] of counts) {
    if (count > most) {
      top = page;
      most = count;
    }
  }
  return top;
}

/** A file name for a check's downloads: the site and the day it ran. */
export function fileStem(record: VisibilityRecord): string {
  const site = record.plan.brand.site
    .replace(/^https?:\/\//, '')
    .replace(/[^\p{L}\p{N}.-]+/gu, '-')
    .replace(/^-+|-+$/g, '');
  return `searchunveil-visibility-${site === '' ? 'check' : site}-${record.startedAt.slice(0, 10)}`;
}

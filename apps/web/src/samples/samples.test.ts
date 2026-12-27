import {
  analyzeSearchConsole,
  createTranslator,
  LOCALES,
  pairedVisibility,
  parseVisibilityRecord,
  serializeVisibilityRecord,
  visibilityReport,
  importSearchConsole,
  reviewHtml,
  type Locale,
  type SearchConsoleReport,
} from '@searchunveil/core';
import { JSDOM } from 'jsdom';
import { describe, expect, it } from 'vitest';
import { loadCatalogs } from '../lib/i18n.tsx';
import { exampleChecks } from './visibility.ts';
import { addDays } from '../lib/dates.ts';
import { readSearches } from '../searches/model.ts';
import { SAMPLE_PAGE_HTML, SAMPLE_PAGE_URL } from './page.ts';
import { sampleSearchConsoleFiles } from './search-console.ts';

async function sampleReport(today: string): Promise<SearchConsoleReport> {
  const imported = await importSearchConsole(await sampleSearchConsoleFiles('en', today));
  if (!imported.ok) throw new Error(JSON.stringify(imported.diagnostics));
  expect(imported.diagnostics).toEqual([]);
  return analyzeSearchConsole(imported.value);
}

describe('sample Search Console export', () => {
  it('tells the README story through the real import', async () => {
    const report = await sampleReport('2026-11-23');
    expect(report.headline?.title.key).toBe('gsc.headline.flat-up');
    expect(report.comparison?.current.end).toBe('2026-11-20');
    expect(report.findings.map((f) => f.rule)).toEqual(
      expect.arrayContaining([
        'gsc.change.impressions',
        'gsc.change.ctr',
        'gsc.opportunity.low-ctr.query',
        'gsc.opportunity.near-top.query',
        'gsc.opportunity.zero-click-pages',
      ]),
    );
    expect(report.notes.map((n) => n.rule)).toEqual(
      expect.arrayContaining(['gsc.note.anonymized-queries', 'gsc.note.filters']),
    );
  });

  it('keeps the same story whatever the date', async () => {
    for (const today of ['2026-01-01', '2027-06-15', '2028-02-29']) {
      expect((await sampleReport(today)).headline?.title.key).toBe('gsc.headline.flat-up');
    }
  });

  it('keeps both periods in step with today, across months, years and leap days', async () => {
    for (const today of ['2026-11-30', '2026-12-01', '2027-01-02', '2028-03-01']) {
      const comparison = (await sampleReport(today)).comparison;
      // Like Search Console's own data, the sample ends a few days back: three days.
      expect(comparison?.current.end, today).toBe(addDays(today, -3));
      expect(comparison?.current.start, today).toBe(addDays(today, -30));
      expect(comparison?.previous.end, today).toBe(addDays(today, -31));
      expect(comparison?.previous.start, today).toBe(addDays(today, -58));
    }
  });
});

describe('sample searches', () => {
  const open = async (locale: Locale) => {
    const files = await sampleSearchConsoleFiles(locale, '2026-11-23');
    const imported = await importSearchConsole(files);
    const searches = imported.ok ? readSearches(imported.value) : null;
    if (searches === null) throw new Error('No searches');
    return searches.list;
  };

  it.each(LOCALES)('tell the same story in the words of %s', async (locale) => {
    const list = await open(locale);
    // Searches seen equally often are sorted by name, so their order differs, but nothing else.
    const numbers = (searches: typeof list) =>
      searches
        .map(({ clicks, impressions, position, usual, gap }) =>
          [clicks, impressions, position, usual?.standing, gap].join(' '),
        )
        .sort();
    expect(numbers(list)).toEqual(numbers(await open('en')));

    const names = list.map((search) => search.key);
    expect(names).toHaveLength(138);
    expect(new Set(names).size).toBe(138);
    // The name of a shop is the same everywhere, and nobody types capitals or spaces around it.
    expect(names.filter((name) => name.startsWith('example outdoor'))).toHaveLength(4);
    expect(names).toEqual(names.map((name) => name.trim().toLocaleLowerCase(locale)));
    expect(list.filter((search) => search.question).length).toBeGreaterThan(10);
  });

  it('says one thing in one place of every list', async () => {
    const least = async (locale: Locale) =>
      (await open(locale)).find((search) => search.usual?.standing === 'less')?.key;
    expect(await least('en')).toBe('best hiking socks');
    expect(await least('tr')).toBe('en iyi yürüyüş çorabı');
    expect(await least('ar')).toBe('أفضل جوارب هايكنج');
    expect(await least('zh-CN')).toBe('徒步袜推荐');
  });
});

describe('sample page', () => {
  it('shows a realistic mix of issues', () => {
    const result = reviewHtml(SAMPLE_PAGE_HTML, (html) => new JSDOM(html).window.document, {
      url: SAMPLE_PAGE_URL,
    });
    if (!result.ok) throw new Error('sample page');
    expect(result.value.counts).toEqual({ attention: 3, review: 4, good: 5, info: 3 });
  });
});

describe('sample visibility comparison', () => {
  it.each(LOCALES)('uses the real report reader and matcher for %s', async (locale) => {
    const { core, ui } = await loadCatalogs(locale);
    const t = createTranslator(locale, { ...core, ...ui });
    const [latest, earlier] = exampleChecks(t, '2028-03-01').map((record) => {
      const loaded = parseVisibilityRecord(serializeVisibilityRecord(record));
      if (!loaded.ok) throw new Error(JSON.stringify(loaded.diagnostics));
      return loaded.value;
    });
    if (!latest || !earlier) throw new Error('Missing fixture');
    expect(latest.startedAt).toContain('2028-02-29');
    expect(pairedVisibility(latest, earlier)).toMatchObject({
      kind: 'matched',
      pairs: 8,
      earlier: { answers: 8, presence: 0.25, citations: 0.125 },
      later: { answers: 8, presence: 0.5, citations: 0.375 },
    });
    expect(visibilityReport(latest).gaps[0]).toMatchObject({
      answers: 4,
      misses: 3,
      site: 'shop.example',
      occurrences: 2,
    });
  });
});

import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { datesFile, addDays, queriesFile, csvFile } from '../test-support/gsc-fixtures.ts';
import { importSearchConsole } from '../gsc/import.ts';
import { analyzeSearchConsole, SEARCH_CONSOLE_THRESHOLDS } from '../gsc/analyze.ts';
import { comparePeriods } from './compare.ts';
import { clicksAtRate, clickDrivers } from './drivers.ts';

function points(first = 20, second = 18) {
  return Array.from({ length: 14 }, (_, i) => ({
    date: addDays('2026-01-01', i),
    clicks: i < 7 ? first : second,
    impressions: i < 7 ? 200 : 300,
    position: 3,
    missing: false,
    incomplete: false,
  }));
}
const compare = (rows: ReturnType<typeof points>) =>
  comparePeriods(rows, SEARCH_CONSOLE_THRESHOLDS);
async function analyze(...files: ReturnType<typeof csvFile>[]) {
  const result = await importSearchConsole(files);
  if (!result.ok) throw new Error('Invalid test file');
  return analyzeSearchConsole(result.value);
}

describe('Click reconciliation', () => {
  it('isolates the two effects with the previous CTR and pairs like weekdays', async () => {
    const { drivers } = await analyze(datesFile(points()));
    expect(drivers).toMatchObject({
      atPreviousRate: 210,
      fromImpressions: 70,
      fromRate: -84,
      net: -14,
      sensitive: null,
    });
    expect(drivers?.days[0]).toEqual({
      previous: '2026-01-07',
      current: '2026-01-14',
      before: 20,
      after: 18,
      difference: -2,
    });
  });
  it('preserves the observed difference with arbitrary counts and an unrounded CTR', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 5, max: 200 }),
        fc.integer({ min: 0, max: 300 }),
        (before, after) => {
          const series = points(before, after);
          const result = clickDrivers(series, compare(series));
          expect(result).not.toBeNull();
          if (result) expect(result.fromImpressions + result.fromRate).toBe((after - before) * 7);
        },
      ),
    );
    expect(clicksAtRate(3, 1, 2)).toBe(2);
    expect(clicksAtRate(Number.MAX_SAFE_INTEGER, 2, 3)).toBe(6004799503160661);
    expect(() => clicksAtRate(40, 0, 0)).toThrow();
    expect(() => clicksAtRate(40, 3, 2)).toThrow();
  });
  it('distinguishes a single exceptional day from sustained change', () => {
    const series = points(10, 10);
    if (!series[10]) throw new Error('Missing fixture');
    series[10].clicks = 60;
    expect(clickDrivers(series, compare(series))).toMatchObject({
      net: 50,
      sensitive: { current: '2026-01-11', difference: 50 },
      days: [{ current: '2026-01-11' }],
    });
  });
  it('checks all days when the largest movement points against the overall trend', () => {
    const series = points(20, 20);
    const changes = [-18, 14, 12, 0, 0, 0, 0];
    changes.forEach((change, i) => {
      const point = series[7 + i];
      if (point) point.clicks += change;
    });
    expect(clickDrivers(series, compare(series))).toMatchObject({
      net: 8,
      sensitive: { previous: '2026-01-02', current: '2026-01-09', difference: 14 },
    });
  });
  it('keeps a chart but refuses a trend when a compared day is absent or invalid', async () => {
    const series = points();
    const gap = await analyze(datesFile(series.filter((_, i) => i !== 3)));
    expect(gap.series).toHaveLength(14);
    expect(gap.comparison).toBeNull();
    expect(gap.notes[0]?.rule).toBe('gsc.note.unreliable');
    expect(gap.drivers).toBeNull();
    if (!series[2]) throw new Error('Missing fixture');
    series[2].clicks = 201;
    expect(clickDrivers(series, compare(series))).toBeNull();
  });
  it('declines weak evidence and undefined rates but accepts an observed zero rate', () => {
    for (const days of [
      points(1, 1),
      points().slice(1),
      points(1, 25).map((p, i) => (i < 7 ? { ...p, impressions: 2 } : p)),
      points(0, 25).map((p, i) => (i < 7 ? { ...p, impressions: 0 } : p)),
    ])
      expect(clickDrivers(days, compare(days))).toBeNull();
    const zero = points(0, 25);
    expect(clickDrivers(zero, compare(zero))).toMatchObject({
      atPreviousRate: 0,
      fromImpressions: 0,
      fromRate: 175,
    });
  });
});

describe('independent page and query priorities', () => {
  it('finds the supported outlier and a page with no clicks without joining their rows', async () => {
    const { priorities } = await analyze(
      queriesFile([
        ['underperformer', 2, 1200, 2],
        ...Array.from({ length: 5 }, (_, i) => [`peer ${i}`, 40, 400, 2] as const),
      ]),
      csvFile(
        'Pages.csv',
        ['Top pages', 'Clicks', 'Impressions', 'Position'],
        [['https://example.com/shop', 0, 220, 12]],
      ),
    );
    expect(priorities).toMatchObject([
      {
        kind: 'query',
        reason: 'benchmark',
        row: { key: 'underperformer' },
        peers: 5,
        peerRate: 0.1,
      },
      { kind: 'page', reason: 'zero' },
    ]);
  });
  it('does not promote weak gaps and skips tiny samples', async () => {
    const { priorities } = await analyze(
      queriesFile([
        ['tiny', 0, 12, 4],
        ['slight', 1, 100, 3],
        ...Array.from({ length: 5 }, (_, i) => [`peer ${i}`, 6, 200, 2] as const),
      ]),
    );
    expect(priorities).toEqual([]);
  });
  it('picks a plausible near-top result when no stronger comparison exists', async () => {
    const { priorities } = await analyze(
      queriesFile([
        ['first', 10, 100, 14],
        ['second', 14, 310, 11],
        ['third', 2, 200, 13],
      ]),
    );
    expect(priorities[0]).toMatchObject({ reason: 'near', row: { key: 'second' } });
  });
});

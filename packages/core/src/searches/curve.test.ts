import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { CURVE_RULES, fitClickCurve, isMeasured, RANGE_80, type LearnedCurve } from './curve.ts';
import type { CurveRow } from './types.ts';

/** Repeatable random numbers from 0 to 1 (mulberry32). */
function randomFrom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let bits = Math.imul(state ^ (state >>> 15), state | 1);
    bits ^= bits + Math.imul(bits ^ (bits >>> 7), bits | 61);
    return ((bits ^ (bits >>> 14)) >>> 0) / 2 ** 32;
  };
}

/** An invented site whose results are clicked at the rate `top / position ^ slope`. */
interface Site {
  readonly top: number;
  readonly slope: number;
  readonly searches: number;
  /** Impressions of the largest search. The others have a half, a third, a quarter… of them. */
  readonly impressions: number;
  /** How far searches stray from the curve: 0.5 is often a third less or two thirds more. */
  readonly variety: number;
}

/** What Search Console would export for the site: positions 1 to 40, clicks that vary by chance. */
function exportOf(site: Site, seed: number): CurveRow[] {
  const random = randomFrom(seed);
  const normal = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
  const poisson = (mean: number) => {
    if (mean > 50) return Math.max(0, Math.round(mean + Math.sqrt(mean) * normal()));
    let count = 0;
    for (let left = random(); left > Math.exp(-mean); left *= random()) count++;
    return count;
  };
  return Array.from({ length: site.searches }, (_, i) => {
    const impressions = Math.ceil((site.impressions * Math.exp(0.4 * normal())) / (i + 1));
    const position = 40 ** random();
    const own = Math.exp(site.variety * normal() - site.variety ** 2 / 2);
    const rate = Math.min(0.9, (site.top / position ** site.slope) * own);
    return { clicks: Math.min(impressions, poisson(impressions * rate)), impressions, position };
  });
}

/** Rows that lie on a curve exactly, or as closely as whole clicks allow. */
function rowsOn(slope: number, positions: readonly number[], impressions = 1000): CurveRow[] {
  return positions.map((position) => ({
    clicks: Math.round((impressions * 0.4) / position ** slope),
    impressions,
    position,
  }));
}

const SPREAD_OUT = [1, 1.5, 2, 3, 4, 5, 7, 9, 12, 18];

function learn(rows: readonly CurveRow[]): LearnedCurve {
  const curve = fitClickCurve(rows);
  if (typeof curve === 'string') throw new Error('Nothing could be learned from these rows');
  return curve;
}

interface Solution {
  readonly top: number;
  readonly slope: number;
  /** One divided by the variance of the slope. */
  readonly certainty: number;
}

/**
 * The same regression solved the textbook way: Newton steps for the height and the slope at once,
 * with every click counted `trust` times and a prior that weighs `prior`.
 */
function textbookFit(rows: readonly CurveRow[], trust: number, prior: number): Solution {
  let height = Math.log(0.1);
  let slope = 1;
  let certainty = 0;
  for (let step = 0; step < 200; step++) {
    let [pullUp, pullSteeper] = [0, prior * (1.05 - slope)];
    let [upUp, upSteeper, steeperSteeper] = [0, 0, prior];
    for (const { clicks, impressions, position } of rows) {
      const depth = Math.log(position ?? 1);
      const expected = impressions * Math.exp(height - slope * depth);
      pullUp += trust * (clicks - expected);
      pullSteeper -= trust * (clicks - expected) * depth;
      upUp += trust * expected;
      upSteeper -= trust * expected * depth;
      steeperSteeper += trust * expected * depth ** 2;
    }
    const determinant = upUp * steeperSteeper - upSteeper ** 2;
    certainty = determinant / upUp;
    // Half a unit at most: from a poor start, a full step can overshoot.
    const limited = (change: number) => Math.min(0.5, Math.max(-0.5, change));
    height += limited((steeperSteeper * pullUp - upSteeper * pullSteeper) / determinant);
    slope += limited((upUp * pullSteeper - upSteeper * pullUp) / determinant);
  }
  return { top: Math.exp(height), slope, certainty };
}

const PRIOR = 1 / 0.5 ** 2;

describe('the best curve', () => {
  it('is the one a textbook solution finds', () => {
    for (const slope of [0.4, 0.8, 1.05, 1.5, 2.2]) {
      const rows = rowsOn(slope, SPREAD_OUT, 20_000);
      const expected = textbookFit(rows, 1, PRIOR);
      const curve = learn(rows);
      expect(curve.slope).toBeCloseTo(expected.slope, 8);
      expect(curve.slopeError).toBeCloseTo(1 / Math.sqrt(expected.certainty), 8);
      expect(curve.rateRange(1).value).toBeCloseTo(expected.top, 8);
      expect(curve.rateRange(6).value).toBeCloseTo(expected.top / 6 ** expected.slope, 8);
    }
  });

  it('is trusted as far as leaving out single searches moves it', () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      // Searches of about the same size, so that none of them has to be scaled down.
      const rows = exportOf(
        { top: 0.3, slope: 1.2, searches: 60, impressions: 60_000, variety: 0.6 },
        seed,
      ).map((row) => {
        const impressions = 2000 + (row.impressions % 1000);
        return { ...row, clicks: (row.clicks / row.impressions) * impressions, impressions };
      });
      const all = textbookFit(rows, 1, 0);
      let variance = 0;
      for (const left of rows) {
        const others = rows.filter((row) => row !== left);
        variance += (textbookFit(others, 1, 0).slope - all.slope) ** 2;
      }
      const trust = 1 / (all.certainty * variance);
      expect(trust).toBeLessThan(0.5);
      const expected = textbookFit(rows, trust, PRIOR);
      const curve = learn(rows);
      expect(curve.slope).toBeCloseTo(expected.slope, 2);
      expect(curve.slopeError * Math.sqrt(expected.certainty)).toBeCloseTo(1, 1);
    }
  });
});

describe('what the export tells', () => {
  it('finds the slope the clicks were made with', () => {
    for (const slope of [0.5, 1, 1.5, 2]) {
      const site = { top: 0.3, slope, searches: 500, impressions: 50_000, variety: 0.3 };
      const curve = learn(exportOf(site, 7));
      expect(Math.abs(curve.slope - slope)).toBeLessThan(2.5 * curve.slopeError);
      expect(curve.slopeError).toBeLessThan(0.15);
      expect(curve.rateRange(1).value).toBeGreaterThan(0.2);
      expect(curve.rateRange(1).value).toBeLessThan(0.45);
    }
  });

  it.each([
    ['chance alone', 0],
    ['searches that differ', 0.5],
    ['searches that differ a lot', 0.9],
  ])('gives a range that holds the truth in about 8 of 10 exports: %s', (_, variety) => {
    let [exports, slopes, rates] = [0, 0, 0];
    for (let seed = 1; seed <= 300; seed++) {
      const slope = 0.7 + 0.8 * randomFrom(seed)();
      const site = { top: 0.25, slope, searches: 200, impressions: 8000, variety };
      const curve = learn(exportOf(site, seed));
      const rate = curve.rateRange(5);
      const truth = 0.25 / 5 ** slope;
      exports++;
      if (Math.abs(curve.slope - slope) <= RANGE_80 * curve.slopeError) slopes++;
      if (rate.low <= truth && truth <= rate.high) rates++;
    }
    for (const held of [slopes, rates]) {
      expect(held / exports).toBeGreaterThan(0.7);
      expect(held / exports).toBeLessThan(0.9);
    }
  });

  it('is not fooled by one lucky search', () => {
    // Nine searches at the same place and a single one at the top: only that one tells a slope.
    const rows = [
      { clicks: 900, impressions: 1000, position: 1 },
      ...Array.from({ length: 9 }, () => ({ clicks: 30, impressions: 1000, position: 5 })),
    ];
    const curve = learn(rows);
    expect(curve.slope).toBeCloseTo(CURVE_RULES.prior.slope, 6);
    expect(curve.slopeError).toBeCloseTo(CURVE_RULES.prior.error, 6);
  });

  it('stays near what is usual elsewhere when the export says little', () => {
    const rows = [1, 2, 3, 4, 5, 6, 7, 8].map((position) => ({
      clicks: position < 5 ? 5 : 0,
      impressions: 60,
      position,
    }));
    const curve = learn(rows);
    expect(curve.slope).toBeGreaterThan(0.6);
    expect(curve.slope).toBeLessThan(1.6);
    expect(curve.slopeError).toBeGreaterThan(0.2);
    expect(curve.slopeError).toBeLessThanOrEqual(0.5);
  });

  it('keeps the slope within sensible limits', () => {
    const rising = SPREAD_OUT.map((position) => ({
      clicks: 1000 * position,
      impressions: 100_000,
      position,
    }));
    const steep = rowsOn(6, SPREAD_OUT, 1e9);
    // No curve within the limits fits an export where lower places are clicked more often, or one
    // that falls far too fast. Such searches are hardly trusted: the slope leans their way, but
    // stays between its limit and what is usual.
    expect(learn(rising).slope).toBeGreaterThanOrEqual(CURVE_RULES.minSlope);
    expect(learn(rising).slope).toBeLessThan(CURVE_RULES.prior.slope / 2);
    expect(learn(steep).slope).toBeGreaterThan(CURVE_RULES.prior.slope);
    expect(learn(steep).slope).toBeLessThanOrEqual(CURVE_RULES.maxSlope);
  });
});

describe('what does not matter', () => {
  const site = { top: 0.3, slope: 1.1, searches: 120, impressions: 20_000, variety: 0.6 };
  const rows = exportOf(site, 11);
  const curve = learn(rows);

  it('is how long the export is', () => {
    for (const times of [2, 10, 1000]) {
      const longer = learn(
        rows.map((row) => ({
          ...row,
          clicks: row.clicks * times,
          impressions: row.impressions * times,
        })),
      );
      expect(longer.slope).toBeCloseTo(curve.slope, 8);
      expect(longer.slopeError).toBeCloseTo(curve.slopeError, 8);
      expect(longer.rateRange(4).value).toBeCloseTo(curve.rateRange(4).value, 8);
      expect(longer.rateRange(4).low).toBeCloseTo(curve.rateRange(4).low, 8);
    }
  });

  it('is how often results are seen, apart from the click rate itself', () => {
    for (const times of [2, 10, 1000]) {
      const seen = learn(rows.map((row) => ({ ...row, impressions: row.impressions * times })));
      expect(seen.slope).toBeCloseTo(curve.slope, 8);
      expect(seen.slopeError).toBeCloseTo(curve.slopeError, 8);
      expect(seen.rateRange(4).value * times).toBeCloseTo(curve.rateRange(4).value, 8);
    }
  });

  it('is the order of the rows', () => {
    const reversed = learn([...rows].reverse());
    expect(reversed.slope).toBeCloseTo(curve.slope, 8);
    expect(reversed.slopeError).toBeCloseTo(curve.slopeError, 8);
    expect(reversed.rateRange(4).value).toBeCloseTo(curve.rateRange(4).value, 8);
  });

  it('is anything that cannot be a search result', () => {
    const broken: CurveRow[] = [
      { clicks: 50, impressions: 100, position: null },
      { clicks: 50, impressions: 100, position: Number.NaN },
      { clicks: 50, impressions: 100, position: Number.POSITIVE_INFINITY },
      { clicks: 50, impressions: 100, position: -3 },
      { clicks: 0, impressions: 0, position: 4 },
      { clicks: 0, impressions: -10, position: 4 },
      { clicks: -5, impressions: 100, position: 4 },
      { clicks: 500, impressions: 100, position: 4 },
      { clicks: Number.NaN, impressions: 100, position: 4 },
      { clicks: 50, impressions: Number.NaN, position: 4 },
      { clicks: 50, impressions: Number.POSITIVE_INFINITY, position: 4 },
    ];
    expect(broken.filter(isMeasured)).toEqual([]);
    const mixed = learn([...broken, ...rows, ...broken]);
    expect(mixed.slope).toBe(curve.slope);
    expect(mixed.slopeError).toBe(curve.slopeError);
  });

  it('is whether a position is a little below 1, as rounding can make it', () => {
    const at = (position: number) =>
      learn(rows.map((row, i) => (i % 5 === 0 ? { ...row, position } : row)));
    expect(at(0.4).slope).toBe(at(1).slope);
    expect(curve.rateRange(0.4).value).toBe(curve.rateRange(1).value);
  });
});

describe('a search with most of the impressions', () => {
  const others = exportOf(
    { top: 0.3, slope: 1.1, searches: 80, impressions: 3000, variety: 0.4 },
    3,
  ).map((row) => ({ ...row, impressions: Math.min(row.impressions, 400) }));
  const usual = others.map((row) => ({ ...row, clicks: Math.min(row.clicks, row.impressions) }));
  const total = usual.reduce((sum, row) => sum + row.impressions, 0);
  const brand = (impressions: number) => ({
    clicks: 0.55 * impressions,
    impressions,
    position: 1.05,
  });

  it.each([1, 2, 3])('never counts for more than 15%% (%i such searches)', (count) => {
    // The size at which each of them holds exactly 15% of all impressions.
    const most = (0.15 * total) / (1 - 0.15 * count);
    const allowed = learn([...usual, ...Array.from({ length: count }, () => brand(most))]);
    for (const impressions of [2 * most, 50 * most, 1e6 * most]) {
      const curve = learn([...usual, ...Array.from({ length: count }, () => brand(impressions))]);
      expect(curve.slope).toBeCloseTo(allowed.slope, 8);
      expect(curve.slopeError).toBeCloseTo(allowed.slopeError, 8);
      expect(curve.rateRange(5).value).toBeCloseTo(allowed.rateRange(5).value, 8);
    }
    const smaller = learn([...usual, ...Array.from({ length: count }, () => brand(most / 2))]);
    expect(smaller.slope).not.toBeCloseTo(allowed.slope, 4);
  });
});

describe('when nothing can be learned', () => {
  it('needs 8 searches', () => {
    expect(fitClickCurve([])).toBe('few');
    expect(fitClickCurve(rowsOn(1, SPREAD_OUT.slice(0, 7)))).toBe('few');
    expect(fitClickCurve(rowsOn(1, SPREAD_OUT.slice(0, 8)))).toBeTypeOf('object');
  });

  it('needs 20 clicks', () => {
    const withClicks = (clicks: number) =>
      SPREAD_OUT.map((position, i) => ({
        clicks: i === 0 ? clicks : 0,
        impressions: 50,
        position,
      }));
    expect(fitClickCurve(withClicks(19))).toBe('few');
    expect(fitClickCurve(withClicks(20))).toBeTypeOf('object');
  });

  it('needs clicks on more than one search', () => {
    // All clicks are on one search. It can only be compared if it is seen about as often as others.
    const others = SPREAD_OUT.slice(1).map((position) => ({
      clicks: 0,
      impressions: 10,
      position,
    }));
    const one = (clicks: number, impressions: number) =>
      fitClickCurve([{ clicks, impressions, position: 1 }, ...others]);
    expect(one(20, 40)).toBeTypeOf('object');
    expect(one(20, 4000)).toBe('few');
    // Found by the random exports below: the range of such a curve began at 0.
    expect(one(20, 231_191_269)).toBe('few');
  });

  it('needs searches at different places', () => {
    const around5 = (spread: number) =>
      Array.from({ length: 10 }, (_, i) => ({
        clicks: 30,
        impressions: 1000,
        position: 5 * Math.exp(i % 2 === 0 ? spread : -spread),
      }));
    expect(fitClickCurve(around5(0))).toBe('alike');
    expect(fitClickCurve(around5(0.19))).toBe('alike');
    expect(fitClickCurve(around5(0.21))).toBeTypeOf('object');
    // A place where hardly anyone sees the site does not count as a different one.
    const rare = { clicks: 1, impressions: 2, position: 40 };
    expect(fitClickCurve([...around5(0), rare])).toBe('alike');
  });
});

describe('every curve', () => {
  const rows = fc.array(
    fc
      .record({
        impressions: fc.oneof(fc.integer({ min: 1, max: 5000 }), fc.integer({ min: 1, max: 1e9 })),
        share: fc.oneof(fc.constant(0), fc.double({ min: 0, max: 1, noNaN: true })),
        position: fc.oneof(
          fc.double({ min: 0, max: 60, noNaN: true }),
          fc.integer({ min: 1, max: 10 }),
          fc.double({ min: 0, max: 1e9, noNaN: true }),
        ),
      })
      .map(({ impressions, share, position }): CurveRow => ({
        clicks: Math.floor(impressions * share),
        impressions,
        position,
      })),
    { minLength: 8, maxLength: 40 },
  );
  const place = fc.oneof(
    fc.integer({ min: 1, max: 20 }),
    fc.double({ min: 1, max: 1000, noNaN: true }),
  );

  it('keeps its promises', () => {
    let learned = 0;
    fc.assert(
      fc.property(rows, place, place, (export_, one, other) => {
        const curve = fitClickCurve(export_);
        if (typeof curve === 'string') return;
        learned++;
        expect(curve.slope).toBeGreaterThanOrEqual(CURVE_RULES.minSlope);
        expect(curve.slope).toBeLessThanOrEqual(CURVE_RULES.maxSlope);
        expect(curve.slopeError).toBeGreaterThan(0);
        expect(curve.slopeError).toBeLessThanOrEqual(CURVE_RULES.prior.error);

        const [better, worse] = one < other ? [one, other] : [other, one];
        const rate = { better: curve.rateRange(better), worse: curve.rateRange(worse) };
        expect(rate.worse.value).toBeLessThanOrEqual(rate.better.value);
        expect(rate.better.value).toBeLessThanOrEqual(CURVE_RULES.maxRate);
        for (const { value, low, high } of [rate.better, rate.worse]) {
          expect(low).toBeGreaterThan(0);
          expect(low).toBeLessThanOrEqual(value);
          expect(value).toBeLessThanOrEqual(high);
          expect(high).toBeLessThan(Infinity);
        }
      }),
      // Only about one in four of these exports has enough clicks at different places to learn from.
      { numRuns: 500 },
    );
    expect(learned).toBeGreaterThan(50);
  });
});

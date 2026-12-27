import { asPlace, isMeasured, type ClickCurve } from './curve.ts';
import type { CurveRow } from './types.ts';

/**
 * Compares the clicks a search got with what is usual at its position on the same site.
 *
 * Everything here is counted from the exported period. A difference is only named when chance is a
 * poor explanation for it; anything less is reported as no clear difference.
 */

/** Every threshold of the comparison, in one place. */
export const USUAL_RULES = Object.freeze({
  /** Searches differ by nature, so a small distance from the usual rate says nothing. */
  less: 0.8,
  more: 1.25,
  /** Fewer clicks than this, too many or too few, are no pattern. */
  minClicks: 5,
  /** Searches are near each other while one position is at most this many times the other. */
  near: 1.5,
  /** Other searches that must be near, or the curve speaks of a place the export hardly shows. */
  minNear: 5,
});

/** `usual` also stands for "too few impressions to tell". */
export type Standing = 'less' | 'usual' | 'more';

export interface UsualComparison {
  /** Click rate that is usual at this position on this site, from 0 to 1. */
  readonly rate: number;
  /** Clicks above (positive) or below (negative) what that rate gives for its impressions. */
  readonly difference: number;
  readonly standing: Standing;
}

/**
 * Why a search can't be compared: its position or counts can't be true, or too few of the others
 * are near it.
 */
export type NoComparison = 'wrong' | 'alone';

/**
 * Gets ready to compare rows with the searches a curve was learned from. A row may be one of them:
 * it is then compared with the others.
 */
export function compareWithUsual(
  curve: ClickCurve,
  learnedFrom: readonly CurveRow[],
): (row: CurveRow) => UsualComparison | NoComparison {
  const nearTo = neighbours(learnedFrom);
  return (row) => {
    if (!isMeasured(row)) return 'wrong';
    const { clicks, impressions, position } = row;
    const usual = curve.rateRange(position);
    const near = nearTo(row, position);
    const nearClicks = usual.value * near.impressions;
    if (near.count < USUAL_RULES.minNear || nearClicks < USUAL_RULES.minClicks) return 'alone';
    const difference = clicks - impressions * usual.value;
    const likely = likelyRate(clicks, impressions);
    let standing: Standing = 'usual';
    if (Math.abs(difference) >= USUAL_RULES.minClicks) {
      // Two doubts have to be cleared: the search's own luck, and how well the curve is known.
      if (likely.high < Math.min(USUAL_RULES.less * usual.value, usual.low)) standing = 'less';
      if (likely.low > Math.max(USUAL_RULES.more * usual.value, usual.high)) standing = 'more';
    }
    return { rate: usual.value, difference, standing };
  };
}

/** How many searches are near a position besides the row itself, and how often they were seen. */
function neighbours(
  rows: readonly CurveRow[],
): (row: CurveRow, position: number) => { readonly count: number; readonly impressions: number } {
  const measured = rows.filter(isMeasured);
  const known = new Set<CurveRow>(measured);
  const sorted = measured
    .map(({ position, impressions }) => ({ place: asPlace(position), impressions }))
    .sort((a, b) => a.place - b.place);
  const places = sorted.map(({ place }) => place);
  // Impressions of all searches before each one, so that any stretch of them is one subtraction.
  let total = 0;
  const before = [0, ...sorted.map(({ impressions }) => (total += impressions))];
  return (row, position) => {
    const place = asPlace(position);
    const from = firstIndex(places, (other) => other * USUAL_RULES.near >= place);
    const to = firstIndex(places, (other) => other > place * USUAL_RULES.near);
    const itself = known.has(row);
    return {
      count: to - from - (itself ? 1 : 0),
      impressions: (before[to] ?? 0) - (before[from] ?? 0) - (itself ? row.impressions : 0),
    };
  };
}

/** The first index whose value passes a test that all later values pass too; else the length. */
function firstIndex(sorted: readonly number[], passes: (value: number) => boolean): number {
  let from = 0;
  let to = sorted.length;
  while (from < to) {
    const middle = (from + to) >> 1;
    if (passes(sorted[middle] ?? 0)) to = middle;
    else from = middle + 1;
  }
  return from;
}

/** The 95% Wilson range: how low and how high the click rate behind these counts could well be. */
function likelyRate(clicks: number, impressions: number): { low: number; high: number } {
  const z = 1.96;
  const rate = clicks / impressions;
  const doubt = (z * z) / impressions;
  const spread = z * Math.sqrt((rate * (1 - rate) + doubt / 4) / impressions);
  return {
    low: (rate + doubt / 2 - spread) / (1 + doubt),
    high: (rate + doubt / 2 + spread) / (1 + doubt),
  };
}

import { sum } from '../analysis/stats.ts';
import type { CurveRow, Estimate } from './types.ts';

/**
 * How often a site's results are clicked at each place in the search results, learned from the
 * site's own export: `rate = top / position ^ slope`.
 *
 * It says what is usual at a position on this site, so that every search can be compared with the
 * others there. Most of the work goes into two questions: which searches decide the slope, and how
 * sure can we be of it?
 */

/** Every limit the click curve uses, in one place. */
export const CURVE_RULES = Object.freeze({
  /** Searches with a position and impressions needed to learn a curve. */
  minSearches: 8,
  minClicks: 20,
  /** Clicks that have to be left once no single search decides alone. */
  minBalancedClicks: 1,
  /** Least spread of the positions: the standard deviation of their natural logarithms. */
  minSpread: 0.2,
  /** Largest share of the impressions one search may hold, so that no brand name decides alone. */
  maxShare: 0.15,
  /** What most sites show, before looking at this one: twice the position, about half the clicks. */
  prior: { slope: 1.05, error: 0.5 },
  minSlope: 0.15,
  maxSlope: 3,
  /** Even a first result is not clicked every time. */
  maxRate: 0.95,
  /** Places further down count as this one: nobody looks there. */
  maxPosition: 1000,
});

const R = CURVE_RULES;

/** Standard errors on each side of a value that together hold 80% of a normal distribution. */
export const RANGE_80 = 1.2816;

export interface ClickCurve {
  /**
   * Typical click rate at a position on this site, from 0 to 1, with an 80% range: how well this
   * export tells it. Never rises with the position.
   */
  readonly rateRange: (position: number) => Estimate;
}

/** A curve with the numbers that show how it was learned. */
export interface LearnedCurve extends ClickCurve {
  readonly slope: number;
  /** Standard error of the slope. */
  readonly slopeError: number;
}

/** Why an export tells no curve: too few searches or clicks, or all of them at one place. */
export type NoCurve = 'few' | 'alike';

export interface MeasuredRow extends CurveRow {
  readonly position: number;
}

/** Whether a row can be reasoned about: its position is known and its counts can be true. */
export function isMeasured(row: CurveRow): row is MeasuredRow {
  const { clicks, impressions, position } = row;
  return (
    position !== null &&
    Number.isFinite(position) &&
    position >= 0 &&
    Number.isFinite(impressions) &&
    impressions > 0 &&
    clicks >= 0 &&
    clicks <= impressions
  );
}

/**
 * Learns the curve by quasi-Poisson regression, `clicks ~ impressions * top / position ^ slope`,
 * with a weak prior on the slope that keeps sparse exports sane.
 *
 * Answers with the reason when there are too few searches or clicks, or when all searches sit at
 * about the same place: any slope drawn from that would be a guess.
 */
export function fitClickCurve(rows: readonly CurveRow[]): LearnedCurve | NoCurve {
  const measured = rows.filter(isMeasured);
  if (measured.length < R.minSearches) return 'few';
  if (sum(measured.map((row) => row.clicks)) < R.minClicks) return 'few';
  const sample = balancedSample(measured);
  // When one search holds nearly all impressions and clicks, hardly a click is left of it here.
  if (sample.clicks < R.minBalancedClicks) return 'few';
  if (Math.sqrt(expectedClicks(sample, 0).variance) < R.minSpread) return 'alike';

  // First the searches alone. If chance were the only noise, the slope would vary by
  // `1 / certainty`. It really varies by `slopeVariance`: searches also differ in ads, intent and
  // titles. Clicks are trusted that much less, which is a dispersion of `1 / trust`, never below 1.
  const alone = fit(sample, 1, 0);
  const trust = Math.min(1, 1 / (alone.certainty * alone.slopeVariance));
  const { slope, top, centre, certainty, heightVariance, covariance } = fit(
    sample,
    trust,
    1 / R.prior.error ** 2,
  );
  const slopeError = 1 / Math.sqrt(certainty);
  const chance = 1 / sample.clicks;

  const curveAt = (position: number) => top * asPlace(position) ** -slope;
  const capped = (rate: number) => Math.min(R.maxRate, rate);
  return {
    rateRange: (position) => {
      const distance = Math.log(asPlace(position)) - centre;
      const variance =
        Math.max(chance, heightVariance) - 2 * distance * covariance + distance ** 2 / certainty;
      const factor = Math.exp(RANGE_80 * Math.sqrt(Math.max(chance, variance)));
      const rate = curveAt(position);
      return { value: capped(rate), low: capped(rate / factor), high: capped(rate * factor) };
    },
    slope,
    slopeError,
  };
}

/** The place an average position stands for, from 1 to the last one that counts. */
export function asPlace(position: number): number {
  return Math.min(Math.max(1, position), R.maxPosition);
}

interface Search {
  readonly clicks: number;
  readonly impressions: number;
  /** Natural logarithm of the position: from 1 to 2 is as deep a step as from 10 to 20. */
  readonly depth: number;
}

interface Sample {
  readonly searches: readonly Search[];
  readonly clicks: number;
  /** Average depth of the clicks. */
  readonly depth: number;
}

/** Scales down searches that hold too many impressions, with their clicks, so rates stay true. */
function balancedSample(rows: readonly MeasuredRow[]): Sample {
  const limit = impressionLimit(rows.map((row) => row.impressions));
  const searches = rows.map(({ clicks, impressions, position }): Search => {
    const scale = Math.min(1, limit / impressions);
    return {
      clicks: clicks * scale,
      impressions: impressions * scale,
      depth: Math.log(asPlace(position)),
    };
  });
  const clicks = sum(searches.map((search) => search.clicks));
  const depth = sum(searches.map((search) => search.clicks * search.depth)) / clicks;
  return { searches, clicks, depth };
}

/**
 * The impressions that are exactly the largest allowed share once every larger search is scaled
 * down to them. Measuring the share before scaling would not do: a brand name with 90% of all
 * impressions, cut to 15% of that total, would still outweigh all other searches together.
 */
function impressionLimit(impressions: readonly number[]): number {
  const sizes = [...impressions].sort((a, b) => b - a);
  let limit = R.maxShare * sum(sizes);
  // Such a limit exists from seven searches on, and the loop ends there at the latest.
  for (const [index, size] of sizes.entries()) {
    if (size <= limit) break;
    const scaled = index + 1;
    limit = (R.maxShare * sum(sizes.slice(scaled))) / (1 - R.maxShare * scaled);
  }
  return limit;
}

/** Where clicks would come from if rates fell with `slope`: their amount, mean depth and variance. */
function expectedClicks(sample: Sample, slope: number) {
  let amount = 0;
  let mean = 0;
  let squares = 0;
  for (const { impressions, depth } of sample.searches) {
    const expected = impressions * Math.exp(-slope * depth);
    const distance = depth - mean;
    amount += expected;
    mean += (distance * expected) / amount;
    squares += expected * distance * (depth - mean);
  }
  return { amount, mean, variance: squares / amount };
}

/**
 * The most likely slope, by Newton's method. For any slope, the best `top` is the one that gives
 * the observed number of clicks, so only the slope has to be searched for. Without a prior, the
 * best slope is the one whose expected clicks come from the same average depth as the real ones.
 */
function bestSlope(sample: Sample, trust: number, prior: number): number {
  const at = (slope: number) => {
    const { mean, variance } = expectedClicks(sample, slope);
    return {
      pull: trust * sample.clicks * (mean - sample.depth) + prior * (R.prior.slope - slope),
      certainty: trust * sample.clicks * variance + prior,
    };
  };
  let low: number = R.minSlope;
  let high: number = R.maxSlope;
  if (at(low).pull <= 0) return low;
  if (at(high).pull >= 0) return high;
  let slope = R.prior.slope;
  for (let step = 0; step < 60; step++) {
    const { pull, certainty } = at(slope);
    // The pull only weakens as the slope rises, so its sign tells on which side the best one is.
    // Halving that side when Newton's step would leave it makes sure the search always ends.
    if (pull > 0) low = slope;
    else high = slope;
    const newton = slope + pull / certainty;
    const next = newton >= low && newton <= high ? newton : (low + high) / 2;
    if (Math.abs(next - slope) < 1e-10) return next;
    slope = next;
  }
  return slope;
}

interface Fit {
  readonly slope: number;
  /** Click rate at position 1, before it is capped. */
  readonly top: number;
  /** Average depth of the expected clicks, where the curve is known best. */
  readonly centre: number;
  /** One divided by the variance of the slope, if clicks are as reliable as `trust` says. */
  readonly certainty: number;
  /** Variance of the logarithm of the rate at the centre, as the searches really vary. */
  readonly heightVariance: number;
  /** The same for the slope. */
  readonly slopeVariance: number;
  /** How the two vary together. */
  readonly covariance: number;
}

/**
 * Fits the curve, then asks how far it would move if each search in turn were left out.
 *
 * The usual way, an average of squared Pearson residuals, counts all searches alike. But a few
 * large ones decide the slope, and they stray from the curve by far more than their counting noise.
 * In simulated exports of 1,000 searches that differ from one another, the usual 80% range held
 * the true slope in 3 of 10 cases; weighing each residual by its effect on the slope, in 8 of 10.
 */
function fit(sample: Sample, trust: number, prior: number): Fit {
  const slope = bestSlope(sample, trust, prior);
  const { amount, mean: centre, variance } = expectedClicks(sample, slope);
  const top = sample.clicks / amount;
  const certainty = trust * sample.clicks * variance + prior;
  let heightVariance = 0;
  let slopeVariance = 0;
  let covariance = 0;
  for (const { clicks, impressions, depth } of sample.searches) {
    const expected = top * impressions * Math.exp(-slope * depth);
    const distance = depth - centre;
    // The part of its own expected clicks that a search decides itself, from 0 to 1 (leverage).
    const own = expected * (1 / sample.clicks + (trust * distance ** 2) / certainty);
    // How far it lies from the curve the others would draw. When it alone tells the slope, there
    // is no such curve: the slope could be anything, and only the prior is left.
    const miss = 1 - own > 1e-9 ? (clicks - expected) / (1 - own) : Infinity;
    const heightMove = miss / sample.clicks;
    const slopeMove = (-trust * miss * distance) / certainty;
    heightVariance += heightMove ** 2;
    slopeVariance += slopeMove ** 2;
    covariance += heightMove * slopeMove;
  }
  return { slope, top, centre, certainty, heightVariance, slopeVariance, covariance };
}

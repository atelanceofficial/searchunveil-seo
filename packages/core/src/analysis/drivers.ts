import type { PeriodComparison, PeriodTotals } from './compare.ts';
import type { DailyPoint } from './series.ts';

export interface MatchedDay {
  readonly previous: string;
  readonly current: string;
  readonly before: number;
  readonly after: number;
  readonly difference: number;
}

export interface ClickDrivers {
  /** Recent impressions multiplied by the previous period's unrounded CTR. */
  readonly atPreviousRate: number;
  readonly fromImpressions: number;
  readonly fromRate: number;
  readonly net: number;
  /** Actual changes, largest absolute movement first, never imputed dates. */
  readonly days: readonly MatchedDay[];
  /** Removing this matching pair would erase or reverse the direction of a material change. */
  readonly sensitive: MatchedDay | null;
}

function plausible(p: Pick<PeriodTotals, 'clicks' | 'impressions'>): boolean {
  return (
    Number.isSafeInteger(p.clicks) &&
    Number.isSafeInteger(p.impressions) &&
    p.clicks >= 0 &&
    p.clicks <= p.impressions
  );
}

/** The chart keeps calendar gaps, but they must not be mistaken for an observed loss. */
export function comparableDays(
  series: readonly DailyPoint[],
  comparison: PeriodComparison,
): boolean {
  const { previous, current } = comparison;
  if (!plausible(previous) || !plausible(current)) return false;
  const span = series.filter((p) => p.date >= previous.start && p.date <= current.end);
  return (
    span.length === 2 * current.days &&
    span.every((p) => !p.missing && !p.incomplete && plausible(p))
  );
}

/** Round the counterfactual once. Even at half clicks the two differences add to the exact net. */
export function clicksAtRate(impressions: number, clicks: number, base: number): number {
  if (
    !plausible({ clicks, impressions: base }) ||
    !Number.isSafeInteger(impressions) ||
    impressions < 0 ||
    base === 0
  )
    throw new RangeError('Invalid click or impression count');
  const denominator = BigInt(base);
  return Number((BigInt(impressions) * BigInt(clicks) + denominator / 2n) / denominator);
}

/**
 * Two-step accounting bridge, not an attribution model. Hold CTR fixed, change impressions,
 * then move from that intermediate count to the observed total. The order is explicit.
 */
export function clickDrivers(
  series: readonly DailyPoint[],
  comparison: PeriodComparison | null,
): ClickDrivers | null {
  if (
    !comparison ||
    comparison.ctr.direction === 'insufficient' ||
    !comparableDays(series, comparison)
  )
    return null;
  const { previous, current } = comparison;
  // Even a large combined total cannot stabilize a rate based on a handful of impressions.
  if (previous.impressions < 100 || current.impressions < 100) return null;
  const atPreviousRate = clicksAtRate(current.impressions, previous.clicks, previous.impressions);
  const window = series.filter((p) => p.date >= previous.start && p.date <= current.end);
  const days: MatchedDay[] = [];
  for (const [i, day] of window.slice(current.days).entries()) {
    const prev = window[i];
    if (!prev || prev.clicks === day.clicks) continue;
    days.push({
      previous: prev.date,
      current: day.date,
      before: prev.clicks,
      after: day.clicks,
      difference: day.clicks - prev.clicks,
    });
  }
  days.sort(
    (a, b) => Math.abs(b.difference) - Math.abs(a.difference) || b.current.localeCompare(a.current),
  );
  const net = current.clicks - previous.clicks;
  // The single largest movement can be in the opposite direction to the total.
  // Test all pairs and name the largest one that could change the conclusion.
  const sensitive =
    comparison.clicks.direction === 'up' || comparison.clicks.direction === 'down'
      ? (days.find((day) => Math.sign(net - day.difference) !== Math.sign(net)) ?? null)
      : null;
  return {
    atPreviousRate,
    fromImpressions: atPreviousRate - previous.clicks,
    fromRate: current.clicks - atPreviousRate,
    net,
    days: days.slice(0, 3),
    sensitive,
  };
}

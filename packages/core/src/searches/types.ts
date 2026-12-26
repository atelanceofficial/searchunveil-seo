/** Shapes the search calculations share. Everything here is plain data. */

/** A calculated value with the range it is likely to fall in. `low <= value <= high`. */
export interface Estimate {
  readonly value: number;
  readonly low: number;
  readonly high: number;
}

/** The part of a query or page row the click calculations need. */
export interface CurveRow {
  readonly clicks: number;
  readonly impressions: number;
  readonly position: number | null;
}

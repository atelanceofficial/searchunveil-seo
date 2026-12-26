import { describe, expect, it } from 'vitest';
import { MARK_HEIGHT, MARK_LINE, MARK_LINES, MARK_WIDTH } from './mark.ts';

type Point = readonly [number, number];

/** Points along a line of the S, evenly spaced on each of its curves. */
function along(path: string): Point[] {
  const numbers = (path.match(/-?[\d.]+/g) ?? []).map(Number);
  const pair = (i: number): Point => [numbers[2 * i] ?? NaN, numbers[2 * i + 1] ?? NaN];
  const points = [pair(0)];
  for (let i = 0; i + 3 < numbers.length / 2; i += 3) {
    const curve = [pair(i), pair(i + 1), pair(i + 2), pair(i + 3)] as const;
    for (let step = 1; step <= 40; step++) {
      const t = step / 40;
      const u = 1 - t;
      const mix = (axis: 0 | 1) =>
        u ** 3 * curve[0][axis] +
        3 * u * u * t * curve[1][axis] +
        3 * u * t * t * curve[2][axis] +
        t ** 3 * curve[3][axis];
      points.push([mix(0), mix(1)]);
    }
  }
  return points;
}

const nearest = ([x, y]: Point, points: readonly Point[]) =>
  Math.min(...points.map(([a, b]) => Math.hypot(a - x, b - y)));

const lines = MARK_LINES.map(along);
const [outer = [], middle = [], inner = []] = lines;

describe('the S of the name', () => {
  it('fills its box, with room for the full width of every line', () => {
    const xs = lines.flat().map(([x]) => x);
    const ys = lines.flat().map(([, y]) => y);
    expect(Math.min(...xs) - MARK_LINE / 2).toBeCloseTo(0, 1);
    expect(Math.max(...xs) + MARK_LINE / 2).toBeCloseTo(MARK_WIDTH, 1);
    expect(Math.min(...ys) - MARK_LINE / 2).toBeCloseTo(0, 1);
    expect(Math.max(...ys) + MARK_LINE / 2).toBeCloseTo(MARK_HEIGHT, 1);
  });

  it('keeps the same gap between its lines from one end to the other', () => {
    for (const point of middle) {
      expect(nearest(point, outer)).toBeCloseTo(2.2, 1);
      expect(nearest(point, inner)).toBeCloseTo(2.2, 1);
    }
  });

  it('cuts all three lines level at both ends', () => {
    for (const end of [0, -1]) {
      const heights = new Set(lines.map((line) => line.at(end)?.[1]));
      expect(heights.size).toBe(1);
    }
    for (const path of MARK_LINES) {
      // A line that leaves its first point straight up is cut straight across.
      const [x, , handle] = (path.match(/-?[\d.]+/g) ?? []).map(Number);
      expect(handle).toBe(x);
    }
  });

  it('bends one way, then the other, without a kink', () => {
    for (const line of lines) {
      const turns = line.slice(2).map((point, i) => {
        const [a, b] = [line[i] ?? point, line[i + 1] ?? point];
        const [ux, uy, vx, vy] = [b[0] - a[0], b[1] - a[1], point[0] - b[0], point[1] - b[1]];
        return Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
      });
      expect(Math.max(...turns.map(Math.abs))).toBeLessThan(0.12);
      const signs = turns.filter((turn) => Math.abs(turn) > 1e-3).map(Math.sign);
      expect(signs.filter((sign, i) => i > 0 && sign !== signs[i - 1])).toHaveLength(1);
    }
  });

  it('is a little smaller above than below, so that it does not look top-heavy', () => {
    const above = middle.filter(([, y]) => y < MARK_HEIGHT / 2);
    const below = middle.filter(([, y]) => y >= MARK_HEIGHT / 2);
    const breadth = (points: readonly Point[]) =>
      Math.max(...points.map(([x]) => x)) - Math.min(...points.map(([x]) => x));
    expect(breadth(above)).toBeLessThan(breadth(below));
    expect(breadth(above)).toBeGreaterThan(0.85 * breadth(below));
  });
});

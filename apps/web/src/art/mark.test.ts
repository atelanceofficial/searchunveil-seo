import { describe, expect, it } from 'vitest';
import { AT_REST, lightAt, pathOf, PLAY, STROKES, THREADS, progressAt } from './mark.ts';

/** A thread's points as pairs. */
const pairs = (points: readonly number[]) =>
  Array.from({ length: points.length / 2 }, (_, i) => [points[2 * i] ?? 0, points[2 * i + 1] ?? 0]);

const gap = (a: readonly number[], b: readonly number[], i: number) =>
  Math.hypot((a[2 * i] ?? 0) - (b[2 * i] ?? 0), (a[2 * i + 1] ?? 0) - (b[2 * i + 1] ?? 0));

describe('the mark', () => {
  it('rests as three threads side by side, inside its square', () => {
    const [left = [], middle = [], right = []] = STROKES;
    expect(THREADS.map((thread) => thread.offset)).toEqual([-2.7, 0, 2.7]);
    for (const [x = 0, y = 0] of [...pairs(left), ...pairs(middle), ...pairs(right)]) {
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(32);
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(32);
    }
    for (let i = 0; i < middle.length / 2; i++) {
      expect(gap(left, middle, i)).toBeCloseTo(2.7, 5);
      expect(gap(right, middle, i)).toBeCloseTo(2.7, 5);
    }
  });

  it('leaves room for the full width of every stroke', () => {
    let margin = Infinity;
    STROKES.forEach((thread, index) => {
      const halfWidth = (THREADS[index]?.width ?? 0) / 2;
      for (const value of thread)
        margin = Math.min(margin, value - halfWidth, 32 - value - halfWidth);
    });
    expect(margin).toBeGreaterThan(0.5);
  });

  it('keeps the bends symmetric and the inner strokes moving forward', () => {
    const [outside = [], spine = [], inside = []] = STROKES;
    for (let i = 0; i < spine.length; i += 2) {
      const opposite = spine.length - 2 - i;
      for (const axis of [0, 1]) {
        expect((inside[i + axis] ?? 0) + (outside[opposite + axis] ?? 0)).toBeCloseTo(32, 5);
      }
      if (i < 2) continue;
      const dx = (spine[i] ?? 0) - (spine[i - 2] ?? 0);
      const dy = (spine[i + 1] ?? 0) - (spine[i - 1] ?? 0);
      for (const stroke of [inside, outside]) {
        const ux = (stroke[i] ?? 0) - (stroke[i - 2] ?? 0);
        const uy = (stroke[i + 1] ?? 0) - (stroke[i - 1] ?? 0);
        expect(dx * ux + dy * uy).toBeGreaterThan(0);
      }
    }
  });

  it('moves the highlight along the same path in either half of the play', () => {
    for (let i = 0; i <= 120; i++) {
      const t = (PLAY * i) / 120;
      expect(progressAt(t) + progressAt(PLAY - t)).toBeCloseTo(1, 8);
      const first = lightAt(t);
      const second = lightAt(PLAY - t);
      expect(first.x + second.x).toBeCloseTo(32, 5);
      expect(first.y + second.y).toBeCloseTo(32, 5);
      expect(first.glow).toBeCloseTo(second.glow, 5);
    }
  });

  it('does not let the light leave the strokes', () => {
    const middle = STROKES[1] ?? [];
    for (let i = 0; i <= 120; i++) {
      const { x, y } = lightAt((PLAY * i) / 120);
      const distance = Math.min(...pairs(middle).map(([a = 0, b = 0]) => Math.hypot(x - a, y - b)));
      expect(distance).toBeLessThan(0.5);
    }
  });

  it('keeps the light moving forward through both bends', () => {
    for (let i = 1; i <= 120; i++) {
      expect(progressAt((PLAY * i) / 120)).toBeGreaterThan(progressAt((PLAY * (i - 1)) / 120));
    }
  });

  it('lights the mark only while it plays, brightest in the middle of the S', () => {
    expect(lightAt(0).glow).toBe(0);
    expect(lightAt(PLAY).glow).toBe(0);
    expect(lightAt(PLAY / 2).glow).toBe(1);
    const [, middle = []] = STROKES;
    const centre = (middle.length / 2 - 1) / 2;
    expect(lightAt(PLAY / 2).x).toBeCloseTo(middle[2 * centre] ?? 0, 5);
    expect(lightAt(PLAY / 2).y).toBeCloseTo(middle[2 * centre + 1] ?? 0, 5);
  });

  it('writes each thread as one smooth path through its points', () => {
    expect(AT_REST).toHaveLength(3);
    for (const d of AT_REST) {
      expect(d).toMatch(/^M[\d.]+ [\d.]+(Q[\d.]+ [\d.]+ [\d.]+ [\d.]+)+L[\d.]+ [\d.]+$/);
    }
    expect(pathOf([0, 0, 2, 2, 4, 0])).toBe('M0 0Q2 2 3 1L4 0');
  });
});

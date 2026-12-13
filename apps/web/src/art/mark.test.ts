import { describe, expect, it } from 'vitest';
import { AT_REST, lightAt, pathOf, PLAY, pointsAt, THREADS, turnAt } from './mark.ts';

/** A thread's points as pairs. */
const pairs = (points: readonly number[]) =>
  Array.from({ length: points.length / 2 }, (_, i) => [points[2 * i] ?? 0, points[2 * i + 1] ?? 0]);

const gap = (a: readonly number[], b: readonly number[], i: number) =>
  Math.hypot((a[2 * i] ?? 0) - (b[2 * i] ?? 0), (a[2 * i + 1] ?? 0) - (b[2 * i + 1] ?? 0));

describe('the mark', () => {
  it('rests as three threads side by side, inside its square', () => {
    const [left = [], middle = [], right = []] = pointsAt(0);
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

  it('keeps every stroke inside the frame for a complete play', () => {
    let margin = Infinity;
    for (let frame = 0; frame <= 120; frame++) {
      pointsAt((frame * PLAY) / 120).forEach((thread, index) => {
        const halfWidth = (THREADS[index]?.width ?? 0) / 2;
        for (const value of thread)
          margin = Math.min(margin, value - halfWidth, 32 - value - halfWidth);
      });
    }
    expect(margin).toBeGreaterThan(0.5);
  });

  it('keeps the bends symmetric and the inner strokes moving forward', () => {
    const [outside = [], spine = [], inside = []] = pointsAt(0);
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

  it('ends a play as it began: the outer threads, alike, have traded places', () => {
    const [left = [], middle = [], right = []] = pointsAt(0);
    const [after0 = [], after1 = [], after2 = []] = pointsAt(PLAY);
    for (let i = 0; i < middle.length / 2; i++) {
      expect(gap(after0, right, i)).toBeLessThan(1e-9);
      expect(gap(after1, middle, i)).toBeLessThan(1e-9);
      expect(gap(after2, left, i)).toBeLessThan(1e-9);
    }
    expect(THREADS[0].width).toBe(THREADS[2].width);
  });

  it('draws the threads together into one point where the turn is, and apart elsewhere', () => {
    const time = PLAY / 2;
    expect(turnAt(time)).toBeCloseTo(0.5, 5);
    const [left = [], middle = [], right = []] = pointsAt(time);
    const centre = (middle.length / 2 - 1) / 2;
    expect(gap(left, middle, centre)).toBeLessThan(0.01);
    expect(gap(right, middle, centre)).toBeLessThan(0.01);
    expect(gap(left, middle, 0)).toBeCloseTo(2.7, 1);
    expect(gap(left, middle, middle.length / 2 - 1)).toBeCloseTo(2.7, 1);
  });

  it('moves a little from one frame to the next, never jumping', () => {
    for (let time = 0; time < PLAY; time += 1 / 60) {
      const now = pointsAt(time).flat();
      const next = pointsAt(time + 1 / 60).flat();
      let step = 0;
      for (let i = 0; i < now.length; i += 2) {
        step = Math.max(
          step,
          Math.hypot((next[i] ?? 0) - (now[i] ?? 0), (next[i + 1] ?? 0) - (now[i + 1] ?? 0)),
        );
      }
      // In the mark's units: under a pixel where the mark is drawn at its usual size.
      expect(step, `at ${time.toFixed(2)} s`).toBeLessThan(1);
    }
  });

  it('lights the turn only while it plays, brightest in the middle of the S', () => {
    expect(lightAt(0).glow).toBe(0);
    expect(lightAt(PLAY).glow).toBe(0);
    expect(lightAt(PLAY / 2).glow).toBe(1);
    const [, middle = []] = pointsAt(0);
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

import { describe, expect, it } from 'vitest';
import {
  ART_HEIGHT,
  ART_WIDTH,
  DRAWN_IN,
  FRONTS,
  motionAfter,
  paintThreads,
  threadsAt,
  type Strand,
} from './threads.ts';

const DRAWN = DRAWN_IN + 1;

function* points(strands: readonly (readonly Strand[])[]) {
  for (const ribbon of strands) {
    for (const strand of ribbon) {
      for (let i = 0; i < strand.x.length; i++) yield [strand.x[i] ?? 0, strand.y[i] ?? 0] as const;
    }
  }
}

/** The sharpest turn between neighbouring segments of any strand, in degrees. */
function sharpestTurn(strands: readonly (readonly Strand[])[]): number {
  let sharpest = 0;
  for (const ribbon of strands) {
    for (const strand of ribbon) {
      for (let i = 1; i < strand.x.length - 1; i++) {
        const ax = (strand.x[i] ?? 0) - (strand.x[i - 1] ?? 0);
        const ay = (strand.y[i] ?? 0) - (strand.y[i - 1] ?? 0);
        const bx = (strand.x[i + 1] ?? 0) - (strand.x[i] ?? 0);
        const by = (strand.y[i + 1] ?? 0) - (strand.y[i] ?? 0);
        // Where a strand gathers into the ribbon's turn its steps are tiny; skip those.
        if (Math.hypot(ax, ay) < 2 || Math.hypot(bx, by) < 2) continue;
        const turn = Math.abs(Math.atan2(ax * by - ay * bx, ax * bx + ay * by));
        sharpest = Math.max(sharpest, (turn * 180) / Math.PI);
      }
    }
  }
  return sharpest;
}

/** Whether segment a–b crosses segment c–d. */
function segmentsCross(
  a: readonly [number, number],
  b: readonly [number, number],
  c: readonly [number, number],
  d: readonly [number, number],
): boolean {
  const side = (p: typeof a, q: typeof a, r: typeof a) =>
    (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  return side(c, d, a) * side(c, d, b) < 0 && side(a, b, c) * side(a, b, d) < 0;
}

/**
 * Where a ribbon's band crosses itself: pairs of points far apart along it at which its edges or
 * its middle strand cross.
 */
function selfCrossings(strands: readonly Strand[]): [number, number][] {
  const lines = [strands[0], strands[Math.floor(strands.length / 2)], strands.at(-1)];
  const at = (strand: Strand | undefined, i: number) =>
    [strand?.x[i] ?? 0, strand?.y[i] ?? 0] as const;
  const count = strands[0]?.x.length ?? 0;
  const pairs: [number, number][] = [];
  for (let i = 0; i < count - 1; i++) {
    for (let j = i + 12; j < count - 1; j++) {
      const crossing = lines.some((one) =>
        lines.some((other) =>
          segmentsCross(at(one, i), at(one, i + 1), at(other, j), at(other, j + 1)),
        ),
      );
      if (crossing) pairs.push([i, j]);
    }
  }
  return pairs;
}

describe('the cover’s threads', () => {
  it('draw the same picture every time', () => {
    const a = threadsAt({ time: DRAWN, motion: 12.5 });
    const b = threadsAt({ time: DRAWN, motion: 12.5 });
    expect(a).toEqual(b);
    expect(a.map((ribbon) => ribbon.length)).toEqual([9, 13, 21]);
  });

  it('stay smooth and near the drawing, however long they move', () => {
    for (const motion of [0, 3.7, 11, 29.5, 64, 250]) {
      const strands = threadsAt({ time: DRAWN, motion });
      for (const [x, y] of points(strands)) {
        expect(Number.isFinite(x) && Number.isFinite(y)).toBe(true);
        expect(x).toBeGreaterThan(-ART_WIDTH * 0.3);
        expect(x).toBeLessThan(ART_WIDTH * 1.3);
        expect(y).toBeGreaterThan(-ART_HEIGHT * 0.4);
        expect(y).toBeLessThan(ART_HEIGHT * 1.4);
      }
      // No strand folds back or kinks, even on the inside of the curl.
      expect(sharpestTurn(strands), `at ${motion} s`).toBeLessThan(30);
    }
  });

  it('move a little from one frame to the next, never jumping', () => {
    const frame = 1 / 60;
    for (const motion of [0.5, 7.25, 18, 41.5, 133]) {
      const before = [...points(threadsAt({ time: DRAWN, motion }))];
      const after = [...points(threadsAt({ time: DRAWN, motion: motion + frame }))];
      const step = Math.max(
        ...before.map(([x, y], i) =>
          Math.hypot((after[i]?.[0] ?? x) - x, (after[i]?.[1] ?? y) - y),
        ),
      );
      // In drawing units: about a pixel on the cover at most.
      expect(step, `at ${motion} s`).toBeLessThan(3);
    }
  });

  it('are drawn in from nothing, middle strands first', () => {
    // Only the spark where each strand begins, beyond the canvas's edge, shows at first.
    const lit = (time: number) =>
      threadsAt({ time, motion: 0 }).map((ribbon) =>
        ribbon.map((strand) => strand.light.filter((light, i) => light > 0.02 && i > 10).length),
      );
    expect(
      lit(0)
        .flat()
        .every((count) => count === 0),
    ).toBe(true);
    const early = lit(0.8)[2] ?? [];
    expect(early[10] ?? 0).toBeGreaterThan(early[0] ?? 0);
    const done = threadsAt({ time: DRAWN, motion: 0 });
    for (const strand of done.flat()) {
      expect(Math.min(...strand.light)).toBeGreaterThan(0);
    }
  });

  it('ease into motion instead of jolting', () => {
    expect(motionAfter(0)).toBe(0);
    expect(motionAfter(0.1)).toBeLessThan(0.01);
    expect(motionAfter(30) - motionAfter(29)).toBeCloseTo(1, 3);
  });

  it('pass the curl over its own way in, wherever it sways, in the stretch drawn in front', () => {
    const front = FRONTS[2];
    expect(front).not.toBeNull();
    for (const motion of [0, 4.5, 9, 23, 47, 133, 250]) {
      const brass = threadsAt({ time: DRAWN, motion })[2] ?? [];
      const last = (brass[0]?.x.length ?? 0) - 1;
      const first = Math.round((front?.[0] ?? 1) * last);
      const end = Math.round((front?.[1] ?? 1) * last);
      const crossings = selfCrossings(brass);
      expect(crossings.length, `at ${motion} s`).toBeGreaterThan(0);
      // Each crossing has one side behind the stretch in front and the other in it, so the
      // front hides the back instead of the two meshing.
      for (const [behind, over] of crossings) {
        expect(behind, `at ${motion} s`).toBeLessThan(first);
        expect(over, `at ${motion} s`).toBeGreaterThan(first);
        expect(over, `at ${motion} s`).toBeLessThanOrEqual(end);
      }
    }
    // The other ribbons never cross themselves.
    for (const strands of threadsAt({ time: DRAWN, motion: 9 }).slice(0, 2)) {
      expect(selfCrossings(strands)).toEqual([]);
    }
  });

  it('paint a frame in a few hundred strokes, and leave the canvas as they found it', () => {
    const calls = { stroke: 0, segments: 0, clips: [] as string[], covers: [] as string[] };
    const saved: { globalCompositeOperation: string; globalAlpha: number }[] = [];
    const context = {
      globalCompositeOperation: 'source-over',
      globalAlpha: 1,
      lineCap: 'butt',
      lineJoin: 'miter',
      lineWidth: 1,
      strokeStyle: '' as unknown,
      fillStyle: '' as unknown,
      setTransform: () => undefined,
      clearRect: () => undefined,
      createLinearGradient: () => ({ addColorStop: () => undefined }),
      save: () => {
        saved.push({
          globalCompositeOperation: context.globalCompositeOperation,
          globalAlpha: context.globalAlpha,
        });
      },
      restore: () => {
        Object.assign(context, saved.pop());
      },
      beginPath: () => undefined,
      rect: () => undefined,
      closePath: () => undefined,
      moveTo: () => undefined,
      lineTo: () => calls.segments++,
      quadraticCurveTo: () => calls.segments++,
      stroke: () => calls.stroke++,
      clip: (rule: string) => calls.clips.push(rule),
      fill: () =>
        calls.covers.push(`${context.globalCompositeOperation} ${String(context.globalAlpha)}`),
    };
    paintThreads(
      context as unknown as CanvasRenderingContext2D,
      { width: 1258, height: 840, density: 2 },
      { time: DRAWN, motion: 9 },
    );
    expect(calls.stroke).toBeGreaterThan(20);
    expect(calls.stroke).toBeLessThan(400);
    expect(calls.segments).toBeGreaterThan(3000);
    // The mist hides the echo behind it; the brass hides both, in two pieces; and the brass's
    // own strands behind its stretch in front are clipped away.
    expect(calls.covers).toEqual(['destination-out 1', 'destination-out 1', 'destination-out 1']);
    expect(calls.clips).toEqual(['evenodd']);
    expect(saved).toEqual([]);
    expect(context.globalCompositeOperation).toBe('source-over');
    expect(context.globalAlpha).toBe(1);
  });
});

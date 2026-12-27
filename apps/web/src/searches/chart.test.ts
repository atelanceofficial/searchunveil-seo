import { describe, expect, it } from 'vitest';
import {
  layStream,
  logScale,
  MIN_RADIUS,
  nameBank,
  nearestDot,
  overlap,
  placeLabels,
  positionAxis,
  readableTicks,
  type Box,
  type Dot,
  type Name,
  type Pebble,
} from './chart.ts';

const dot = (index: number, x: number, y: number, r = 5): Dot => ({ index, x, y, r });

/** The same numbers in every run. */
function randomNumbers(seed: number): () => number {
  let state = seed;
  return () => (state = (state * 16_807) % 2_147_483_647) / 2_147_483_647;
}

describe('scales', () => {
  it('gives even ratios even steps and stays inside its range', () => {
    const scale = logScale([1, 100], [0, 200]);
    expect(scale(1)).toBe(0);
    expect(scale(10)).toBeCloseTo(100);
    expect(scale(100)).toBeCloseTo(200);
    expect(scale(1000)).toBe(200);
    expect(scale(0.5)).toBe(0);
  });

  it('reads downwards when the range is turned around', () => {
    const scale = logScale([1, 100], [200, 0]);
    expect(scale(1)).toBe(200);
    expect(scale(100)).toBeCloseTo(0);
  });

  it('always shows the first two pages, and no emptiness after the last search', () => {
    expect(positionAxis([1.2, 3])).toEqual({ end: 20, ticks: [1, 2, 3, 5, 10, 20] });
    expect(positionAxis([1, 42])).toEqual({ end: 42, ticks: [1, 2, 3, 5, 10, 20] });
    expect(positionAxis([1, 77]).ticks).toEqual([1, 2, 3, 5, 10, 20, 50]);
    expect(positionAxis([130])).toEqual({ end: 130, ticks: [1, 2, 3, 5, 10, 20, 50, 100] });
  });
});

describe('readableTicks', () => {
  const ticks = [1, 2, 3, 5, 10, 20, 50, 100];
  const at = logScale([1, 100], [0, 200]);

  it('keeps every tick while there is room', () => {
    expect(readableTicks(ticks, at, () => 8)).toEqual(ticks);
  });

  it('keeps the first page and both ends when the text is large', () => {
    expect(readableTicks(ticks, at, () => 38)).toEqual([1, 3, 10, 100]);
    expect(readableTicks(ticks, at, () => 80)).toEqual([1, 10, 100]);
    expect(readableTicks([1, 3, 10, 20], at, () => 60)).toEqual([1, 10]);
  });
});

describe('layStream', () => {
  const size = { largest: 30, room: 300 };
  const pebble = (
    index: number,
    x: number,
    share: number,
    bank: Pebble['bank'] = 'middle',
    weight = 0,
  ): Pebble => ({ index, x, share, bank, weight });
  const random = randomNumbers(7);
  const many = Array.from({ length: 1000 }, (_, i) =>
    pebble(
      i,
      40 + random() * 660,
      1 / (i + 1),
      i % 23 === 0 ? 'lower' : i % 37 === 0 ? 'upper' : 'middle',
      random(),
    ),
  );

  it('gives a search an area as large as how often it was seen', () => {
    const { dots } = layStream([pebble(0, 50, 1), pebble(1, 200, 0.25), pebble(2, 300, 0)], size);
    expect(dots.map(({ r }) => r)).toEqual([30, 15, MIN_RADIUS]);
  });

  it('keeps every place from left to right and covers no circle, even a thousand', () => {
    const { dots, top, bottom } = layStream(many, size);
    expect(dots).toHaveLength(1000);
    expect(bottom - top).toBeLessThanOrEqual(size.room);
    for (const each of dots) expect(each.x).toBe(many[each.index]?.x);
    dots.forEach((one, i) => {
      expect(one.y - one.r).toBeGreaterThanOrEqual(top);
      expect(one.y + one.r).toBeLessThanOrEqual(bottom);
      for (const other of dots.slice(i + 1)) {
        const away = Math.hypot(one.x - other.x, one.y - other.y);
        if (away < one.r + other.r)
          expect.fail(`${String(one.index)} covers ${String(other.index)}`);
      }
    });
  });

  it('lays what stands out on the banks, the most telling outermost', () => {
    const { dots } = layStream(
      [
        pebble(0, 100, 0.5),
        pebble(1, 100, 0.2, 'lower', 0.3),
        pebble(2, 100, 0.2, 'lower', 0.1),
        pebble(3, 100, 0.2, 'upper', 0.3),
        pebble(4, 100, 0.2, 'upper', 0.1),
      ],
      size,
    );
    const height = (index: number) => dots.find((each) => each.index === index)?.y ?? NaN;
    expect(height(3)).toBeLessThan(height(4));
    expect(height(4)).toBeLessThan(height(0));
    expect(height(0)).toBeLessThan(height(2));
    expect(height(2)).toBeLessThan(height(1));
  });

  it('stays in its room when every search has the same position', () => {
    const same = Array.from({ length: 1000 }, (_, i) => pebble(i, 40, 1));
    const { dots, top, bottom } = layStream(same, size);
    expect(bottom - top).toBeCloseTo(size.room);
    expect(dots.every((each) => Number.isFinite(each.y))).toBe(true);
  });
});

describe('nearestDot', () => {
  const dots: readonly Dot[] = [dot(0, 50, 50, 20), dot(1, 60, 50, 4), dot(2, 150, 50, 4)];

  it('finds the dot under or near the pointer', () => {
    expect(nearestDot(dots, 45, 50, 24)).toBe(0);
    expect(nearestDot(dots, 160, 55, 24)).toBe(2);
  });

  it('prefers the small dot on top of a large one', () => {
    expect(nearestDot(dots, 60, 50, 24)).toBe(1);
  });

  it('finds nothing far away from every dot', () => {
    expect(nearestDot(dots, 110, 120, 24)).toBeNull();
    expect(nearestDot([], 0, 0, 24)).toBeNull();
  });
});

describe('nameBank', () => {
  const bank = { width: 400, line: 18, most: 3, page: { x: 250, end: 200 } };
  /** A hair of rounding is no overlap. */
  const HAIR = 1e-6;
  /** The rules every bank of names follows. */
  const check = (names: readonly Name[], dots: readonly Dot[], { width, page }: typeof bank) => {
    names.forEach(({ index, box, line }, i) => {
      expect(box.left).toBeGreaterThanOrEqual(-HAIR);
      expect(box.right).toBeLessThanOrEqual(width + HAIR);
      if (box.left < page.x && box.right > page.x) expect(box.top).toBeGreaterThanOrEqual(page.end);
      for (const { x, y, r } of dots) {
        const away = Math.hypot(
          x - Math.min(box.right, Math.max(box.left, x)),
          y - Math.min(box.bottom, Math.max(box.top, y)),
        );
        expect(away).toBeGreaterThanOrEqual(r - HAIR);
      }
      const own = dots.find((each) => each.index === index);
      const way: Box | null = line && {
        left: line.x,
        right: line.x,
        top: line.from,
        bottom: line.to,
      };
      if (way !== null) {
        expect(Math.abs(way.left - (own?.x ?? NaN))).toBeLessThanOrEqual(own?.r ?? NaN);
        for (const other of dots) {
          if (other.index !== index && other.y > way.top)
            expect(Math.abs(other.x - way.left)).toBeGreaterThan(other.r);
        }
      }
      names.forEach((other, j) => {
        if (i === j) return;
        expect(overlap(box, other.box)).toBe(false);
        if (way !== null) expect(overlap(way, other.box)).toBe(false);
      });
    });
  };

  it('writes a name right under its circle, without a line', () => {
    const only = dot(0, 100, 100, 20);
    const [name] = nameBank([{ dot: only, width: 80 }], [only], bank);
    expect(name).toMatchObject({ index: 0, line: null, box: { left: 60, right: 140, top: 127 } });
  });

  it('joins a name to its circle where another one keeps them apart', () => {
    const [first, second] = [dot(0, 100, 100, 10), dot(1, 130, 140, 15)];
    const dots = [first, second];
    const names = nameBank([{ dot: first, width: 120 }], dots, bank);
    expect(names[0]?.line).not.toBeNull();
    expect(names[0]?.box.top).toBeGreaterThan(first.y + first.r);
    check(names, dots, bank);
  });

  it('leaves out a name whose way down is closed, and never writes more than asked for', () => {
    const [closed, below] = [dot(0, 100, 50, 6), dot(1, 100, 100, 30)];
    expect(nameBank([{ dot: closed, width: 60 }], [closed, below], bank)).toEqual([]);
    const row = Array.from({ length: 6 }, (_, i) => dot(i, 30 + i * 60, 100, 8));
    const wanted = row.map((each) => ({ dot: each, width: 40 }));
    expect(nameBank(wanted, row, bank)).toHaveLength(3);
  });

  it('keeps names off circles, each other and each other’s lines in any stream', () => {
    const random = randomNumbers(11);
    for (let round = 0; round < 300; round++) {
      const width = 280 + random() * 500;
      const pebbles = Array.from(
        { length: 10 + Math.floor(random() * 90) },
        (_, index): Pebble => ({
          index,
          x: 30 + random() * (width - 60),
          share: random() ** 3,
          bank: random() < 0.15 ? 'lower' : 'middle',
          weight: random(),
        }),
      );
      const { dots, bottom } = layStream(pebbles, { largest: 26, room: 300 });
      const ground = { width, line: 18, most: 5, page: { x: width * 0.6, end: bottom + 10 } };
      const wanted = dots
        .filter(({ index }) => pebbles[index]?.bank === 'lower')
        .map((each) => ({ dot: each, width: 40 + random() * 200 }));
      check(nameBank(wanted, dots, ground), dots, ground);
    }
  });
});

describe('placeLabels', () => {
  const area = { left: 0, right: 400, top: 0, bottom: 300 };

  it('writes a name beside its dot when there is room', () => {
    const only = dot(0, 100, 100);
    const labels = placeLabels([{ dot: only, width: 80 }], [only], area, [], 18);
    expect(labels).toMatchObject([{ index: 0, box: { left: 112, top: 91, bottom: 109 } }]);
  });

  it('changes sides at the edge of the chart', () => {
    const only = dot(0, 380, 100);
    const [label] = placeLabels([{ dot: only, width: 80 }], [only], area, [], 18);
    expect(label?.box.left).toBe(288);
  });

  it('keeps names off other dots, each other and reserved places', () => {
    const dots = [dot(0, 100, 100), dot(1, 100, 124), dot(2, 125, 100), dot(3, 300, 40)];
    const reserved = [{ left: 200, right: 206, top: 0, bottom: 300 }];
    const labels = placeLabels(
      dots.map((each) => ({ dot: each, width: 80 })),
      dots,
      area,
      reserved,
      18,
    );
    expect(labels.length).toBeGreaterThan(1);
    labels.forEach(({ box }, i) => {
      expect(box.right <= 200 || box.left >= 206).toBe(true);
      for (const other of labels.slice(i + 1)) expect(overlap(box, other.box)).toBe(false);
    });
  });

  it('leaves a name out rather than next to a dot it does not belong to', () => {
    const middle = dot(0, 100, 100);
    const around = [
      dot(1, 122, 100, 8),
      dot(2, 78, 100, 8),
      dot(3, 100, 82, 8),
      dot(4, 100, 118, 8),
    ];
    expect(placeLabels([{ dot: middle, width: 60 }], [middle, ...around], area, [], 18)).toEqual(
      [],
    );
  });
});

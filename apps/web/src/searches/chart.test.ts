import { describe, expect, it } from 'vitest';
import {
  impressionAxis,
  logScale,
  MIN_RADIUS,
  nearestDot,
  overlap,
  placeChosen,
  placeLabels,
  positionAxis,
  radiusScale,
  readableTicks,
  type Dot,
} from './chart.ts';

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

  it('always shows the end of the first page and one more page', () => {
    expect(positionAxis([1.2, 3])).toEqual({ end: 20, ticks: [1, 3, 10, 20] });
    expect(positionAxis([1, 42]).end).toBe(50);
    expect(positionAxis([1, 77]).ticks).toEqual([1, 3, 10, 20, 50, 100]);
    expect(positionAxis([130]).end).toBe(130);
  });

  it('names round numbers of impressions and leaves air around them', () => {
    const { domain, ticks } = impressionAxis([30, 4100]);
    expect(ticks).toEqual([30, 100, 300, 1000, 3000]);
    expect(domain[0]).toBeLessThan(30);
    expect(domain[1]).toBeGreaterThan(4100);
    const [low, high] = impressionAxis([7]).domain;
    expect(low).toBeLessThan(high);
  });

  it('gives clicks an area and even no clicks a visible circle', () => {
    const radius = radiusScale(1000, 24);
    expect(radius(1000)).toBe(24);
    expect(radius(250)).toBe(12);
    expect(radius(0)).toBe(MIN_RADIUS);
    expect(radiusScale(0, 24)(0)).toBe(MIN_RADIUS);
  });
});

describe('readableTicks', () => {
  const ticks = [1, 3, 10, 20, 50, 100];
  const at = logScale([1, 100], [0, 200]);

  it('keeps every tick while there is room', () => {
    expect(readableTicks(ticks, at, () => 14)).toEqual(ticks);
  });

  it('keeps the first page and both ends when the text is large', () => {
    expect(readableTicks(ticks, at, () => 38)).toEqual([1, 3, 10, 100]);
    expect(readableTicks(ticks, at, () => 80)).toEqual([1, 10, 100]);
    expect(readableTicks([1, 3, 10, 20], at, () => 60)).toEqual([1, 10]);
  });
});

describe('nearestDot', () => {
  const dots: readonly Dot[] = [
    { index: 0, x: 50, y: 50, r: 20 },
    { index: 1, x: 60, y: 50, r: 4 },
    { index: 2, x: 150, y: 50, r: 4 },
  ];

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

describe('placeLabels', () => {
  const area = { left: 0, right: 400, top: 0, bottom: 300 };
  const dot = (index: number, x: number, y: number, r = 5): Dot => ({ index, x, y, r });

  it('writes a name beside its dot when there is room', () => {
    const only = dot(0, 100, 100);
    const labels = placeLabels([{ dot: only, width: 80 }], [only], area, [], 18);
    expect(labels).toMatchObject([{ index: 0, x: 112, y: 100 }]);
  });

  it('changes sides at the edge of the chart', () => {
    const only = dot(0, 380, 100);
    const [label] = placeLabels([{ dot: only, width: 80 }], [only], area, [], 18);
    expect(label?.x).toBe(288);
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
    const boxes = labels.map(({ x, y }) => ({ left: x, right: x + 80, top: y - 9, bottom: y + 9 }));
    boxes.forEach((box, i) => {
      expect(box.right <= 200 || box.left >= 206).toBe(true);
      for (const other of boxes.slice(i + 1)) {
        const apart =
          box.right <= other.left ||
          other.right <= box.left ||
          box.bottom <= other.top ||
          other.bottom <= box.top;
        expect(apart).toBe(true);
      }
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

describe('placeChosen', () => {
  const area = { left: 0, right: 300, top: 0, bottom: 200 };
  const own: Dot = { index: 0, x: 150, y: 100, r: 5 };
  const ring = { left: 139, right: 161, top: 89, bottom: 111 };

  it('names the dot beside its ring when there is room', () => {
    const box = placeChosen(own, 80, [own], area, [], 26);
    expect(box).toMatchObject({ left: 167, right: 247, top: 87 });
  });

  it('finds a place inside the chart even in a crowd, and off its own ring', () => {
    const crowd = Array.from({ length: 200 }, (_, i): Dot => ({
      index: i + 1,
      x: (i % 20) * 15,
      y: Math.floor(i / 20) * 20,
      r: 6,
    }));
    for (const width of [40, 140, 300]) {
      const box = placeChosen(own, width, [own, ...crowd], area, [], 26);
      expect(box.left).toBeGreaterThanOrEqual(0);
      expect(box.right).toBeLessThanOrEqual(300);
      expect(overlap(box, ring)).toBe(false);
    }
  });
});

/** Three fixed gold paths and the highlight that follows their shared centre line. */
type Point = readonly [number, number];
type Curve = readonly [Point, Point, Point, Point];

/** The S as three cubic curves, from its top end to its bottom end. */
const CURVES: readonly Curve[] = [
  // Opposite lobes share a centre at (16, 16). Both joins have vertical
  // tangents and matching curvature. The tighter inner line never doubles back.
  [
    [25, 6.1],
    [19, 2.55],
    [8, 3.8],
    [8, 10.1],
  ],
  [
    [8, 10.1],
    [8, 17.7],
    [24, 14.3],
    [24, 21.9],
  ],
  [
    [24, 21.9],
    [24, 28.2],
    [13, 29.45],
    [7, 25.9],
  ],
];

/** The three threads, from one side of the S to the other: how far from its middle, how wide. */
export const THREADS = [
  { offset: -2.7, width: 1.4 },
  { offset: 0, width: 2 },
  { offset: 2.7, width: 1.4 },
] as const;

/** Seconds a play takes, from the light entering the top of the S to leaving its foot. */
export const PLAY = 1.9;

/** Fade distance beyond each tip, as a share of the path length. */
const FADE = 0.3;

/** Points along the S, evenly spaced. */
const SAMPLES = 97;

function bezier(curve: Curve, t: number): Point {
  const u = 1 - t;
  const [a, b, c, d] = curve;
  const x = u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0];
  const y = u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1];
  return [x, y];
}

interface Spine {
  readonly x: readonly number[];
  readonly y: readonly number[];
  /** Unit normals, to the left of the way down the S. */
  readonly nx: readonly number[];
  readonly ny: readonly number[];
}

/** The S sampled finely, then evenly by length, with its normals. */
function spineOf(): Spine {
  const fine: Point[] = [];
  CURVES.forEach((curve, n) => {
    for (let i = n === 0 ? 0 : 1; i <= 200; i++) fine.push(bezier(curve, i / 200));
  });
  const lengths = [0];
  for (let i = 1; i < fine.length; i++) {
    const a = fine[i - 1] ?? [0, 0];
    const b = fine[i] ?? a;
    lengths.push((lengths[i - 1] ?? 0) + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const total = lengths.at(-1) ?? 0;
  const x: number[] = [];
  const y: number[] = [];
  let j = 0;
  for (let i = 0; i < SAMPLES; i++) {
    const target = (total * i) / (SAMPLES - 1);
    while (j < fine.length - 2 && (lengths[j + 1] ?? total) < target) j++;
    const from = lengths[j] ?? 0;
    const f = (target - from) / ((lengths[j + 1] ?? from) - from || 1);
    const a = fine[j] ?? [0, 0];
    const b = fine[j + 1] ?? a;
    x.push(a[0] + (b[0] - a[0]) * f);
    y.push(a[1] + (b[1] - a[1]) * f);
  }
  const nx: number[] = [];
  const ny: number[] = [];
  for (let i = 0; i < SAMPLES; i++) {
    const p = Math.max(i - 1, 0);
    const n = Math.min(i + 1, SAMPLES - 1);
    const dx = (x[n] ?? 0) - (x[p] ?? 0);
    const dy = (y[n] ?? 0) - (y[p] ?? 0);
    const size = Math.hypot(dx, dy) || 1;
    nx.push(-dy / size);
    ny.push(dx / size);
  }
  return { x, y, nx, ny };
}

const SPINE = spineOf();

const smoothstep = (t: number) => {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
};

/** Where the light is at `time` seconds into a play, as a share of the S: before it, then past it. */
export function progressAt(time: number): number {
  const t = Math.min(1, Math.max(0, time / PLAY));
  const eased = (1 - Math.cos(Math.PI * t)) / 2;
  return -FADE + (1 + 2 * FADE) * eased;
}

/** Sample each parallel path once, including the full stroke around the lower bend. */
export const STROKES = THREADS.map(({ offset }) => {
  const points: number[] = [];
  for (let i = 0; i < SAMPLES; i++) {
    points.push(
      (SPINE.x[i] ?? 0) + (SPINE.nx[i] ?? 0) * offset,
      (SPINE.y[i] ?? 0) + (SPINE.ny[i] ?? 0) * offset,
    );
  }
  return points;
});

const round = (value: number) => String(Math.round(value * 1000) / 1000);

/**
 * A thread's points as a smooth SVG path: each point a control point, the curve passing through
 * the midpoints between them, so the threads stay round at any size.
 */
export function pathOf(points: readonly number[]): string {
  const count = points.length / 2;
  const at = (i: number) => [points[2 * i] ?? 0, points[2 * i + 1] ?? 0] as const;
  const [x0, y0] = at(0);
  let d = `M${round(x0)} ${round(y0)}`;
  for (let i = 1; i < count - 1; i++) {
    const [x, y] = at(i);
    const [nx, ny] = at(i + 1);
    d += `Q${round(x)} ${round(y)} ${round((x + nx) / 2)} ${round((y + ny) / 2)}`;
  }
  const [xl, yl] = at(count - 1);
  return `${d}L${round(xl)} ${round(yl)}`;
}

/** The mark at rest: each thread's path. */
export const AT_REST: readonly string[] = STROKES.map(pathOf);

/**
 * The highlight at `time` seconds into a play: where it is, and how bright, from
 * 0 (none) to 1. It brightens as it enters the S and fades as it leaves.
 */
export function lightAt(time: number): {
  readonly x: number;
  readonly y: number;
  readonly glow: number;
} {
  const turn = progressAt(time);
  const s = Math.min(1, Math.max(0, turn));
  const i = s * (SAMPLES - 1);
  const low = Math.floor(i);
  const high = Math.min(low + 1, SAMPLES - 1);
  const f = i - low;
  const x = (SPINE.x[low] ?? 0) + ((SPINE.x[high] ?? 0) - (SPINE.x[low] ?? 0)) * f;
  const y = (SPINE.y[low] ?? 0) + ((SPINE.y[high] ?? 0) - (SPINE.y[low] ?? 0)) * f;
  const glow =
    time <= 0 || time >= PLAY ? 0 : smoothstep(Math.min(turn + FADE, 1 + FADE - turn) / FADE);
  return { x, y, glow };
}

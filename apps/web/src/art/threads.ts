/**
 * The cover's threads: ribbons of fine strands that twist, curl and stream away, painted at the
 * screen's own resolution so every line stays sharp, and moved slowly over time.
 *
 * Six ribbons: a brass one that curls once and crosses itself, a narrower mist one, a faint violet
 * one far behind, a slender ray of pale light that threads through the curl, and two waves, one
 * sea-green and one rose, that cross through it, each with a swell travelling along it. Each
 * ribbon is a
 * band of strands along a spine. The band turns about its spine as it goes, so
 * where it turns edge-on its strands draw together into one bright point and open out again;
 * strands on the near side of the turn are brighter and a little heavier than those behind. Where
 * ribbons cross, or one crosses itself, the band in front hides the strands behind it, as a real
 * ribbon would, instead of meshing with them in a bright lattice. Over time the turns roll along
 * the ribbons, the spines sway, the bands breathe, and a soft light runs along the strands. When
 * the threads first appear, each strand is drawn in from its start, with a spark at its tip.
 *
 * Pure geometry and painting: nothing here reads the page, so the same frame can be tested, drawn
 * still or drawn in motion.
 */

export const ART_WIDTH = 2000;
export const ART_HEIGHT = 1000;

type Point = readonly [number, number];
/** A colour along the ribbon, from its left to its right: where, which (`r g b`), how opaque. */
type Stop = readonly [offset: number, rgb: string, alpha: number];

interface RibbonSpec {
  /** The spine's control points after `motion` seconds of movement. */
  readonly spine: (motion: number) => readonly Point[];
  readonly strands: number;
  /** Half the band's width, in drawing units. */
  readonly width: number;
  /** Half-turns of twist from one end to the other. */
  readonly turns: number;
  readonly phase: number;
  /** Seconds for the twist to roll one half-turn along the ribbon. */
  readonly roll: number;
  readonly samples: number;
  readonly opacity: number;
  /** Colour from left to right, with each stop's opacity. */
  readonly colours: readonly Stop[];
  /**
   * A light that runs along the strands now and then: how many seconds it takes to pass, how
   * often it comes, and when it first comes.
   */
  readonly pulse: { readonly travel: number; readonly every: number; readonly after: number };
  /** Seconds before this ribbon starts being drawn in. */
  readonly delay: number;
  /**
   * Where the ribbon crosses itself: the stretch, as shares of its length, that passes in front.
   * The strands behind it are hidden under it rather than seen through it, where their fine
   * lines would cross the front ones in a bright mesh.
   */
  readonly front?: readonly [from: number, to: number];
  /**
   * The stretch of the ribbon drawn here, as shares of its length, when it is drawn in two parts
   * at different depths: the same ribbon listed twice, each part with its own place in the order.
   */
  readonly visible?: readonly [from: number, to: number];
}

const TAU = Math.PI * 2;

/** A slow sine: `amount` at most, once every `period` seconds. */
const wave = (motion: number, period: number, phase: number, amount: number) =>
  amount * Math.sin((TAU * motion) / period + phase);

/** Points around an ellipse, clockwise on screen from angle `from` to `to` (degrees). */
function curl(centre: Point, radii: Point, from: number, to: number, steps: number): Point[] {
  const points: Point[] = [];
  for (let i = 0; i <= steps; i++) {
    const angle = ((from + ((to - from) * i) / steps) * Math.PI) / 180;
    points.push([centre[0] + radii[0] * Math.cos(angle), centre[1] + radii[1] * Math.sin(angle)]);
  }
  return points;
}

/** The unit direction of travel around the same ellipse at `angle` degrees. */
function heading(radii: Point, angle: number): Point {
  const a = (angle * Math.PI) / 180;
  const dx = -radii[0] * Math.sin(a);
  const dy = radii[1] * Math.cos(a);
  const size = Math.hypot(dx, dy) || 1;
  return [dx / size, dy / size];
}

/**
 * The broad brass ribbon comes down from above the words, curls once round beside them, crosses
 * itself and streams away to the right. It joins the curl along its tangent, so the turn stays
 * smooth however the curl sways.
 */
function brassSpine(m: number): Point[] {
  const centre: Point = [440 + wave(m, 17, 0.3, 12), 520 + wave(m, 13, 1.1, 9)];
  const radii: Point = [250 * (1 + wave(m, 19, 2, 0.03)), 260 * (1 + wave(m, 23, 0.6, 0.03))];
  const loop = curl(centre, radii, -40, 262, 10);
  const join = loop[0] ?? centre;
  const way = heading(radii, -40);
  return [
    [170 + wave(m, 21, 0.2, 16), -160],
    [310 + wave(m, 16, 1.7, 12), 10 + wave(m, 18, 0.4, 8)],
    [join[0] - way[0] * 230, join[1] - way[1] * 230],
    ...loop,
    [720 + wave(m, 15, 2.4, 14), 290 + wave(m, 12, 0.9, 12)],
    [1000 + wave(m, 20, 1.3, 16), 420 + wave(m, 14, 2.2, 18)],
    [1300 + wave(m, 17, 0.7, 16), 560 + wave(m, 11, 1.9, 20)],
    [1600 + wave(m, 19, 2.8, 14), 520 + wave(m, 13, 0.1, 20)],
    [1880, 430 + wave(m, 16, 1.4, 16)],
    [2200, 400 + wave(m, 18, 2.6, 12)],
  ];
}

/** The narrow mist ribbon rises from below, passes under the curl and runs on beside the brass. */
function mistSpine(m: number): Point[] {
  return [
    [120, 1150],
    [330 + wave(m, 18, 0.5, 10), 930 + wave(m, 15, 1.2, 8)],
    [560 + wave(m, 16, 2.1, 12), 760 + wave(m, 13, 0.3, 12)],
    [800 + wave(m, 20, 1.4, 14), 580 + wave(m, 17, 2.5, 14)],
    [1040 + wave(m, 14, 0.8, 14), 440 + wave(m, 19, 1.6, 16)],
    [1320 + wave(m, 22, 2.9, 14), 360 + wave(m, 12, 0.2, 14)],
    [1620 + wave(m, 17, 1.1, 12), 360 + wave(m, 15, 2.3, 14)],
    [1900, 420 + wave(m, 21, 0.7, 12)],
    [2200, 480 + wave(m, 16, 1.8, 10)],
  ];
}

/** A faint violet ribbon far behind the others, for depth. */
function echoSpine(m: number): Point[] {
  return [
    [-160, 760],
    [260 + wave(m, 23, 0.9, 12), 640 + wave(m, 19, 2.2, 12)],
    [700 + wave(m, 21, 1.8, 14), 690 + wave(m, 17, 0.4, 14)],
    [1120 + wave(m, 19, 2.7, 16), 800 + wave(m, 23, 1.3, 16)],
    [1520 + wave(m, 25, 0.1, 14), 720 + wave(m, 18, 2.8, 14)],
    [1900, 580 + wave(m, 20, 1.5, 12)],
    [2240, 520],
  ];
}

/**
 * A slender ray of pale light that comes down from the left, threads through the curl, passing
 * behind its far side and in front of its near side, and leaves below. Its path was drawn over
 * the cover on a phone, measured in the drawing's own units and smoothed.
 */
function raySpine(m: number): Point[] {
  return [
    [-200, -30],
    [-44 + wave(m, 19, 0.4, 8), 53 + wave(m, 16, 1.3, 8)],
    [109 + wave(m, 17, 2.2, 10), 178 + wave(m, 21, 0.7, 10)],
    [202 + wave(m, 15, 1.1, 10), 362 + wave(m, 18, 2.6, 10)],
    [351 + wave(m, 20, 0.2, 12), 504 + wave(m, 14, 1.9, 10)],
    [521 + wave(m, 16, 2.9, 12), 624 + wave(m, 19, 0.5, 12)],
    [696 + wave(m, 18, 1.6, 12), 736 + wave(m, 15, 2.4, 12)],
    [837 + wave(m, 21, 0.8, 10), 885 + wave(m, 17, 1.4, 10)],
    [892, 1082],
    [915, 1260],
  ];
}

/**
 * The ray, a third as wide as the brass ribbon's curl and as fine (its half-width is the brass's
 * over the golden ratio squared, and its 8 strands follow the brass's 21 and the mist's 13). Pearl
 * where it comes in, silver-blue where it leaves.
 */
const RAY: RibbonSpec = {
  spine: raySpine,
  strands: 8,
  width: 46,
  turns: 2,
  phase: 0.9,
  roll: 14,
  samples: 170,
  opacity: 1,
  colours: [
    [0, '250 244 232', 0],
    [0.06, '250 244 232', 0.82],
    [0.18, '248 248 250', 1],
    [0.3, '234 240 250', 0.96],
    [0.42, '212 224 246', 0.86],
    [0.5, '198 214 244', 0.56],
    [0.6, '198 214 244', 0],
  ],
  pulse: { travel: 8, every: 21, after: 6.2 },
  delay: 0.5,
};

/** Where the ray is inside the curl, as a share of its length: behind the brass before, in front after. */
export const RAY_THROUGH = 0.44;

/**
 * The two waves were drawn over the cover on a phone, measured in the drawing's own units and
 * smoothed. These are their paths at rest, each from beyond the canvas's edge to beyond another.
 * Inside the curl each is moved a little towards its middle, so that it changes from behind the
 * brass to in front clear of it, and crosses the ray and the other wave only where the order of
 * their parts keeps the same one on top (threads.test.ts checks both, however they sway).
 *
 * The sea-green wave comes in low along the foot at the left, rises behind the curl and up through
 * it, crests across its far side, steps up over the stream leaving it and goes out at the top.
 */
const WAVE_PATH: readonly Point[] = [
  [-240, 840],
  [-20, 836],
  [140, 836],
  [262, 786],
  [355, 670],
  [452, 560],
  [566, 484],
  [716, 488],
  [776, 410],
  [768, 276],
  [860, 204],
  [982, 160],
  [1008, 30],
  [1014, -200],
];

/**
 * The rose wave comes in at the top, sweeps left and down behind the curl's crown into it, leaves
 * over its near side, runs on to the right, steps down and goes out at the right along the foot.
 */
const TIDE_PATH: readonly Point[] = [
  [980, -120],
  [840, -10],
  [700, 35],
  [596, 82],
  [512, 175],
  [472, 294],
  [478, 428],
  [550, 532],
  [674, 584],
  [800, 598],
  [905, 640],
  [928, 756],
  [1015, 806],
  [1140, 810],
  [1400, 812],
  [1800, 800],
];

/** Unit normals of a path at each of its points. */
function normalsOf(path: readonly Point[]): Point[] {
  return path.map((_, j) => {
    const before = path[Math.max(j - 1, 0)] ?? [0, 0];
    const after = path[Math.min(j + 1, path.length - 1)] ?? before;
    const dx = after[0] - before[0];
    const dy = after[1] - before[1];
    const size = Math.hypot(dx, dy) || 1;
    return [-dy / size, dx / size];
  });
}

const WAVE_NORMALS = normalsOf(WAVE_PATH);
const TIDE_NORMALS = normalsOf(TIDE_PATH);

/** How far a wave's swell moves along its path with each point, and its height in drawing units. */
const SWELL = { step: 0.8, height: 16 };

/**
 * A wave's path in motion: a swell that travels along it from where it comes in to where it
 * leaves, once every `period` seconds, strongest in its middle, over a slower sway of its own at
 * each point. Its ends, beyond the canvas, stay put.
 */
function swelling(
  path: readonly Point[],
  normals: readonly Point[],
  m: number,
  period: number,
  phase: number,
): Point[] {
  const last = path.length - 1;
  return path.map(([x, y], j) => {
    if (j === 0 || j === last) return [x, y];
    const [nx, ny] = normals[j] ?? [0, 0];
    const swell =
      SWELL.height *
      Math.sin((Math.PI * j) / last) ** 0.8 *
      Math.sin((TAU * m) / period - SWELL.step * j + phase);
    return [
      x + nx * swell + wave(m, 19 + j, 1.7 * j + phase, 6),
      y + ny * swell + wave(m, 17 + j, 2.3 * j + phase, 6),
    ];
  });
}

/**
 * A wave of sea-green light, a little narrower than the mist and as fine (13 strands): turquoise
 * where it comes in, paling to sea foam as it rises, so it stands apart from the brass it crosses.
 * It passes behind the curl coming in and over it going out.
 */
const WAVE: RibbonSpec = {
  spine: (m) => swelling(WAVE_PATH, WAVE_NORMALS, m, 12, 0),
  strands: 13,
  width: 48,
  turns: 3,
  phase: 1.3,
  roll: 13,
  samples: 190,
  opacity: 0.95,
  colours: [
    [0, '64 196 204', 0],
    [0.04, '72 202 208', 0.7],
    [0.14, '96 212 214', 0.95],
    [0.26, '128 222 220', 0.95],
    [0.36, '160 230 222', 0.9],
    [0.46, '196 238 226', 0.85],
    [0.52, '210 240 228', 0.6],
    [0.6, '210 240 228', 0],
  ],
  pulse: { travel: 9, every: 18, after: 8.4 },
  delay: 0.25,
};

/** Where the wave is inside the curl, as a share of its length: behind the brass before, over it after. */
export const WAVE_THROUGH = 0.4;

/**
 * A wave of rose light, a little narrower again and as fine: coral where it curls into the curl,
 * rose as it leaves, lilac as it runs away to the right; the sea-green wave's warm answer. Like
 * the ray, it passes behind the curl coming in and in front of it going out, and inside the curl
 * it passes under the sea-green wave.
 */
const TIDE: RibbonSpec = {
  spine: (m) => swelling(TIDE_PATH, TIDE_NORMALS, m, 14, 2.1),
  strands: 13,
  width: 40,
  turns: 3,
  phase: 2.2,
  roll: 11,
  samples: 190,
  opacity: 0.92,
  colours: [
    [0, '242 146 136', 0.9],
    [0.24, '242 148 138', 0.95],
    [0.34, '240 162 164', 0.95],
    [0.42, '234 172 192', 0.9],
    [0.5, '222 178 214', 0.85],
    [0.6, '208 180 230', 0.6],
    [0.72, '200 178 232', 0.25],
    [0.8, '200 178 232', 0],
  ],
  pulse: { travel: 9, every: 20, after: 11.3 },
  delay: 0.4,
};

/** Where the rose wave is inside the curl, as a share of its length: behind before, in front after. */
export const TIDE_THROUGH = 0.367;

/** Back to front: each ribbon passes behind the ones listed after it. */
const RIBBONS: readonly RibbonSpec[] = [
  {
    spine: echoSpine,
    strands: 9,
    width: 44,
    turns: 2,
    phase: 2.6,
    roll: 18,
    samples: 130,
    opacity: 0.55,
    colours: [
      [0, '126 120 214', 0],
      [0.25, '126 120 214', 0.45],
      [0.7, '150 132 210', 0.4],
      [1, '150 132 210', 0],
    ],
    pulse: { travel: 14, every: 23, after: 7 },
    delay: 0.6,
  },
  {
    spine: mistSpine,
    strands: 13,
    width: 64,
    turns: 2,
    phase: 1.9,
    roll: 15,
    samples: 160,
    opacity: 0.95,
    colours: [
      [0, '158 224 214', 0.5],
      [0.3, '165 213 207', 0.95],
      [0.62, '154 166 221', 0.75],
      [1, '154 166 221', 0],
    ],
    pulse: { travel: 12, every: 19, after: 4.5 },
    delay: 0.35,
  },
  { ...TIDE, visible: [0, TIDE_THROUGH] },
  { ...WAVE, visible: [0, WAVE_THROUGH] },
  { ...RAY, visible: [0, RAY_THROUGH] },
  {
    spine: brassSpine,
    strands: 21,
    width: 120,
    turns: 3,
    phase: 0.5,
    roll: 12,
    samples: 220,
    opacity: 1,
    colours: [
      [0, '255 241 204', 0.95],
      [0.22, '240 212 154', 1],
      [0.45, '226 168 130', 0.95],
      [0.7, '185 163 217', 0.7],
      [0.88, '143 180 224', 0.35],
      [1, '143 180 224', 0],
    ],
    pulse: { travel: 10, every: 16, after: 2.8 },
    delay: 0,
    // After its curl the ribbon passes over its own way in (which crosses it between about 0.52
    // and 0.63 of its length, as it sways): from just before that crossing to its end.
    front: [0.46, 1],
  },
  { ...TIDE, visible: [TIDE_THROUGH, 1] },
  { ...WAVE, visible: [WAVE_THROUGH, 1] },
  { ...RAY, visible: [RAY_THROUGH, 1] },
];

/** Samples a centripetal Catmull-Rom spline through `points`: smooth, never cusped. */
function spline(points: readonly Point[], steps: number): Point[] {
  const first = points[0];
  const last = points.at(-1);
  if (first === undefined || last === undefined) return [];
  const all = [first, ...points, last];
  const out: Point[] = [];
  const knot = (t: number, a: Point, b: Point) =>
    t + Math.max(Math.hypot(b[0] - a[0], b[1] - a[1]), 1e-6) ** 0.5;
  for (let i = 1; i < all.length - 2; i++) {
    const p0 = all[i - 1] ?? first;
    const p1 = all[i] ?? first;
    const p2 = all[i + 1] ?? last;
    const p3 = all[i + 2] ?? last;
    const t1 = knot(0, p0, p1);
    const t2 = knot(t1, p1, p2);
    const t3 = knot(t2, p2, p3);
    const mix = (a: Point, b: Point, ta: number, tb: number, t: number): Point =>
      tb === ta
        ? a
        : [
            a[0] + ((b[0] - a[0]) * (t - ta)) / (tb - ta),
            a[1] + ((b[1] - a[1]) * (t - ta)) / (tb - ta),
          ];
    for (let step = 0; step < steps; step++) {
      const t = t1 + ((t2 - t1) * step) / steps;
      const a1 = mix(p0, p1, 0, t1, t);
      const a2 = mix(p1, p2, t1, t2, t);
      const a3 = mix(p2, p3, t2, t3, t);
      out.push(mix(mix(a1, a2, 0, t2, t), mix(a2, a3, t1, t3, t), t1, t2, t));
    }
  }
  out.push(last);
  return out;
}

interface Spine {
  readonly x: Float64Array;
  readonly y: Float64Array;
  /** Unit normals. */
  readonly nx: Float64Array;
  readonly ny: Float64Array;
  /** Signed curvature, positive towards the normal, smoothed over a few neighbours. */
  readonly bend: Float64Array;
}

/** How many neighbours on each side the curvature is averaged over. */
const SMOOTHING = 8;

/** `count` points evenly spaced along the line, with normals and curvature. */
function spineOf(line: readonly Point[], count: number): Spine {
  const lengths = [0];
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1] ?? [0, 0];
    const b = line[i] ?? a;
    lengths.push((lengths[i - 1] ?? 0) + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const total = lengths.at(-1) ?? 0;
  const x = new Float64Array(count);
  const y = new Float64Array(count);
  let j = 0;
  for (let i = 0; i < count; i++) {
    const target = (total * i) / (count - 1);
    while (j < line.length - 2 && (lengths[j + 1] ?? total) < target) j++;
    const from = lengths[j] ?? 0;
    const span = (lengths[j + 1] ?? from) - from || 1;
    const f = (target - from) / span;
    const a = line[j] ?? [0, 0];
    const b = line[j + 1] ?? a;
    x[i] = a[0] + (b[0] - a[0]) * f;
    y[i] = a[1] + (b[1] - a[1]) * f;
  }
  const nx = new Float64Array(count);
  const ny = new Float64Array(count);
  const raw = new Float64Array(count);
  for (let i = 0; i < count; i++) {
    const p = Math.max(i - 1, 0);
    const n = Math.min(i + 1, count - 1);
    const dx = (x[n] ?? 0) - (x[p] ?? 0);
    const dy = (y[n] ?? 0) - (y[p] ?? 0);
    const size = Math.hypot(dx, dy) || 1;
    nx[i] = -dy / size;
    ny[i] = dx / size;
    // Curvature from the circle through three neighbouring points.
    const ax = (x[i] ?? 0) - (x[p] ?? 0);
    const ay = (y[i] ?? 0) - (y[p] ?? 0);
    const bx = (x[n] ?? 0) - (x[i] ?? 0);
    const by = (y[n] ?? 0) - (y[i] ?? 0);
    const product = Math.hypot(ax, ay) * Math.hypot(bx, by) * size;
    raw[i] = product === 0 ? 0 : (2 * (ax * by - ay * bx)) / product;
  }
  const bend = new Float64Array(count);
  for (let i = 0; i < count; i++) {
    let sum = 0;
    let n = 0;
    for (let k = Math.max(i - SMOOTHING, 0); k <= Math.min(i + SMOOTHING, count - 1); k++) {
      sum += raw[k] ?? 0;
      n++;
    }
    bend[i] = sum / n;
  }
  return { x, y, nx, ny, bend };
}

const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const easeOut = (t: number) => 1 - (1 - t) ** 3;

/** One strand at one moment: its points, and how near and how lit each point is. */
export interface Strand {
  readonly x: Float64Array;
  readonly y: Float64Array;
  /** 0 at the far side of the ribbon's turn, 1 at the near side. */
  readonly near: Float64Array;
  /** Opacity, before the ribbon's colour. */
  readonly light: Float64Array;
  /** How far each point is drawn in, from 0 (not yet) to 1. */
  readonly drawn: Float64Array;
}

export interface Moment {
  /** Seconds since the threads appeared: drives the drawing-in. Large for a finished drawing. */
  readonly time: number;
  /** Seconds of movement. 0 is the threads at rest. */
  readonly motion: number;
}

/** Seconds the drawing-in takes, including the last strand's delay. */
export const DRAWN_IN = 3.4;

/** Every strand of one ribbon at a moment. */
export function strandsOf(ribbon: RibbonSpec, moment: Moment): Strand[] {
  const { time, motion } = moment;
  const count = ribbon.samples;
  const spine = spineOf(spline(ribbon.spine(motion), 24), count);
  const breathe = 1 + wave(motion, 11, ribbon.phase, 0.05);
  const roll = (Math.PI * motion) / ribbon.roll;
  // A light runs along the strands now and then: where it is, as a share of the ribbon, entering
  // before the start and leaving past the end so it never appears or vanishes at once.
  const since = motion - ribbon.pulse.after;
  const cycle = since < 0 ? Number.NaN : since % ribbon.pulse.every;
  const pulse =
    cycle <= ribbon.pulse.travel ? (cycle / ribbon.pulse.travel) * 1.6 - 0.3 : Number.NaN;
  const strands: Strand[] = [];
  for (let n = 0; n < ribbon.strands; n++) {
    const k = -1 + (2 * n) / (ribbon.strands - 1);
    // The middle strands are drawn first and the edges follow, like a thread being spun.
    const progress = easeOut(clamp((time - ribbon.delay - 0.22 * Math.abs(k)) / 2.4));
    const reach = progress * 1.08;
    const base = ribbon.opacity * (0.42 + 0.58 * (1 - Math.abs(k) ** 1.6));
    const x = new Float64Array(count);
    const y = new Float64Array(count);
    const near = new Float64Array(count);
    const light = new Float64Array(count);
    const drawn = new Float64Array(count);
    for (let i = 0; i < count; i++) {
      const s = i / (count - 1);
      const span = ribbon.width * breathe * (0.32 + 0.68 * Math.sin(Math.PI * s) ** 0.7);
      const angle = ribbon.phase + ribbon.turns * Math.PI * s - roll;
      let offset = k * span * Math.cos(angle);
      // On the inside of a tight bend, strands stop short of its centre instead of folding.
      const bend = spine.bend[i] ?? 0;
      if (offset * bend > 0) {
        const limit = 0.7 / Math.abs(bend);
        offset = Math.sign(offset) * limit * Math.tanh(Math.abs(offset) / limit);
      }
      x[i] = (spine.x[i] ?? 0) + (spine.nx[i] ?? 0) * offset;
      y[i] = (spine.y[i] ?? 0) + (spine.ny[i] ?? 0) * offset;
      const depth = (1 + k * Math.sin(angle)) / 2;
      near[i] = depth;
      // Drawn in from the start, with a soft leading edge and a spark at the tip.
      const ahead = reach - s;
      drawn[i] = clamp(ahead / 0.05);
      const spark = progress < 1 ? 0.9 * Math.exp(-((ahead / 0.012) ** 2)) : 0;
      const glow = Number.isNaN(pulse) ? 0 : 0.55 * Math.exp(-(((s - pulse) / 0.05) ** 2));
      light[i] = (drawn[i] ?? 0) * base * (0.3 + 0.7 * depth) + (spark + glow * depth) * base;
    }
    strands.push({ x, y, near, light, drawn });
  }
  return strands;
}

export interface Canvas {
  /** The canvas's size in device pixels. */
  readonly width: number;
  readonly height: number;
  /** Device pixels to the CSS pixel. */
  readonly density: number;
}

/** Line widths in CSS pixels, from the far side of a turn to the near side. */
const LINE = { far: 0.55, near: 1.35 };
const LIGHT_LEVELS = 24;
/** A ribbon at least this opaque hides what passes behind it completely. */
const COVERING = 0.35;
const WIDTH_LEVELS = 5;

/**
 * Paints every ribbon at a moment, fitted to the canvas's height and kept to its start. Lines keep
 * their width in CSS pixels whatever the canvas's size, so they stay fine on every screen.
 */
export function paintThreads(
  context: CanvasRenderingContext2D,
  canvas: Canvas,
  moment: Moment,
): void {
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.globalCompositeOperation = 'source-over';
  context.globalAlpha = 1;
  context.clearRect(0, 0, canvas.width, canvas.height);
  if (canvas.width === 0 || canvas.height === 0) return;
  const scale = canvas.height / ART_HEIGHT;
  context.setTransform(scale, 0, 0, scale, 0, 0);
  // Light adds up where strands cross or gather, as threads of light would.
  context.globalCompositeOperation = 'lighter';
  // Flat ends, so where one run of a strand meets the next nothing is drawn twice.
  context.lineCap = 'butt';
  context.lineJoin = 'round';
  const unit = canvas.density / scale;

  // Back to front: each ribbon passes behind the ones listed after it.
  const all = RIBBONS.map((ribbon) => strandsOf(ribbon, moment));
  RIBBONS.forEach((ribbon, r) => {
    const strands = all[r] ?? [];
    const gradient = context.createLinearGradient(0, 0, ART_WIDTH, 0);
    const cover = context.createLinearGradient(0, 0, ART_WIDTH, 0);
    for (const [offset, rgb, alpha] of ribbon.colours) {
      gradient.addColorStop(offset, `rgb(${rgb} / ${String(alpha)})`);
      cover.addColorStop(offset, `rgb(0 0 0 / ${String(clamp(alpha / COVERING))})`);
    }
    const last = ribbon.samples - 1;
    // The stretch drawn here, as points along the ribbon.
    const low = Math.round((ribbon.visible?.[0] ?? 0) * last);
    const high = Math.round((ribbon.visible?.[1] ?? 1) * last);
    const shown = (i: number) => i > low && i <= high;
    // The stretch in front, as points along the ribbon: none for a ribbon that doesn't cross
    // itself. The band is outlined in pieces that don't, so none of it is left out where it
    // overlaps itself.
    const first = Math.round((ribbon.front?.[0] ?? 1) * last);
    const end = Math.round((ribbon.front?.[1] ?? 1) * last);
    const pieces: readonly (readonly [from: number, to: number])[] =
      first < end
        ? [
            [low, first],
            [first, end],
          ]
        : [[low, high]];

    // The ribbons drawn before this one pass behind it: wherever it shows, its band hides their
    // strands, and lets them through only where it fades away.
    if (r > 0) {
      context.save();
      context.globalCompositeOperation = 'destination-out';
      // Whole, whatever opacity the last strand was drawn with.
      context.globalAlpha = 1;
      context.fillStyle = cover;
      for (const [from, to] of pieces) {
        context.beginPath();
        outline(context, strands, from, to);
        context.fill();
      }
      context.restore();
    }

    context.strokeStyle = gradient;
    if (first >= end) {
      strokeRuns(context, runsOf(strands, shown), unit);
      return;
    }
    // Where the ribbon crosses itself, the stretch in front is drawn last, and none of its own
    // strands behind it show through.
    const inFront = (i: number) => i > first && i <= end;
    context.save();
    context.beginPath();
    context.rect(-1e5, -1e5, 2e5, 2e5);
    outline(context, strands, first, end);
    context.clip('evenodd');
    strokeRuns(
      context,
      runsOf(strands, (i) => shown(i) && !inFront(i)),
      unit,
    );
    context.restore();
    strokeRuns(
      context,
      runsOf(strands, (i) => shown(i) && inFront(i)),
      unit,
    );
  });
  context.globalAlpha = 1;
  context.globalCompositeOperation = 'source-over';
}

/**
 * Runs of each strand that share a light and a width, drawn together, so a frame takes a few
 * dozen strokes rather than thousands. `include` says which segments (each ending at point `i`)
 * belong to this drawing.
 */
function runsOf(
  strands: readonly Strand[],
  include: (i: number) => boolean,
): Map<number, number[]> {
  const runs = new Map<number, number[]>();
  for (const strand of strands) {
    let key = -1;
    let run: number[] | undefined;
    for (let i = 1; i < strand.x.length; i++) {
      const light = ((strand.light[i - 1] ?? 0) + (strand.light[i] ?? 0)) / 2;
      const level = Math.round(clamp(light) * (LIGHT_LEVELS - 1));
      if (level === 0 || !include(i)) {
        key = -1;
        continue;
      }
      const near = ((strand.near[i - 1] ?? 0) + (strand.near[i] ?? 0)) / 2;
      const width = Math.round(near * (WIDTH_LEVELS - 1));
      const next = width * LIGHT_LEVELS + level;
      if (next !== key || run === undefined) {
        key = next;
        run = runs.get(key);
        if (run === undefined) {
          run = [];
          runs.set(key, run);
        }
        if (run.length > 0) run.push(Number.NaN);
        run.push(strand.x[i - 1] ?? 0, strand.y[i - 1] ?? 0);
      }
      run.push(strand.x[i] ?? 0, strand.y[i] ?? 0);
    }
  }
  return runs;
}

function strokeRuns(
  context: CanvasRenderingContext2D,
  runs: ReadonlyMap<number, readonly number[]>,
  unit: number,
): void {
  for (const [key, run] of runs) {
    const level = key % LIGHT_LEVELS;
    const width = Math.floor(key / LIGHT_LEVELS);
    context.globalAlpha = level / (LIGHT_LEVELS - 1);
    context.lineWidth = (LINE.far + ((LINE.near - LINE.far) * width) / (WIDTH_LEVELS - 1)) * unit;
    context.beginPath();
    trace(context, run);
    context.stroke();
  }
}

/**
 * Adds to the path the outline of a ribbon's band between points `first` and `end`, as far as its
 * strands are drawn in: along its outermost drawn strand on one side and back along the other.
 * Where the band turns edge-on the outline narrows to a point, as the band does.
 */
function outline(
  context: CanvasRenderingContext2D,
  strands: readonly Strand[],
  first: number,
  end: number,
): void {
  const edges: (readonly [i: number, low: Strand, high: Strand])[] = [];
  for (let i = first; i <= end; i++) {
    // The middle strands are drawn in first, so those drawn at a point are a run about the middle.
    const shown = strands.filter((strand) => (strand.drawn[i] ?? 0) >= 0.5);
    const low = shown[0];
    const high = shown.at(-1);
    if (low === undefined || high === undefined) break;
    edges.push([i, low, high]);
  }
  if (edges.length < 2) return;
  edges.forEach(([i, low], n) => {
    const x = low.x[i] ?? 0;
    const y = low.y[i] ?? 0;
    if (n === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  });
  for (let n = edges.length - 1; n >= 0; n--) {
    const edge = edges[n];
    if (edge !== undefined) context.lineTo(edge[2].x[edge[0]] ?? 0, edge[2].y[edge[0]] ?? 0);
  }
  context.closePath();
}

/**
 * Adds runs of points to the path as smooth curves: each point is a control point, and the curve
 * passes through the midpoints between them. A NaN starts a new run.
 */
function trace(context: CanvasRenderingContext2D, run: readonly number[]): void {
  let i = 0;
  while (i < run.length) {
    let end = i;
    while (end < run.length && !Number.isNaN(run[end] ?? Number.NaN)) end += 2;
    const points = (end - i) / 2;
    if (points >= 2) {
      context.moveTo(run[i] ?? 0, run[i + 1] ?? 0);
      for (let p = 1; p < points - 1; p++) {
        const x = run[i + 2 * p] ?? 0;
        const y = run[i + 2 * p + 1] ?? 0;
        const nx = run[i + 2 * p + 2] ?? x;
        const ny = run[i + 2 * p + 3] ?? y;
        context.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2);
      }
      context.lineTo(run[end - 2] ?? 0, run[end - 1] ?? 0);
    }
    i = end + 1;
  }
}

/** Every ribbon's strands at a moment, for tests and tools. */
export function threadsAt(moment: Moment): Strand[][] {
  return RIBBONS.map((ribbon) => strandsOf(ribbon, moment));
}

/** Each ribbon's stretch in front where it crosses itself, if it does, for tests and tools. */
export const FRONTS = RIBBONS.map((ribbon) => ribbon.front ?? null);

/**
 * Seconds of movement after `time` seconds on screen: still at first, then easing into its
 * steady pace, so the threads never jolt into motion.
 */
export function motionAfter(time: number, ease = 2.5): number {
  return time - ease * (1 - Math.exp(-time / ease));
}

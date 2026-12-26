/**
 * Draws the S that starts the SearchUnveil name and writes it to apps/web/src/art/mark.ts and
 * apps/web/public/favicon.svg.
 *
 * The S is one bend of a river seen from above. A river on flat land turns so that its direction
 * swings like a sine along its length (Langbein and Leopold, "River meanders", 1966), and so does
 * the middle line here. Three things make it a letter: a third harmonic rounds the bends, it is
 * widened to the proportions of the name's other letters, and its upper half is a little smaller,
 * because two equal halves look top-heavy. Two more lines run beside the middle one at an even
 * distance. All three are equally wide and end on one level cut.
 *
 * Usage: node scripts/brand/mark.ts
 */
import { writeFileSync } from 'node:fs';

type Point = readonly [number, number];

const SHAPE = {
  /** Direction in degrees where the bends meet, below the line of reading. */
  middle: -18,
  /** How far the direction swings from there. The ends point straight up at -270. */
  swing: 134,
  end: -270,
  /** Share of the third harmonic. */
  round: 0.35,
  widen: 1.15,
  /** Size of the upper half beside the lower one. */
  upper: 0.945,
};

/** Units of the drawing. The S is exactly HEIGHT tall, from the outside of its lines. */
const HEIGHT = 24;
const LINE = 1.5;
const GAP = 0.7;

/** Curves in each half of a line. More would not change a pixel. */
const PIECES = 5;
const STEPS = 4000;

const TOTAL = 3 * LINE + 2 * GAP;
const radians = (degrees: number) => (degrees * Math.PI) / 180;

/** Direction of the river, in degrees, at a phase counted from the middle. */
const direction = (phase: number) =>
  SHAPE.middle -
  SHAPE.swing * (1 - Math.cos(phase) + (SHAPE.round / 3) * (1 - Math.cos(3 * phase)));

/** The phase where the direction has turned to `degrees`. */
function phaseAt(degrees: number): number {
  let low = 0;
  let high = Math.PI;
  for (let i = 0; i < 60; i++) {
    const middle = (low + high) / 2;
    if (direction(middle) > degrees) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
}

/** A place on the middle line with the unit vector along it, in the way of writing. */
interface Place {
  readonly at: Point;
  readonly along: Point;
}

/** From the middle of the S to the end of its lower half. The upper half is this one turned. */
function half(): Place[] {
  const step = phaseAt(SHAPE.end) / STEPS;
  const places: Place[] = [];
  let x = 0;
  let y = 0;
  for (let i = 0; i <= STEPS; i++) {
    const heading = radians(direction(i * step));
    const dx = Math.cos(heading) * SHAPE.widen;
    const dy = -Math.sin(heading);
    const size = Math.hypot(dx, dy);
    places.push({ at: [x, y], along: [dx / size, dy / size] });
    const next = radians(direction((i + 0.5) * step));
    x += Math.cos(next) * SHAPE.widen * step;
    y -= Math.sin(next) * step;
  }
  return places;
}

const lower = half();
const upper = lower
  .map(({ at: [x, y], along }): Place => ({ at: [-x * SHAPE.upper, -y * SHAPE.upper], along }))
  .reverse();

const ys = [...upper, ...lower].map(({ at }) => at[1]);
const scale = (HEIGHT - TOTAL) / (Math.max(...ys) - Math.min(...ys));

/** A stretch of the line `aside` from the middle one, as places on it. */
const beside = (places: readonly Place[], aside: number): Place[] =>
  places.map(({ at: [x, y], along: [dx, dy] }) => ({
    at: [x * scale - dy * aside, y * scale + dx * aside],
    along: [dx, dy],
  }));

const bezier = (a: number, b: number, c: number, d: number, t: number) => {
  const u = 1 - t;
  return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
};

/** How far a point lies from a stretch of a line. */
function distance([x, y]: Point, places: readonly Place[]): number {
  let nearest = Infinity;
  for (const { at, along } of places) {
    const dx = x - at[0];
    const dy = y - at[1];
    // Close to a place the line is straight: what counts is how far aside the point is.
    const ahead = Math.max(0, Math.abs(dx * along[0] + dy * along[1]) - 0.12);
    nearest = Math.min(nearest, Math.hypot(ahead, dx * along[1] - dy * along[0]));
  }
  return nearest;
}

/** The two handles of the cubic curve closest to a stretch of a line, touching it at both ends. */
function fit(places: readonly Place[]): readonly [Point, Point] {
  const first = places[0];
  const last = places.at(-1);
  if (first === undefined || last === undefined) throw new Error('An empty stretch has no curve.');
  const [x0, y0] = first.at;
  const [x3, y3] = last.at;
  const curve = (a: number, b: number) =>
    [
      [x0 + first.along[0] * a, y0 + first.along[1] * a],
      [x3 - last.along[0] * b, y3 - last.along[1] * b],
    ] as const;
  const miss = (a: number, b: number) => {
    const [p, q] = curve(a, b);
    let worst = 0;
    for (let i = 1; i < 16; i++) {
      const x = bezier(x0, p[0], q[0], x3, i / 16);
      const y = bezier(y0, p[1], q[1], y3, i / 16);
      worst = Math.max(worst, distance([x, y], places));
    }
    return worst;
  };
  const chord = Math.hypot(x3 - x0, y3 - y0);
  let a = chord / 3;
  let b = chord / 3;
  for (let step = chord / 12; step > 1e-4; step /= 2) {
    for (let moved = true; moved;) {
      moved = false;
      for (const [da, db] of [
        [step, 0],
        [-step, 0],
        [0, step],
        [0, -step],
        [step, step],
        [-step, -step],
      ] as const) {
        if (miss(a + da, b + db) < miss(a, b) - 1e-9) {
          a += da;
          b += db;
          moved = true;
        }
      }
    }
  }
  if (miss(a, b) > 0.01) throw new Error('The curves leave the line. Use more PIECES.');
  return curve(a, b);
}

const outside = [...beside(upper, TOTAL / 2), ...beside(upper, -TOTAL / 2)]
  .concat(beside(lower, TOTAL / 2), beside(lower, -TOTAL / 2))
  .map(({ at }) => at);
const left = Math.min(...outside.map(([x]) => x));
const top = Math.min(...outside.map(([, y]) => y));
const width = Math.max(...outside.map(([x]) => x)) - left;

const digits = (value: number) => String(Math.round(value * 1000) / 1000);
const place = ([x, y]: Point) => `${digits(x - left)} ${digits(y - top)}`;

function draw(aside: number): string {
  let path = '';
  for (const places of [beside(upper, aside), beside(lower, aside)]) {
    const start = places[0];
    if (start !== undefined && path === '') path = `M${place(start.at)}`;
    const size = STEPS / PIECES;
    for (let i = 0; i < PIECES; i++) {
      // Every twentieth place is enough to compare a curve with, and keeps both ends.
      const stretch = places.slice(i * size, (i + 1) * size + 1).filter((_, n) => n % 20 === 0);
      const end = stretch.at(-1);
      if (end === undefined) continue;
      const [p, q] = fit(stretch);
      path += `C${place(p)} ${place(q)} ${place(end.at)}`;
    }
  }
  return path;
}

const lines = [-(LINE + GAP), 0, LINE + GAP].map(draw);

writeFileSync(
  new URL('../../apps/web/src/art/mark.ts', import.meta.url),
  `/** Made by scripts/brand/mark.ts: change the drawing there, not here. */

/** The S fills this box: its lines touch all four sides. */
export const MARK_WIDTH = ${digits(width)};
export const MARK_HEIGHT = ${digits(HEIGHT)};

/** Width of each line. The gaps between them are ${digits(GAP)} wide. */
export const MARK_LINE = ${digits(LINE)};

/** The three lines of the S, each from its upper end to its lower end. */
export const MARK_LINES = [
${lines.map((line) => `  '${line}',`).join('\n')}
] as const;
`,
);

/** On a tab the S stands in a dark tile, so that it shows on a light tab too. */
const TILE = 64;
const SIZE = 44;
const zoom = SIZE / HEIGHT;
writeFileSync(
  new URL('../../apps/web/public/favicon.svg', import.meta.url),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${digits(TILE)} ${digits(TILE)}">
  <title>SearchUnveil</title>
  <!-- Below 28 pixels the lines would run together: the same S as a single stroke. -->
  <style>
    .one { display: none }
    @media (max-width: 28px) {
      .one { display: inline }
      .three { display: none }
    }
  </style>
  <rect width="${digits(TILE)}" height="${digits(TILE)}" rx="14" fill="#060b13"/>
  <g transform="translate(${digits((TILE - width * zoom) / 2)} ${digits((TILE - SIZE) / 2)}) scale(${digits(zoom)})" fill="none" stroke="#f3d39a">
    <path class="one" stroke-width="${digits(TOTAL * 0.86)}" d="${lines[1] ?? ''}"/>
    <g class="three" stroke-width="${digits(LINE)}">
${lines.map((line) => `      <path d="${line}"/>`).join('\n')}
    </g>
  </g>
</svg>
`,
);

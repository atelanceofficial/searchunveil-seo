/** Pure calculations behind the chart of positions, kept apart so they can be tested directly. */

/** Turns a value into a place between `from` and `to`, with even steps for even ratios. */
export function logScale(
  [low, high]: readonly [number, number],
  [from, to]: readonly [number, number],
): (value: number) => number {
  const span = Math.log(high / low);
  return (value) =>
    from + (to - from) * Math.min(1, Math.max(0, Math.log(value / low) / (span || 1)));
}

const POSITIONS = [1, 2, 3, 5, 10, 20, 50, 100] as const;

/** Position 1 down to the search furthest away; the second page always shows. */
export function positionAxis(positions: readonly number[]): {
  readonly end: number;
  readonly ticks: readonly number[];
} {
  const end = Math.max(20, ...positions);
  return { end, ticks: POSITIONS.filter((tick) => tick <= end) };
}

/** Leaves out the ticks whose names would touch: the first page and both ends come first. */
export function readableTicks(
  ticks: readonly number[],
  at: (tick: number) => number,
  widthOf: (tick: number) => number,
): readonly number[] {
  const kept: number[] = [];
  for (const tick of new Set([10, 1, ...ticks.slice(-1), 3, 20, ...ticks])) {
    const free = kept.every(
      (other) => Math.abs(at(other) - at(tick)) >= (widthOf(other) + widthOf(tick)) / 2 + 8,
    );
    if (ticks.includes(tick) && free) kept.push(tick);
  }
  return kept.sort((a, b) => a - b);
}

export interface Dot {
  readonly index: number;
  readonly x: number;
  readonly y: number;
  readonly r: number;
}

/** A search on its way into the stream: it has a place from left to right, but no height yet. */
export interface Pebble {
  readonly index: number;
  readonly x: number;
  /** How often it was seen, compared with the search seen most: from 0 to 1. */
  readonly share: number;
  /** What stands out lies on a bank, everything else in the middle. */
  readonly bank: 'upper' | 'middle' | 'lower';
  /** Of two on the same bank, the one with more weight lies further out. */
  readonly weight: number;
}

/** Between two circles there is always this much of the ground, in pixels. */
const GAP = 1.4;
/** Smallest circle: a dot that can still be seen, however rare its search. */
export const MIN_RADIUS = 2.2;

/**
 * Lays every search beside the others, like pebbles in a stream: each keeps its place from left to
 * right, none covers another, and the area of a circle stands for how often its search was seen.
 * The largest lie in the middle. A stream too high for its room gets smaller circles.
 */
export function layStream(
  pebbles: readonly Pebble[],
  { largest, room }: { readonly largest: number; readonly room: number },
): { readonly dots: readonly Dot[]; readonly top: number; readonly bottom: number } {
  for (let size = 1, tries = 1; ; tries++) {
    const least = MIN_RADIUS * Math.max(0.7, size);
    const dots = settle(
      pebbles.map((pebble) => ({
        ...pebble,
        r: Math.max(least, largest * size * Math.sqrt(pebble.share)),
      })),
    );
    const top = Math.min(...dots.map((dot) => dot.y - dot.r));
    const bottom = Math.max(...dots.map((dot) => dot.y + dot.r));
    const fit = room / (bottom - top);
    if (fit >= 1) return { dots, top, bottom };
    // Hundreds of searches at one position do not fit in any size. Only they may overlap.
    if (tries === 5) {
      return {
        dots: dots.map((dot) => ({ ...dot, y: dot.y * fit })),
        top: top * fit,
        bottom: bottom * fit,
      };
    }
    size *= 0.97 * Math.max(0.5, Math.sqrt(fit));
  }
}

/** Gives every circle the free height closest to the middle, or the outermost one on its bank. */
function settle(circles: readonly (Pebble & { readonly r: number })[]): readonly Dot[] {
  const settled: Dot[] = [];
  const order = [...circles].sort((a, b) => {
    if (a.bank === 'middle' || b.bank === 'middle')
      return Number(a.bank !== 'middle') - Number(b.bank !== 'middle') || b.r - a.r;
    return a.weight - b.weight;
  });
  for (const { index, x, r, bank } of order) {
    /** Heights that the circles beside this one leave no room for, from … to …. */
    const taken: [number, number][] = [];
    for (const other of settled) {
      const apart = other.r + r + GAP;
      const across = Math.abs(other.x - x);
      if (across >= apart) continue;
      const half = Math.sqrt(apart * apart - across * across);
      taken.push([other.y - half, other.y + half]);
    }
    settled.push({ index, x, r, y: heightOn(bank, taken) });
  }
  return settled;
}

function heightOn(bank: Pebble['bank'], taken: [number, number][]): number {
  if (bank === 'upper') return Math.min(0, ...taken.map(([from]) => from));
  if (bank === 'lower') return Math.max(0, ...taken.map(([, to]) => to));
  // Heights taken without a gap between them end where there is room again.
  let run: [number, number] = [-Infinity, -Infinity];
  for (const [from, to] of taken.sort((a, b) => a[0] - b[0])) {
    if (from < run[1]) run[1] = Math.max(run[1], to);
    else if (run[0] < 0 && run[1] > 0) break;
    else run = [from, to];
  }
  const [above, below] = run;
  if (above >= 0 || below <= 0) return 0;
  return below < -above ? below : above;
}

/** The dot whose edge is closest to a point, if it is within `reach`. */
export function nearestDot(
  dots: readonly Dot[],
  x: number,
  y: number,
  reach: number,
): number | null {
  let nearest: number | null = null;
  let least = reach;
  for (const dot of dots) {
    const distance = Math.hypot(dot.x - x, dot.y - y);
    // Inside several circles, the one with the closest centre is meant: usually the small one.
    const away = distance <= dot.r ? distance / dot.r - 1 : distance - dot.r;
    if (away <= least) {
      nearest = dot.index;
      least = away;
    }
  }
  return nearest;
}

export interface Box {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

const apart = (a: Box, b: Box) =>
  a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top;

/** Where the name of a search is written. */
export interface Name {
  readonly index: number;
  readonly box: Box;
  /** Joins the name to its circle where something keeps them apart. */
  readonly line: { readonly x: number; readonly from: number; readonly to: number } | null;
}

/** Free ground between a name and its dot, and between two names. */
const AIR = 7;

/** Places for a name around its dot, best first. Not all of them lie inside the chart. */
function around({ x, y, r }: Dot, width: number, height: number, area: Box): readonly Box[] {
  const at = (left: number, top: number): Box => ({
    left,
    right: left + width,
    top,
    bottom: top + height,
  });
  const over = y - r - AIR / 2 - height;
  const under = y + r + AIR / 2;
  const middle = Math.max(area.left, Math.min(area.right - width, x - width / 2));
  return [
    at(x + r + AIR, y - height / 2),
    at(x - r - AIR - width, y - height / 2),
    at(middle, over),
    at(middle, under),
    // In line with one side of the dot, where its middle leaves no room.
    at(x - r, over),
    at(x + r - width, over),
    at(x - r, under),
    at(x + r - width, under),
  ];
}

const inside = (box: Box, area: Box) =>
  box.left >= area.left &&
  box.right <= area.right &&
  box.top >= area.top &&
  box.bottom <= area.bottom;

/**
 * Finds room beside, above or below each dot for its name. A name that would touch another one,
 * any dot, or a reserved box is left out: the table and the tooltip have it too.
 */
export function placeLabels(
  wanted: readonly { readonly dot: Dot; readonly width: number }[],
  dots: readonly Dot[],
  area: Box,
  reserved: readonly Box[],
  height: number,
): readonly Name[] {
  const taken = [...reserved];
  const names: Name[] = [];
  for (const { dot, width } of wanted) {
    const box = around(dot, width, height, area).find(
      (spot) =>
        inside(spot, area) &&
        taken.every((other) => apart(spot, other)) &&
        dots.every((other) => other.index === dot.index || clear(spot, other)),
    );
    if (box === undefined) continue;
    names.push({ index: dot.index, box, line: null });
    // Names side by side read as one, so each keeps some space around it.
    taken.push({ ...box, left: box.left - AIR, right: box.right + AIR });
  }
  return names;
}

/** The ground the names have, below the stream. */
export interface Bank {
  readonly width: number;
  /** Height of a line of text. */
  readonly line: number;
  /** The most names there may be. */
  readonly most: number;
  /** The end of the first page: a name crosses its line only below this height. */
  readonly page: { readonly x: number; readonly end: number };
}

/** Free ground between two names above each other. */
const LEADING = 4;
/** How much closer to its circle a name has to come to stand beside its line and not under it. */
const BESIDE = 14;
/** How much further down a name goes before it closes the way of one that is still to come. */
const IN_THE_WAY = 60;

/**
 * Writes names under the stream like those of places on a map: each as close to its circle as the
 * circles and names around it allow. The searches come in order of importance; one is left out if
 * the way down from its circle is closed.
 */
export function nameBank(
  wanted: readonly { readonly dot: Dot; readonly width: number }[],
  dots: readonly Dot[],
  bank: Bank,
): readonly Name[] {
  let names: readonly Name[] = [];
  let chosen: typeof wanted = [];
  for (const next of wanted) {
    if (names.length === bank.most) break;
    // From right to left, so that a line can pass the names already there on their left.
    const order = [...chosen, next].sort((a, b) => b.dot.x - a.dot.x);
    const all: Name[] = [];
    for (const [i, { dot, width }] of order.entries()) {
      const ways = order.slice(i + 1).map((later) => later.dot.x);
      const name = nameUnder(dot, width, dots, all, ways, bank);
      if (name === null) break;
      all.push(name);
    }
    if (all.length < order.length) continue;
    names = all;
    chosen = order;
  }
  return names;
}

function nameUnder(
  dot: Dot,
  width: number,
  dots: readonly Dot[],
  names: readonly Name[],
  ways: readonly number[],
  { width: right, line: height, page }: Bank,
): Name | null {
  let best: Name | null = null;
  let least = Infinity;
  for (const side of [0, -0.4, 0.4, -0.7, 0.7]) {
    // A line can leave a large circle beside its middle, where the way down is open.
    const x = dot.x + side * dot.r;
    const from = dot.y + Math.sqrt(1 - side * side) * dot.r;
    if (dots.some((other) => other.y > dot.y && Math.abs(other.x - x) < other.r + 3)) continue;
    // The middle of the name under the line, or one of its ends.
    for (const start of [x - width / 2, x - 1, x + 1 - width]) {
      const left = Math.max(0, Math.min(right - width, start));
      const across = (from: number, to: number) => left < to && left + width > from;
      let top = across(page.x - AIR, page.x + AIR) ? page.end : -Infinity;
      for (const other of dots) {
        const away = Math.max(left - other.x, other.x - left - width, 0);
        const reach = other.r + (other.index === dot.index ? AIR : AIR + 2);
        if (away < reach) top = Math.max(top, other.y + Math.sqrt(reach * reach - away * away));
      }
      for (const { box, line } of names) {
        const passed = line !== null && across(line.x - AIR, line.x + AIR);
        if (passed || across(box.left - AIR, box.right + AIR))
          top = Math.max(top, box.bottom + LEADING);
      }
      const closed = names.some(
        ({ box }) => x > box.left - AIR && x < box.right + AIR && box.top < top,
      );
      const cost =
        top +
        (start === x - width / 2 ? 0 : BESIDE) +
        (ways.some((way) => across(way - AIR, way + AIR)) ? IN_THE_WAY : 0);
      if (closed || cost >= least || top === Infinity) continue;
      least = cost;
      best = {
        index: dot.index,
        box: { left, right: left + width, top, bottom: top + height },
        line: top - from < AIR + 5 ? null : { x, from: from + 4, to: top - 1 },
      };
    }
  }
  return best;
}

/** Whether two boxes share some of the chart. */
export const overlap = (a: Box, b: Box) => !apart(a, b);

/** Whether a circle is far enough from a name that nobody takes the name for its own. */
const clear = (box: Box, dot: Dot) => distance(box, dot) >= dot.r + 9;

/** From the middle of a dot to the nearest edge of a box; nothing if it lies inside. */
function distance(box: Box, { x, y }: Dot): number {
  const dx = x - Math.min(box.right, Math.max(box.left, x));
  const dy = y - Math.min(box.bottom, Math.max(box.top, y));
  return Math.hypot(dx, dy);
}

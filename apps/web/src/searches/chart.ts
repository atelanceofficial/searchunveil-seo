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

const POSITIONS = [1, 3, 10, 20, 50, 100] as const;

/** Position 1 down to the first tick that holds every search; the second page always shows. */
export function positionAxis(positions: readonly number[]): {
  readonly end: number;
  readonly ticks: readonly number[];
} {
  const last = Math.max(1, ...positions);
  const end = POSITIONS.find((tick) => tick >= 20 && tick >= last) ?? last;
  return { end, ticks: POSITIONS.filter((tick) => tick <= end) };
}

/** Leaves out the ticks whose names would touch: the first page and both ends come first. */
export function readableTicks(
  ticks: readonly number[],
  at: (tick: number) => number,
  widthOf: (tick: number) => number,
): readonly number[] {
  const kept: number[] = [];
  for (const tick of new Set([10, 1, ...ticks.slice(-1), ...ticks])) {
    const free = kept.every(
      (other) => Math.abs(at(other) - at(tick)) >= (widthOf(other) + widthOf(tick)) / 2 + 8,
    );
    if (ticks.includes(tick) && free) kept.push(tick);
  }
  return kept.sort((a, b) => a - b);
}

/** Round numbers of impressions, the fewest that still give the eye at least three lines. */
export function impressionAxis(impressions: readonly number[]): {
  readonly domain: readonly [number, number];
  readonly ticks: readonly number[];
} {
  // Air for the largest circles and their names; also when all values are the same.
  const low = Math.min(...impressions) / 1.35;
  const high = Math.max(...impressions) * 1.9;
  const within = (steps: readonly number[]) => {
    const ticks: number[] = [];
    for (let unit = 1; unit <= high; unit *= 10) {
      ticks.push(...steps.map((step) => step * unit).filter((tick) => tick >= low && tick <= high));
    }
    return ticks;
  };
  const choices = [[1], [1, 3], [1, 2, 5]].map(within);
  return { domain: [low, high], ticks: choices.find((c) => c.length >= 3) ?? choices[2] ?? [] };
}

/** Smallest circle: easy to see, whatever its clicks. */
export const MIN_RADIUS = 4;

/** Radius of a circle whose area stands for clicks. */
export function radiusScale(most: number, largest: number): (clicks: number) => number {
  return (clicks) => Math.max(MIN_RADIUS, largest * Math.sqrt(clicks / Math.max(1, most)));
}

export interface Dot {
  readonly index: number;
  readonly x: number;
  readonly y: number;
  readonly r: number;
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

export interface Label {
  readonly index: number;
  /** Where the text starts, and its middle. */
  readonly x: number;
  readonly y: number;
  readonly box: Box;
}

/** Places for a name around its dot, best first. Not all of them lie inside the chart. */
function around(
  { x, y, r }: Dot,
  width: number,
  height: number,
  area: Box,
  beside: number,
  above: number,
): readonly Box[] {
  const at = (left: number, top: number): Box => ({
    left,
    right: left + width,
    top,
    bottom: top + height,
  });
  const over = y - r - above - height;
  const under = y + r + above;
  const middle = Math.max(area.left, Math.min(area.right - width, x - width / 2));
  return [
    at(x + r + beside, y - height / 2),
    at(x - r - beside - width, y - height / 2),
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

/** Dots a name would cover, or stand so close to that it could be taken for theirs. */
const crowded = (box: Box, own: Dot, dots: readonly Dot[]) =>
  dots.filter((other) => other.index !== own.index && !clear(box, other)).length;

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
): readonly Label[] {
  const taken = [...reserved];
  const labels: Label[] = [];
  const gap = 7;
  for (const { dot, width } of wanted) {
    const box = around(dot, width, height, area, gap, gap / 2).find(
      (spot) =>
        inside(spot, area) &&
        taken.every((other) => apart(spot, other)) &&
        crowded(spot, dot, dots) === 0,
    );
    if (box === undefined) continue;
    labels.push({ index: dot.index, x: box.left, y: (box.top + box.bottom) / 2, box });
    // Names side by side read as one, so each keeps some space around it.
    taken.push({ ...box, left: box.left - gap, right: box.right + gap });
  }
  return labels;
}

/** Room for the name of the chosen dot, clear of its ring. Where all is full, it covers least. */
export function placeChosen(
  dot: Dot,
  width: number,
  dots: readonly Dot[],
  area: Box,
  reserved: readonly Box[],
  height: number,
): Box {
  const spots = around(dot, width, height, area, 12, 10);
  // Hiding a dot is worse than standing close to it.
  const hidden = (box: Box) =>
    dots.filter((other) => other.index !== dot.index && distance(box, other) < other.r).length;
  const cost = (box: Box) =>
    crowded(box, dot, dots) +
    4 * hidden(box) +
    reserved.filter((other) => !apart(box, other)).length;
  const [first, ...rest] = spots.filter((box) => inside(box, area));
  if (first !== undefined) {
    return rest.reduce((best, box) => (cost(box) < cost(best) ? box : best), first);
  }
  const left = Math.max(area.left, Math.min(area.right - width, dot.x - width / 2));
  return { left, right: left + width, top: area.top, bottom: area.top + height };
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

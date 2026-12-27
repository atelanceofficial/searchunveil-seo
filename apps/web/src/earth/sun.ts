const RADIAN = Math.PI / 180;

/** Brings an angle in degrees between -180 and 180. */
export function wrapDegrees(angle: number): number {
  return ((((angle + 180) % 360) + 360) % 360) - 180;
}

export interface Spot {
  readonly latitude: number;
  readonly longitude: number;
}

/**
 * The place where the sun stands straight overhead at this moment. Accurate to a small part of a
 * degree for this century (U.S. Naval Observatory, approximate solar coordinates).
 */
export function sunAt(date: Date): Spot {
  const days = (date.getTime() - Date.UTC(2000, 0, 1, 12)) / 86_400_000;
  const anomaly = (357.529 + 0.98560028 * days) * RADIAN;
  const mean = 280.459 + 0.98564736 * days;
  const along = (mean + 1.915 * Math.sin(anomaly) + 0.02 * Math.sin(2 * anomaly)) * RADIAN;
  const slant = (23.439 - 0.00000036 * days) * RADIAN;
  const ascension = Math.atan2(Math.cos(slant) * Math.sin(along), Math.cos(along)) / RADIAN;
  const turned = 280.46061837 + 360.98564736629 * days;
  return {
    latitude: Math.asin(Math.sin(slant) * Math.sin(along)) / RADIAN,
    longitude: wrapDegrees(ascension - turned),
  };
}

/** How far to the side of the sun the reader looks from: enough shade to give the globe depth. */
const NEAREST = 34;
const FARTHEST = 56;

/**
 * Where to look from first: as near to the reader's own part of the world as daylight allows, so
 * most of the visible side is lit whatever the hour. The time zone is a good enough guess at
 * the longitude, and nothing is asked or sent.
 */
export function firstLook(date: Date, minutesFromUtc = -date.getTimezoneOffset()): Spot {
  const sun = sunAt(date).longitude;
  const away = wrapDegrees(minutesFromUtc / 4 - sun);
  const side = away < 0 ? -1 : 1;
  const offset = side * Math.min(FARTHEST, Math.max(NEAREST, Math.abs(away)));
  return { latitude: 18, longitude: wrapDegrees(sun + offset) };
}

/** The still picture the page opens with, and the state the live globe starts from. */
export const POSTER: { readonly over: Spot; readonly sun: Spot } = {
  over: { latitude: 22, longitude: 27 },
  sun: { latitude: 4, longitude: 74 },
};

/** Share of the picture's half that the globe fills; the rest leaves room for its air. */
export const FILL = 0.965;

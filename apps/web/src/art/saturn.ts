/**
 * Two translucent light fields over the photographs, in the original camera frame.
 * Solve each ray once. The limb, polar shadow and the reflected sunlight stay still.
 */
type Context = CanvasRenderingContext2D;
const tau = 2 * Math.PI;
const columns = 512;
const rows = 192;
const smooth = (n: number) => {
  const k = Math.max(0, Math.min(1, n));
  return k * k * (3 - 2 * k);
};
const pitch = 0.398;
const sp = Math.sin(pitch),
  cp = Math.cos(pitch);

// The disc and the two canvases share the source coordinates in saturn.css.
// The ice canvas follows a slightly tilted ring plane, 9 px below the centre.
const equatorialRadius = 239.5;
const polarRadius = 218;
const ringOffset = 9;
const tilt = Math.tan((0.4 * Math.PI) / 180);
const innerRing = 0.53;
const ringMajor = 544,
  ringMinor = 142.4;
const orbitRadius = (x: number, y: number) => Math.hypot(x / ringMajor, y / ringMinor);

/** Periods are compressed for display. The shorter inner orbits obey Kepler's third law. */
export const ringPeriod = (radius: number) => 318 * radius ** 1.5;
export const cloudPeriod = (latitude: number) =>
  236 / (1 + 0.052 * Math.exp(-((latitude * 4.7) ** 2)) + 0.009 * Math.sin(latitude * 27));

export function cloudRay(x: number, y: number) {
  const depth = 1 - x * x - y * y;
  if (depth <= 0) return null;
  // Follow the near arc instead of cutting the moving surface at one height.
  const u = x * equatorialRadius;
  const v = y * polarRadius - ringOffset + u * tilt;
  const radius = v > 0 ? orbitRadius(u, v) : 0;
  if (radius >= innerRing && radius <= 1) return null;
  const exposure = radius > 1 ? 0.42 * smooth(12 * (radius - 1)) : smooth(9 * (innerRing - radius));
  const z = Math.sqrt(depth);
  const s = z * sp - y * cp;
  const latitude = Math.asin(Math.max(-1, Math.min(1, s)));
  return {
    angle: Math.atan2(x, z * cp + y * sp),
    row: (latitude + Math.PI / 2 - pitch) / (Math.PI - pitch),
    weight: smooth(5 * depth) * exposure * smooth(4 * (Math.PI / 2 - latitude)),
    period: cloudPeriod(latitude),
  };
}

/** Pixel positions relative to the ring plane in Cassini's 2766 × 1364 mosaic. */
export function ringRay(x: number, y: number) {
  const radius = orbitRadius(x, y);
  if (radius < innerRing || radius > 1) return null;
  const discY = (y - x * tilt + ringOffset) / polarRadius;
  if (y < 0 && (x / equatorialRadius) ** 2 + discY ** 2 < 1) return null;
  return {
    angle: Math.atan2(x / ringMajor, y / ringMinor),
    row: (radius - innerRing) / (1 - innerRing),
    weight: smooth((radius - innerRing) * 24) * smooth((1 - radius) * 95),
    period: ringPeriod(radius),
  };
}

// Cylindrical, periodic value noise. Features join seamlessly across longitude zero.
function relief(rings: boolean) {
  let seed = rings ? 503 : 2001;
  const grain = Float32Array.from(
    { length: 16384 },
    () => (2 * (seed = (seed * 16807) % 2147483647)) / 2147483647 - 1,
  );
  const noise = (t: number, y: number, n: number) => {
    const x = t * n,
      i = Math.floor(x),
      j = Math.floor(y);
    const u = smooth(x - i),
      v = smooth(y - j);
    const stripe = (k: number) => {
      const row = (k & 127) * 128;
      const a = grain[row + (i & (n - 1))] ?? 0,
        b = grain[row + ((i + 1) & (n - 1))] ?? 0;
      return a + (b - a) * u;
    };
    return stripe(j) * (1 - v) + stripe(j + 1) * v;
  };
  const field = new Float32Array(columns * rows);
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < columns; i++) {
      const t = i / columns;
      if (rings) {
        // Narrow ribbons of ice alternate with broad, translucent shadow.
        const veil = noise(t, j * 0.023, 16);
        const flakes = noise(t, j * 0.43, 64) + 0.55 * noise(t, j * 0.92, 128);
        field[j * columns + i] =
          0.23 * veil + 0.094 * flakes + 0.23 * Math.max(0, veil + 0.52 * flakes - 0.45);
      } else {
        // Smaller eddies travel in the same direction as the belt carrying them.
        const curl = noise(t, j * 0.048, 8) + 0.44 * noise(t, j * 0.112, 16);
        const v = j + 1.73 * curl;
        const wisps =
          noise(t, v * 0.42, 16) + 0.64 * noise(t, v * 0.85, 32) + 0.38 * noise(t, v * 1.2, 64);
        field[j * columns + i] = 0.173 * wisps + 0.075 * noise(t, j * 0.2, 8);
      }
    }
  }
  return field;
}

const maps = new Map<boolean, Float32Array>();
function projectedLight(c: Context, rings: boolean) {
  const { width, height } = c.canvas;
  const field = maps.get(rings) ?? relief(rings);
  maps.set(rings, field);
  const image = c.createImageData(width, height);
  const pixels = image.data;
  // Each active ray retains its output index, latitude/radius row, longitude,
  // velocity, opacity, and the fractional distance to the next row.
  const stride = 6;
  const lookup = new Float32Array(width * height * stride);
  let count = 0;
  for (let j = 0; j < height; j++) {
    const y = (2 * j + 1) / height - 1;
    for (let i = 0; i < width; i++) {
      const x = (2 * i + 1) / width - 1;
      const ray = rings ? ringRay(x * 564, y * 152) : cloudRay(x, y);
      if (!ray?.weight) continue;
      lookup[count++] = (j * width + i) * 4;
      const v = Math.max(0, Math.min(1, ray.row)) * (rows - 1);
      const lower = Math.min(rows - 2, Math.floor(v));
      lookup[count++] = lower * columns;
      lookup[count++] = (ray.angle * columns) / tau;
      lookup[count++] = columns / ray.period;
      lookup[count++] = ray.weight * (rings ? 144 : 189);
      lookup[count++] = v - lower;
    }
  }
  return (seconds: number) => {
    for (let k = 0; k < count; k += stride) {
      const p = lookup[k] ?? 0,
        row = lookup[k + 1] ?? 0;
      const x = (lookup[k + 2] ?? 0) - seconds * (lookup[k + 3] ?? 0);
      const ix = Math.floor(x);
      const left = row + (ix & (columns - 1)),
        right = row + ((ix + 1) & (columns - 1));
      const fy = lookup[k + 5] ?? 0;
      const a = (field[left] ?? 0) * (1 - fy) + (field[left + columns] ?? 0) * fy;
      const b = (field[right] ?? 0) * (1 - fy) + (field[right + columns] ?? 0) * fy;
      const value = a + (x - ix) * (b - a);
      pixels[p] = value > 0 ? 255 : 36;
      pixels[p + 1] = value > 0 ? 241 : 26;
      pixels[p + 2] = value > 0 ? 207 : 39;
      pixels[p + 3] = Math.abs(value) * (lookup[k + 4] ?? 0);
    }
    c.putImageData(image, 0, 0);
  };
}

/** Allocate only while the footer is in view and movement is allowed. */
export function saturnLight(surface: HTMLCanvasElement, ice: HTMLCanvasElement) {
  const clouds = surface.getContext('2d'),
    rings = ice.getContext('2d');
  if (!clouds || !rings) return null;
  const density = Math.min(2, window.devicePixelRatio || 1);
  surface.width = Math.min(416, Math.ceil(surface.clientWidth * density));
  surface.height = Math.round((surface.width * polarRadius) / equatorialRadius);
  ice.width = Math.min(948, Math.ceil(ice.clientWidth * density));
  ice.height = Math.round((ice.width * 304) / 1128);
  if (!surface.height || !ice.height) return null;
  const gas = projectedLight(clouds, false);
  const orbit = projectedLight(rings, true);
  return (seconds: number) => {
    gas(seconds);
    orbit(seconds);
  };
}

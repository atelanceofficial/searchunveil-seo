import { paintBudget } from './paint-budget.ts';
import smallDay from './earth/blue-marble-small.webp';
import smallNight from './earth/black-marble-small.webp';
import smallClouds from './earth/clouds-small.webp';
import { links } from './routes.ts';
import blue from './earth/blue-marble.webp';
import black from './earth/black-marble.webp';
import weather from './earth/clouds.webp';

type Context = CanvasRenderingContext2D;
interface Maps {
  surface: Uint8ClampedArray;
  clouds: Uint8Array;
}
const W = 2048;
const H = W / 2;
const TAU = 2 * Math.PI;
const DEG = TAU / 360;
const R = 215;
const pitch = 29 * DEG,
  roll = -14 * DEG;
const SUN = -2.49;
const clamp = (n: number) => Math.max(0, Math.min(1, n));

/** Texture sources and credits are in earth/credits.txt. Nothing is loaded from third parties. */
async function readMaps(): Promise<Maps> {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Canvas unavailable');
  const maps =
    import.meta.env.MODE !== 'standalone' && window.matchMedia('(max-width: 53rem)').matches
      ? [smallDay, smallNight, smallClouds]
      : [blue, black, weather];
  const textures = await Promise.all(
    maps.map(async (url) => {
      const image = new Image();
      image.src = url;
      await image.decode();
      return image;
    }),
  );
  const pixels = (index: number) => {
    const image = textures[index];
    if (!image) throw new Error('Missing map');
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(image, 0, 0, W, H);
    return ctx.getImageData(0, 0, W, H).data;
  };
  const checkpoint = paintBudget();
  const surface = pixels(0);
  await checkpoint();
  const lights = pixels(1);
  await checkpoint();
  const cloudMap = pixels(2);
  const clouds = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) {
    if ((i & 65535) === 0) await checkpoint();
    const p = i * 4;
    // Separate city lights from the much dimmer land and moonlit ice.
    surface[p + 3] = Math.max(0, (lights[p] ?? 0) - 19) * 2.2;
    clouds[i] = cloudMap[p] ?? 0;
  }
  return { surface, clouds };
}

// Reuse the decoded maps when navigating or pausing. Only the visible globe keeps its ray table.
let atlas: Promise<Maps> | undefined;
function smooth(value: number) {
  const v = clamp(value);
  return v * v * (3 - 2 * v);
}

/**
 * Orthographic camera looking slightly north of the equator. For a stable camera and sun,
 * solve the ray/sphere intersections, lighting and atmospheric scattering once per resize.
 * A turn changes only longitude, so frames need no trigonometry in the pixel loop.
 */
async function makeSphere(size: number, signal: AbortSignal) {
  const disk = document.createElement('canvas');
  disk.width = disk.height = size;
  const context = disk.getContext('2d');
  if (!context) throw new Error('Canvas unavailable');
  const frame = context.createImageData(size, size);
  const data = frame.data;
  const stride = 8;
  const rays = new Float32Array(size * size * stride);

  const cp = Math.cos(pitch),
    sp = Math.sin(pitch),
    cr = Math.cos(roll),
    sr = Math.sin(roll);
  const checkpoint = paintBudget(signal);
  for (let j = 0; j < size; j++) {
    if (j % 8 === 0) await checkpoint();
    const y = (2 * j + 1) / size - 1;
    for (let i = 0; i < size; i++) {
      const x = (2 * i + 1) / size - 1;
      const z2 = 1 - x * x - y * y;
      if (z2 <= 0) continue;
      const z = Math.sqrt(z2);
      const u = x * cr + y * sr;
      const v = -x * sr + y * cr;
      const latitude = Math.asin(z * sp - v * cp);
      const longitude = Math.atan2(u, z * cp + v * sp);
      const mu = x * Math.cos(SUN) + y * Math.sin(SUN) + z * -0.17;
      const daylight = smooth((mu + 0.26) * 2.25);
      const diffuse = Math.sqrt(Math.max(mu, 0));
      const edge = 1 - z;
      const haze = (0.04 + 0.96 * daylight) * (0.046 + 0.38 * edge ** 2 + 0.69 * edge ** 7);
      const p = j * size + i;
      data[p * 4 + 3] = Math.min(255, z2 * size * 80);
      const k = p * stride;
      rays[k] = (0.5 + longitude / TAU) * W;
      rays[k + 1] = Math.min(H - 1, Math.max(0, Math.floor((0.5 - latitude / Math.PI) * H))) * W;
      rays[k + 2] = 0.12 + daylight * (0.35 + 0.64 * diffuse);
      rays[k + 3] = (1 - smooth((mu + 0.23) * 2.6)) * (1 - 0.65 * edge ** 3);
      rays[k + 4] = haze;
      rays[k + 5] = 0.135 + daylight * (0.38 + 0.54 * diffuse);
      rays[k + 6] = 0.7 * Math.max(0, (mu + z) / 1.52) ** 54;
      rays[k + 7] = Math.exp(-(((mu + 0.02) * 6) ** 2));
    }
  }
  return async (
    { surface, clouds }: Maps,
    seconds: number,
    longitude: number,
    current: () => boolean,
  ) => {
    const step = paintBudget();
    const offset = W * (longitude / 360);
    const drift = offset - W * (0.012 + seconds * 0.00042);
    for (let j = 0; j < size; j++) {
      if (j % 16 === 0) {
        await step();
        if (!current()) return;
      }
      const y = (2 * j + 1) / size - 1;
      const pad = Math.floor(size * 0.5 * (1 - Math.sqrt(1 - y * y)));
      for (let p = j * size + pad, end = (j + 1) * size - pad; p < end; p++) {
        const k = p * stride;
        const lon = rays[k] ?? 0;
        const row = rays[k + 1] ?? 0;
        const tx = lon + offset,
          floorX = Math.floor(tx),
          f = tx - floorX;
        const a = (row + (floorX & (W - 1))) * 4,
          b = (row + ((floorX + 1) & (W - 1))) * 4;
        const tc = lon + drift,
          floorC = Math.floor(tc),
          t = tc - floorC;
        // Subpixel movement preserves the light from a single city as it crosses the frame.
        const cloud =
          ((clouds[row + (floorC & (W - 1))] ?? 0) * (1 - t) +
            (clouds[row + ((floorC + 1) & (W - 1))] ?? 0) * t) /
          255;
        const r = (surface[a] ?? 0) * (1 - f) + (surface[b] ?? 0) * f;
        const g = (surface[a + 1] ?? 0) * (1 - f) + (surface[b + 1] ?? 0) * f;
        const blue = (surface[a + 2] ?? 0) * (1 - f) + (surface[b + 2] ?? 0) * f;
        const city =
          ((surface[a + 3] ?? 0) * (1 - f) + (surface[b + 3] ?? 0) * f) *
          (rays[k + 3] ?? 0) *
          (1 - 0.41 * cloud);
        const land = (rays[k + 2] ?? 0) * (1 - 0.85 * cloud);
        const haze = (rays[k + 4] ?? 0) * 255;
        const sky = cloud * (rays[k + 5] ?? 0) * 255;
        const specular = (rays[k + 6] ?? 0) * clamp((blue - r) * 0.04) * (1 - cloud) * 150;
        const dusk = rays[k + 7] ?? 0;
        const out = p * 4;
        data[out] = 3 + land * r + haze * 0.36 + sky + specular + city * 1.46 + 12 * dusk;
        data[out + 1] =
          7 + land * (g + 9) + haze * 0.84 + sky * 1.02 + specular + city * 0.9 + 5 * dusk;
        data[out + 2] =
          17 + land * (blue * 1.08 + 12) + haze * 1.12 + sky * 1.09 + specular + city * 0.42;
      }
    }
    context.putImageData(frame, 0, 0);
    return disk;
  };
}

function glow(c: Context, x: number, y: number, r: number, colour: string, strength: number) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  for (const [p, m] of [
    [0, 1],
    [0.28, 0.39],
    [0.62, 0.085],
    [1, 0],
  ] as const)
    g.addColorStop(p, `rgba(${colour},${m * strength})`);
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}

/** A fine brass scale fades into the sky on each side of the globe. One tick
 * represents one degree. Draw it on the cached layer, never over a city. */
function limbScale(c: Context) {
  c.save();
  const gold = c.createLinearGradient(0, -R * 0.97, 0, R * 0.97);
  gold.addColorStop(0, '#ffe6bf00');
  gold.addColorStop(0.25, '#ffe5bc6b');
  gold.addColorStop(0.55, '#ffdab564');
  gold.addColorStop(0.9, '#ffdfbb25');
  gold.addColorStop(1, '#ffdfbb00');
  c.strokeStyle = gold;
  c.lineWidth = 0.54;
  const r = R + 27;
  c.beginPath();
  c.arc(0, 0, r, 0, TAU);
  c.stroke();
  for (let degree = 0; degree < 360; degree++) {
    if (Math.abs(Math.sin(degree * DEG)) > 0.88) continue;
    const major = degree % 10 === 0;
    const length = major ? 6.5 : degree % 5 === 0 ? 4 : 1.95;
    const x = Math.cos(degree * DEG),
      y = Math.sin(degree * DEG);
    c.beginPath();
    c.globalAlpha = major ? 1 : 0.7;
    c.moveTo((r + 2) * x, (r + 2) * y);
    c.lineTo((r + 2 + length) * x, (r + 2 + length) * y);
    c.stroke();
  }
  c.restore();
}

function space(c: Context) {
  glow(c, -105, -90, 345, '43,114,169', 0.185);
  const air = c.createRadialGradient(0, 0, R - 1, 0, 0, R + 75);
  air.addColorStop(0, '#caeeff');
  air.addColorStop(0.038, '#56b9edb8');
  air.addColorStop(0.16, '#317fb155');
  air.addColorStop(0.54, '#22609f18');
  air.addColorStop(1, '#12378200');
  c.save();
  c.beginPath();
  c.arc(0, 0, R + 75, 0, TAU);
  c.fillStyle = air;
  c.fill();
  c.restore();
  const scatter = c.createLinearGradient(-R, -R * 0.5, R, R * 0.5);
  scatter.addColorStop(0, '#fff');
  scatter.addColorStop(0.4, '#fffd');
  scatter.addColorStop(0.74, '#fff6');
  scatter.addColorStop(1, '#fff3');
  c.save();
  c.globalCompositeOperation = 'destination-in';
  c.fillStyle = scatter;
  c.fillRect(-600, -300, 1200, 600);
  c.restore();
  glow(c, R * Math.cos(SUN), R * Math.sin(SUN), 175, '255,162,68', 0.56);
}

// A warm sun peeks over the limb. The penumbra is wide and the core only a few pixels.
function sunrise(c: Context) {
  c.save();
  c.translate(R * Math.cos(SUN), R * Math.sin(SUN));
  c.globalCompositeOperation = 'lighter';
  // High clouds scatter light near sunrise.
  glow(c, 0, 0, 175, '255,184,92', 0.23);
  glow(c, 0, 0, 91, '234,148,74', 0.42);
  glow(c, 0, 0, 38, '255,185,109', 0.77);
  glow(c, 0, 0, 13, '255,240,193', 0.94);
  c.rotate(-0.03);
  c.scale(1.91, 0.021);
  glow(c, 0, 0, 109, '255,215,160', 0.41);
  c.restore();
}

export async function globeRenderer(
  ctx: Context,
  width: number,
  height: number,
  signal: AbortSignal,
) {
  // Projection does not need pixels. Prepare it during the network wait, then
  // present the entire scene together over the pre-rendered first frame.
  const scale = Math.min(width / 550, height / 500);
  const [maps, sphere] = await Promise.all([
    (atlas ??= readMaps().catch((error: unknown) => {
      atlas = undefined;
      throw error;
    })),
    makeSphere(Math.min(720, Math.ceil(R * 2 * scale)), signal),
  ]);
  signal.throwIfAborted();
  const sky = document.createElement('canvas');
  sky.width = width;
  sky.height = height;
  const bg = sky.getContext('2d');
  if (!bg) throw new Error('Canvas unavailable');
  bg.setTransform(scale, 0, 0, scale, width / 2, height / 2);
  space(bg);
  limbScale(bg);
  return async (time: number, rotation: number, connections: boolean, current: () => boolean) => {
    const longitude = 14 - time * 1.05 - rotation;
    const body = await sphere(maps, time, longitude, current);
    if (!body || !current()) return;
    // Keep the last complete disk on screen, including across an orientation change.
    if (ctx.canvas.width !== width || ctx.canvas.height !== height) {
      ctx.canvas.width = width;
      ctx.canvas.height = height;
    }
    ctx.resetTransform();
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(sky, 0, 0);
    ctx.setTransform(scale, 0, 0, scale, width / 2, height / 2);
    ctx.drawImage(body, -R, -R, 2 * R, 2 * R);
    if (connections) links(ctx, time, longitude, R, pitch, roll);
    sunrise(ctx);
  };
}

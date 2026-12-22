import { paintBudget } from './paint-budget.ts';

/** The sky is fixed relative to the globe and drawn once at each size. */
function sequence(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}
const fade = (n: number) => {
  const t = Math.max(0, Math.min(1, n));
  return t * t * (3 - 2 * t);
};
const falloff = (x: number) => 1 / (1 + x * x);

function interstellarCloud() {
  const random = sequence(718);
  const grain = Float32Array.from({ length: 65536 }, () => 2 * random() - 1);
  function noise(x: number, y: number) {
    const i = Math.floor(x),
      j = Math.floor(y);
    const u = fade(x - i),
      v = fade(y - j);
    const index = (i + (j << 8)) & 65535;
    const a = grain[index] ?? 0,
      b = grain[(index + 1) & 65535] ?? 0;
    const c = grain[(index + 256) & 65535] ?? 0,
      d = grain[(index + 257) & 65535] ?? 0;
    return (a + u * (b - a)) * (1 - v) + (c + u * (d - c)) * v;
  }

  // Rotate each octave to keep the lattice from showing through the fine dust lanes.
  return (x: number, y: number) => {
    let n = 0,
      strength = 0.65;
    for (let i = 0; i < 6; i++) {
      n += strength * noise(x, y);
      const u = x * 1.68 + y * 1.24;
      y = y * 1.68 - x * 1.24;
      x = u;
      strength *= 0.59;
    }
    return n;
  };
}

function glint(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  const halo = ctx.createRadialGradient(x, y, 0, x, y, size);
  halo.addColorStop(0, 'rgba(255,255,255,0.85)');
  halo.addColorStop(0.18, 'rgba(194,222,255,0.28)');
  halo.addColorStop(0.5, 'rgba(127,188,255,0.06)');
  halo.addColorStop(1, 'rgba(89,165,251,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(x - size, y - size, size * 2, size * 2);
}

/** Full-bleed backing layer. All coordinates are CSS pixels on the caller's scaled context. */
export async function paintSky(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  planetX: number,
  planetY: number,
  radius: number,
  signal: AbortSignal,
  ratio: number,
): Promise<void> {
  if (width <= 0 || height <= 0 || radius <= 0) return;
  const cloud = interstellarCloud();
  const stacked = planetY > height * 0.56;
  const right = planetX < width * 0.45 ? -1 : 1;
  const exposure = (u: number, v: number) => {
    const side = stacked ? fade((v - 0.405) * 5.5) : fade(((u - 0.5) * right + 0.25) * 2.8);
    return (0.105 + 0.895 * side) * fade(Math.min(v, 1 - v) * 6.3);
  };
  // Smooth dust at a bounded resolution, then pinpoint stars at device resolution.
  const field = document.createElement('canvas');
  const step = Math.max(1.1, Math.sqrt((width * height) / 228000));
  const w = (field.width = Math.ceil(width / step)),
    h = (field.height = Math.ceil(height / step));
  const low = field.getContext('2d');
  if (!low) return;
  const layer = low.createImageData(w, h);
  const pixels = layer.data;
  const checkpoint = paintBudget(signal);
  for (let j = 0; j < h; j++) {
    if (j % 8 === 0) await checkpoint();
    const v = (j + 0.5) / h,
      y = (v * height - planetY) / radius;
    for (let i = 0; i < w; i++) {
      const u = (i + 0.5) / w,
        x = ((u * width - planetX) * right) / radius;
      const p = (j * w + i) * 4;
      const strength = exposure(u, v);
      pixels[p + 3] = 255;
      if (strength < 0.033) {
        pixels[p] = 7;
        pixels[p + 1] = 11;
        pixels[p + 2] = 16;
        continue;
      }
      const along = x * 0.93 - y * 0.37,
        cross = x * 0.37 + y * 0.93;
      const shape = cloud(along * 2.6 + 10, cross * 3.2 + 37);
      const d = cross + 0.055 + 0.31 * shape;
      const dust = cloud(along * 6.3 + 50, d * 11 + 50);
      // Fold a finer layer over the cold filaments. Part of that dust is
      // in front of the luminous gas, so its densest lanes absorb the sky.
      const tendril = cloud(along * 9.1 + 0.44 * dust, d * 15.8 + 2.2 * dust + 38);
      const ridge = falloff(9 * (d + 0.17 * dust - 0.046 * tendril));
      const lane = falloff(d * 3.1);
      const mist = Math.max(0.02, 0.67 + 0.43 * shape + 0.68 * dust + 0.23 * tendril);
      const veil = 0.8 * falloff(1.38 * cross) * mist;
      const blue = falloff(x * 0.62) * falloff(y * 0.58);
      const amber = falloff((x * right + 0.93) * 2.25) * falloff((y + 0.58) * 3.15) * mist;
      const column = (lane + 0.41 * ridge) * mist * mist;
      const light = column / (1 + 0.28 * column);
      const cluster =
        ridge * Math.max(0, dust + 0.55 * tendril) * falloff((Math.abs(along) - 1.31) * 2);
      const transmission = 1 - 0.63 * fade(-0.72 * shape - 0.69 * dust + 0.47 * tendril + 0.18);
      const quiet = stacked ? 1 : 0.22 + 0.78 * fade(1.8 + x * 0.87);
      const power = strength * transmission * quiet;
      pixels[p] = 5 + power * (3 * blue + 9 * veil + 45 * light + 89 * amber + 52 * cluster);
      pixels[p + 1] = 10 + power * (11 * blue + 19 * veil + 76 * light + 53 * amber + 57 * cluster);
      pixels[p + 2] =
        18 + power * (20 * blue + 29 * veil + 106 * light + 32 * amber + 44 * cluster);
    }
  }
  await checkpoint();
  low.putImageData(layer, 0, 0);
  // Resizing a canvas erases it. Keep the previous sky until the new one is ready.
  ctx.canvas.width = Math.round(width * ratio);
  ctx.canvas.height = Math.round(height * ratio);
  ctx.scale(ratio, ratio);
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(field, 0, 0, width, height);
  ctx.globalCompositeOperation = 'lighter';
  const random = sequence(512);
  for (let n = 0; n < (width * height) / 116; n++) {
    const u = random(),
      v = random(),
      px = u * width,
      py = v * height;
    const cross = ((px - planetX) * right * 0.37 + (py - planetY) * 0.93) / radius;
    const visible = exposure(u, v);
    const value = random() ** 9;
    const hue = random();
    const density = random();
    if (visible < 0.025 || density > 0.37 + 0.53 * falloff((cross + 0.08) * 4.3)) continue;
    ctx.globalAlpha = visible * (0.38 + 0.56 * value);
    if (visible > 0.55 && value > 0.89)
      glint(ctx, px, py, 3 + Math.pow((value - 0.89) / 0.11, 4) * 8);
    ctx.fillStyle = hue < 0.17 ? '#ffd299' : hue < 0.55 ? '#a3c9ff' : '#e1efff';
    ctx.beginPath();
    ctx.arc(px, py, 0.34 + value * 0.58, 0, Math.PI * 2);
    ctx.fill();
  }
  // Fine, unresolved stars cluster along the galactic plane rather than uniformly.
  ctx.fillStyle = '#c2e5ff';
  for (let n = 0; n < (width * height) / 78; n++) {
    const u = random(),
      x = ((u * width - planetX) * right) / radius;
    const y = (random() + random() + random() - 1.5) * 0.65 - 0.38 * x - 0.1;
    const py = y * radius + planetY;
    const brightness = random() ** 4;
    if (py < 0 || py > height) continue;
    const light = exposure(u, py / height);
    if (light < 0.06) continue;
    ctx.globalAlpha = light * (0.1 + brightness * 0.45);
    ctx.fillRect(u * width, py, 0.5, 0.5);
  }
  ctx.restore();
}

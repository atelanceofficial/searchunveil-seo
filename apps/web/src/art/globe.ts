import rows from './land.json';

/**
 * A tilted orthographic globe. Land is sampled at nearly equal distances on the sphere
 * from Natural Earth scanlines (scripts/brand/land.py). All the routes are illustrative.
 * No network, external texture, WebGL context or location permission is needed.
 */
const TAU = Math.PI * 2;
const DEG = TAU / 360;
const RADIUS = 205;
const TILT = 23 * DEG;
const ROLL = -12 * DEG;
const ct = Math.cos(TILT),
  st = Math.sin(TILT);
const cr = Math.cos(ROLL),
  sr = Math.sin(ROLL);
type Vector = readonly [number, number, number];
type Context = CanvasRenderingContext2D;

function randomSequence() {
  let seed = 93;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

function unit(longitude: number, latitude: number): Vector {
  const r = Math.cos(latitude * DEG);
  return [Math.sin(longitude * DEG) * r, Math.sin(latitude * DEG), Math.cos(longitude * DEG) * r];
}

function atlas() {
  const next = randomSequence();
  const points: number[] = [];
  for (const row of rows) {
    const lat = row[0] ?? 0;
    const pitch = 360 / Math.round(450 * Math.cos(lat * DEG));
    for (let i = 1; i < row.length; i += 2) {
      const lo = row[i] ?? 0,
        hi = row[i + 1] ?? 0;
      for (let j = Math.ceil(lo / pitch); j * pitch < hi; j++) {
        points.push(...unit(j * pitch, lat), next());
      }
    }
  }
  return new Float32Array(points);
}

// Fixed routes join points on the globe, lifted along a great circle.
function route(a: Vector, b: Vector, height: number) {
  return Array.from({ length: 81 }, (_, i): Vector => {
    const t = i / 80;
    const x = a[0] * (1 - t) + b[0] * t,
      y = a[1] * (1 - t) + b[1] * t,
      z = a[2] * (1 - t) + b[2] * t;
    const r = (1 + height * 4 * t * (1 - t)) / Math.hypot(x, y, z);
    return [x * r, y * r, z * r];
  });
}

const london = unit(-0.1, 51.5),
  istanbul = unit(29, 41),
  newYork = unit(-74, 40.7),
  lagos = unit(3.4, 6.5);
const dubai = unit(55.3, 25.2),
  mumbai = unit(72.9, 19),
  cape = unit(18.4, -33.9),
  saoPaulo = unit(-46.6, -23.5);
const tokyo = unit(139.7, 35.7),
  oslo = unit(10.8, 59.9),
  singapore = unit(103.8, 1.3);
const routes = [
  route(newYork, london, 0.29),
  route(london, istanbul, 0.12),
  route(london, lagos, 0.15),
  route(istanbul, dubai, 0.1),
  route(istanbul, mumbai, 0.21),
  route(dubai, cape, 0.25),
  route(lagos, saoPaulo, 0.22),
  route(lagos, cape, 0.12),
  route(oslo, tokyo, 0.32),
  route(saoPaulo, newYork, 0.28),
  route(mumbai, singapore, 0.12),
  route(dubai, lagos, 0.17),
];
const hubs = [newYork, london, istanbul, lagos, dubai, mumbai, cape, saoPaulo, oslo, singapore];

function glow(ctx: Context, x: number, y: number, r: number, color: string, strength: number) {
  const halo = ctx.createRadialGradient(x, y, 0, x, y, r);
  halo.addColorStop(0, `rgba(${color},${strength})`);
  halo.addColorStop(0.28, `rgba(${color},${strength * 0.34})`);
  halo.addColorStop(1, `rgba(${color},0)`);
  ctx.fillStyle = halo;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

function dot(ctx: Context, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

function star(ctx: Context, x: number, y: number, r: number) {
  glow(ctx, x, y, r * 14, '255,166,64', 0.46);
  glow(ctx, x, y, r * 5, '255,193,107', 0.86);
  ctx.fillStyle = '#fff7d6';
  dot(ctx, x, y, r);
  ctx.fillStyle = '#fff0c899';
  ctx.fillRect(x - r * 5, y - 0.25, r * 10, 0.5);
  ctx.fillRect(x - 0.25, y - r * 4, 0.5, r * 8);
}

const orbits = [
  { angle: -0.32, w: 363, h: 91 },
  { angle: -0.39, w: 344, h: 88 },
  { angle: 0.47, w: 302, h: 100 },
  { angle: -0.9, w: 265, h: 174 },
];

function rings(ctx: Context, time: number, front: boolean) {
  orbits.forEach(({ angle, w, h }, i) => {
    ctx.save();
    ctx.rotate(angle);
    const from = front ? 0 : Math.PI;
    const lane = ctx.createLinearGradient(-w, 0, w, 0);
    lane.addColorStop(0, '#b5834920');
    lane.addColorStop(0.23, '#ffd18580');
    lane.addColorStop(0.47, '#c9874680');
    lane.addColorStop(0.75, '#ffe4ad');
    lane.addColorStop(1, '#cb93502a');
    ctx.strokeStyle = lane;
    ctx.globalAlpha = i === 0 ? 0.93 : i === 1 ? 0.45 : 0.32;
    ctx.lineWidth = i === 0 ? 0.95 : 0.72;
    ctx.beginPath();
    ctx.ellipse(0, 0, w, h, 0, from, from + Math.PI);
    ctx.stroke();
    // Trailing specks along the path lend the closer orbit some depth.
    const a = (0.89 + i * 1.57 + time * (0.16 + i * 0.028)) % TAU;
    if (a >= from && a < from + Math.PI) {
      for (let n = 1; n <= 32; n++) {
        const p = a - 0.012 * n;
        if (p < from) break;
        ctx.globalAlpha = (1 - n / 33) * 0.8;
        ctx.lineWidth = 1.7 - n * 0.04;
        ctx.strokeStyle = '#ffe3a6';
        ctx.beginPath();
        ctx.ellipse(0, 0, w, h, 0, p, p + 0.013);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      star(ctx, Math.cos(a) * w, Math.sin(a) * h, i === 0 ? 2.85 : 1.65);
    }
    ctx.restore();
  });
}

function night(ctx: Context) {
  const random = randomSequence();
  glow(ctx, 0, 0, 334, '177,118,45', 0.21);
  glow(ctx, -118, -123, 180, '255,171,70', 0.16);
  for (let i = 0; i < 1240; i++) {
    const x = (random() - 0.5) * 835,
      y = (random() - 0.5) * 530;
    const s = random();
    ctx.fillStyle = `rgba(255,221,165,${s * 0.69})`;
    dot(ctx, x, y, 0.15 + s ** 5 * 0.85);
  }
  for (const [x, y] of [
    [-268, -106],
    [230, -152],
    [245, 89],
    [-153, 179],
    [-323, 68],
    [99, -223],
  ] as const) {
    star(ctx, x, y, 0.95);
  }
}

function sphere(ctx: Context) {
  const body = ctx.createRadialGradient(-115, -171, 6, 33, 34, 259);
  body.addColorStop(0, '#674734');
  body.addColorStop(0.25, '#2d251e');
  body.addColorStop(0.52, '#131820');
  body.addColorStop(0.85, '#070c14');
  body.addColorStop(1, '#151311');
  ctx.fillStyle = body;
  dot(ctx, 0, 0, RADIUS);
  const rim = ctx.createRadialGradient(0, 0, 151, 0, 0, RADIUS);
  rim.addColorStop(0, '#d4973b00');
  rim.addColorStop(0.77, '#f7b64617');
  rim.addColorStop(0.95, '#ffbd6044');
  rim.addColorStop(1, '#ffdf9c99');
  ctx.fillStyle = rim;
  dot(ctx, 0, 0, RADIUS);
  const edge = ctx.createLinearGradient(-98, -183, 90, 184);
  edge.addColorStop(0, '#fff0b4');
  edge.addColorStop(0.34, '#ffcf8588');
  edge.addColorStop(1, '#ecaf6f55');
  ctx.strokeStyle = edge;
  ctx.lineWidth = 1.05;
  ctx.stroke();
}

const tones = [
  '#665435',
  '#836637',
  '#997345',
  '#b68446',
  '#d39e5b',
  '#eeb66e',
  '#ffce80',
  '#ffda94',
  '#ffe2a9',
  '#ffebbf',
  '#fff5d6',
];
const grid: Vector[][] = [];
for (let lat = -75; lat <= 75; lat += 15)
  grid.push(Array.from({ length: 121 }, (_, i) => unit(i * 3, lat)));
for (let lon = 0; lon < 360; lon += 15)
  grid.push(Array.from({ length: 61 }, (_, i) => unit(lon, i * 3 - 90)));

export function globeRenderer(ctx: Context) {
  const land = atlas();
  const sky = document.createElement('canvas');
  const background = sky.getContext('2d');
  // Cache the star field at the device's pixel density. Repaint it only after resize.
  return (time: number) => {
    const { width, height } = ctx.canvas;
    if (!width || !height) return;
    const scale = Math.min(width / 550, height / 500);
    const place = (c: Context) => {
      c.setTransform(scale, 0, 0, scale, width / 2, height / 2);
    };
    ctx.resetTransform();
    ctx.clearRect(0, 0, width, height);
    if (background !== null) {
      if (sky.width !== width || sky.height !== height) {
        sky.width = width;
        sky.height = height;
        place(background);
        night(background);
      }
      ctx.drawImage(sky, 0, 0);
    }
    place(ctx);
    rings(ctx, time, false);
    sphere(ctx);
    ctx.save();
    ctx.rotate(ROLL);
    const turn = DEG * (17 + 19 * Math.sin(time / 13));
    const c = Math.cos(turn),
      s = Math.sin(turn);
    function project([x, y, z]: Vector): Vector {
      const depth = x * s + z * c;
      return [(x * c - z * s) * RADIUS, (depth * st - y * ct) * RADIUS, depth * ct + y * st];
    }
    function line(points: Vector[]) {
      ctx.beginPath();
      let drawing = false;
      for (const point of points) {
        const [x, y, z] = project(point);
        if (z < 0 && x * x + y * y < RADIUS * RADIUS) {
          drawing = false;
          continue;
        }
        if (drawing) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
        drawing = true;
      }
      ctx.stroke();
    }
    ctx.strokeStyle = '#fbd8953d';
    ctx.lineWidth = 0.58;
    grid.forEach(line);
    // Batch the small circles by illumination, avoiding a style switch per dot.
    const paths = tones.map(() => new Path2D());
    for (let i = 0; i < land.length; i += 4) {
      const x = land[i] ?? 0,
        y = land[i + 1] ?? 0,
        z = land[i + 2] ?? 0;
      const depth = x * s + z * c,
        near = depth * ct + y * st;
      if (near <= 0) continue;
      const u = x * c - z * s,
        v = depth * st - y * ct;
      const noise = land[i + 3] ?? 0;
      const light = 0.32 * near - 0.4 * u - 0.59 * v + 0.42 * noise;
      const index = Math.min(tones.length - 1, Math.max(0, Math.floor(3.4 + light * 5.7)));
      const r = (0.84 + noise * 0.43) * (0.57 + 0.43 * near);
      const path = paths[index];
      path?.moveTo(u * RADIUS + r, v * RADIUS);
      path?.arc(u * RADIUS, v * RADIUS, r, 0, TAU);
    }
    paths.forEach((p, i) => {
      ctx.fillStyle = tones[i] ?? '#ffc870';
      ctx.fill(p);
    });
    ctx.lineWidth = 0.86;
    routes.forEach((points, i) => {
      ctx.strokeStyle = i % 3 === 2 ? '#ffd89683' : '#ffe4b0c9';
      line(points);
      const point = points[Math.floor(((time * 0.12 + i * 0.137) % 1) * 80)];
      if (!point) return;
      const [x, y, z] = project(point);
      if (z > 0 || x * x + y * y > RADIUS * RADIUS) star(ctx, x, y, 1.16);
    });
    ctx.restore();
    rings(ctx, time, true);
    hubs.forEach((hub, i) => {
      const [u, v, z] = project(hub);
      if (z <= 0) return;
      const x = cr * u - sr * v,
        y = sr * u + cr * v;
      const pulse = (time * 0.45 + i * 0.45) % 1;
      ctx.strokeStyle = `rgba(255,210,125,${0.75 * (1 - pulse)})`;
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.arc(x, y, 5 + 12 * pulse, 0, TAU);
      ctx.stroke();
      star(ctx, x, y, 2.3 + 0.45 * Math.cos(pulse * TAU));
    });
    star(ctx, -119, -167, 2.5);
  };
}

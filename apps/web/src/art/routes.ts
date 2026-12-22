/** Illustrative connections only. The coordinates are fixed, never taken from analytics. */
type Point = readonly [number, number, number];
type Context = CanvasRenderingContext2D;
const radians = Math.PI / 180;
const cycle = 2 * Math.PI;

function place(lat: number, lon: number): Point {
  const h = Math.cos(lat * radians);
  return [h * Math.sin(lon * radians), Math.sin(lat * radians), h * Math.cos(lon * radians)];
}

const london = place(51.5, -0.13),
  istanbul = place(41, 29),
  dubai = place(25, 55.3);
const cape = place(-33.9, 18.4),
  lagos = place(6.5, 3.4),
  madrid = place(40.4, -3.7);
const boston = place(42.36, -71),
  sanFrancisco = place(37.77, -122.42),
  mexico = place(19.4, -99.1);
const saoPaulo = place(-23.6, -46.6),
  santiago = place(-33.45, -70.67),
  chicago = place(41.9, -87.6);
const singapore = place(1.3, 103.8),
  sydney = place(-33.87, 151.2),
  tokyo = place(35.68, 139.65);
const delhi = place(28.6, 77.2),
  seoul = place(37.57, 126.98),
  honolulu = place(21.31, -157.86);

// Equal angular intervals keep a packet at the same ground speed over an entire arc.
const steps = 80;
const clamp = (value: number) => Math.min(1, Math.max(0, value));

export function connect(a: Point, b: Point, height: number) {
  const span = Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const sin = Math.sin(span);
  const lift = Math.min(height, span * 0.165);
  const arc = Array.from({ length: steps + 1 }, (_, i): Point => {
    const t = i / steps;
    const k = (1 + 4 * lift * t * (1 - t)) / sin;
    const u = Math.sin((1 - t) * span) * k,
      v = Math.sin(t * span) * k;
    return [u * a[0] + v * b[0], u * a[1] + v * b[1], u * a[2] + v * b[2]];
  });
  return { arc, span };
}

// Stagger long over-water links and short local transfers. The arcs across
// the Atlantic and the Indian Ocean remain open, with no paired loops over Africa.
const routes = [
  connect(london, boston, 0.17),
  connect(istanbul, london, 0.09),
  connect(dubai, istanbul, 0.075),
  connect(madrid, saoPaulo, 0.18),
  connect(lagos, dubai, 0.15),
  connect(cape, singapore, 0.21),
  connect(delhi, istanbul, 0.16),
  connect(dubai, singapore, 0.12),
  connect(sanFrancisco, boston, 0.13),
  connect(santiago, saoPaulo, 0.07),
  connect(chicago, istanbul, 0.205),
  connect(mexico, boston, 0.095),
  connect(chicago, mexico, 0.08),
  connect(sanFrancisco, mexico, 0.08),
  connect(mexico, santiago, 0.14),
  connect(singapore, tokyo, 0.135),
  connect(sydney, seoul, 0.106),
  connect(tokyo, delhi, 0.145),
  connect(sanFrancisco, honolulu, 0.12),
  connect(honolulu, tokyo, 0.175),
  connect(istanbul, tokyo, 0.205),
];
const hubs = [
  london,
  istanbul,
  lagos,
  cape,
  dubai,
  madrid,
  boston,
  delhi,
  chicago,
  sanFrancisco,
  mexico,
  saoPaulo,
  santiago,
  singapore,
  sydney,
  tokyo,
  seoul,
  honolulu,
];

const amber = {
  halo: '#ffb457',
  core: '#fff1c9',
  edge: '#eaab5a',
  line: '#ffdfaa',
};
const ice = {
  halo: '#61bfff',
  core: '#f5fcff',
  edge: '#72b6e9',
  line: '#bfeaff',
};
type Light = typeof amber;

function shine(c: Context, x: number, y: number, r: number, light: Light) {
  const halo = c.createRadialGradient(x, y, 0, x, y, r);
  halo.addColorStop(0, light.core);
  halo.addColorStop(0.16, light.halo + 'aa');
  halo.addColorStop(0.45, light.halo + '36');
  halo.addColorStop(1, light.halo + '00');
  c.fillStyle = halo;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}

function stroke(c: Context, path: Path2D, width: number, paint: string | CanvasGradient) {
  c.lineWidth = width;
  c.strokeStyle = paint;
  c.stroke(path);
}

function sample(points: Point[], index: number): Point {
  const i = Math.floor(index),
    f = index - i;
  const a = points[i];
  if (!a) throw new RangeError('Missing route sample');
  const b = points[i + 1] ?? a;
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
}

/** Move the head and tail continuously between samples. Neither can shine through Earth. */
function packet(c: Context, points: Point[], radius: number, phase: number, light: Light) {
  if (phase >= 1) return;
  const head = phase * steps;
  const [x, y, z] = sample(points, head);
  if (z < 0 && x * x + y * y < radius * radius) return;
  const start = Math.max(0, head - steps * 0.235);
  const [u, v] = sample(points, start);
  const tail = new Path2D();
  tail.moveTo(x, y);
  for (let i = Math.ceil(head) - 1; i > start; i--) {
    const p = points[i];
    if (!p || (p[2] < 0 && p[0] * p[0] + p[1] * p[1] < radius * radius)) break;
    tail.lineTo(p[0], p[1]);
  }
  c.globalAlpha *= clamp(phase * 12) * clamp((1 - phase) * 10);
  const g = c.createLinearGradient(x, y, u, v);
  g.addColorStop(0, light.core);
  g.addColorStop(0.26, light.line + 'd9');
  g.addColorStop(1, light.edge + '00');
  c.globalCompositeOperation = 'lighter';
  stroke(c, tail, 1.32, g);
  shine(c, x, y, 5.3, light);
  c.fillStyle = light.core;
  c.beginPath();
  c.arc(x, y, 1.02, 0, cycle);
  c.fill();
}

/** A point behind the limb is visible only if the arc rises above the horizon. */
export function links(
  c: Context,
  time: number,
  longitude: number,
  radius: number,
  pitch: number,
  roll: number,
) {
  const cp = Math.cos(pitch),
    sp = Math.sin(pitch),
    cr = Math.cos(roll),
    sr = Math.sin(roll);
  const cl = Math.cos(longitude * radians),
    sl = Math.sin(longitude * radians);
  function project([x, y, z]: Point): Point {
    const forward = x * sl + z * cl;
    const u = x * cl - z * sl,
      v = forward * sp - y * cp;
    return [radius * (cr * u - sr * v), radius * (sr * u + cr * v), forward * cp + y * sp];
  }

  c.save();
  c.lineCap = 'round';
  c.lineJoin = 'round';
  routes.forEach(({ arc, span }, i) => {
    const a = arc[0],
      b = arc[steps];
    if (!a || !b) return;
    const [x, y, za] = project(a),
      [u, v, zb] = project(b);
    const near = Math.max(za, zb),
      far = Math.min(za, zb);
    if (near < 0.08 || far < -0.18) return;
    // Fade routes viewed end-on rather than showing a bright loop over the limb.
    const spread = Math.abs(x * v - y * u) / (radius * radius);
    const opening = clamp(Math.max(spread * 4.3 - 0.22, far * 2.8));
    const alpha = opening * clamp((near - 0.08) * 3) * clamp((far + 0.18) * 4);
    if (!alpha) return;
    const points = arc.map(project);
    const path = new Path2D();
    let drawing = false;
    for (const [px, py, pz] of points) {
      if (pz < 0 && px * px + py * py < radius * radius) {
        drawing = false;
        continue;
      }
      if (drawing) path.lineTo(px, py);
      else path.moveTo(px, py);
      drawing = true;
    }

    const light = span > 1 && i !== 3 ? ice : amber;
    const filament = c.createLinearGradient(x, y, u, v);
    filament.addColorStop(0, light.edge + 'a6');
    filament.addColorStop(0.38, light.line + 'ee');
    filament.addColorStop(0.62, light.core + 'e0');
    filament.addColorStop(1, light.edge + '99');
    c.globalAlpha = alpha;
    c.globalCompositeOperation = 'source-over';
    stroke(c, path, 2.5, '#020e253d');
    stroke(c, path, 1.02, filament);
    c.globalCompositeOperation = 'lighter';
    stroke(c, path, 3.7, light.halo + '19');
    const duration = 3.6 + span * 5.6;
    packet(
      c,
      points,
      radius,
      ((time / (duration + 3.5) + i * 0.618) % 1) * (1 + 3.5 / duration),
      light,
    );
  });

  // Thin surface markers foreshorten with the ground. Only hubs have an outer arc.
  for (const hub of hubs) {
    const [x, y, z] = project(hub);
    if (z <= 0) continue;
    const major = hub === istanbul || hub === singapore || hub === chicago || hub === saoPaulo;
    const light = major ? amber : ice;
    const angle = Math.atan2(y, x);
    const size = major ? 5.8 : 3.3;
    c.globalAlpha = clamp(z * 5);
    c.globalCompositeOperation = 'source-over';
    c.lineWidth = 0.78;
    c.strokeStyle = light.line + 'dc';
    c.fillStyle = '#06101abd';
    c.beginPath();
    c.ellipse(x, y, size * z, size, angle, 0, cycle);
    c.fill();
    c.stroke();
    if (major) {
      c.lineWidth = 0.68;
      c.strokeStyle = light.line + 'a9';
      for (const phase of [0, Math.PI]) {
        c.beginPath();
        c.ellipse(x, y, 9.5 * z, 9.5, angle, phase + 0.28, phase + Math.PI - 0.28);
        c.stroke();
      }
    }
    c.globalCompositeOperation = 'lighter';
    shine(c, x, y, major ? 14 : 7, light);
    c.fillStyle = light.core;
    c.beginPath();
    c.arc(x, y, major ? 2.03 : 1.28, 0, cycle);
    c.fill();
  }
  c.restore();
}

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

// Lift each great circle with a parabolic altitude. The points beneath a route rotate with it.
const steps = 64;
function connect(a: Point, b: Point, h: number) {
  return Array.from({ length: steps + 1 }, (_, i): Point => {
    const t = i / steps;
    const x = a[0] + (b[0] - a[0]) * t,
      y = a[1] + (b[1] - a[1]) * t,
      z = a[2] + (b[2] - a[2]) * t;
    const k = (1 + 4 * h * t * (1 - t)) / Math.hypot(x, y, z);
    return [x * k, y * k, z * k];
  });
}

const routes = [
  connect(london, boston, 0.22),
  connect(istanbul, london, 0.18),
  connect(dubai, istanbul, 0.1),
  connect(istanbul, lagos, 0.14),
  connect(lagos, saoPaulo, 0.185),
  connect(dubai, cape, 0.13),
  connect(cape, lagos, 0.065),
  connect(madrid, lagos, 0.1),
  connect(delhi, istanbul, 0.23),
  connect(dubai, singapore, 0.28),
  connect(boston, saoPaulo, 0.24),
  connect(santiago, saoPaulo, 0.13),
  connect(chicago, london, 0.3),
  connect(mexico, boston, 0.18),
  connect(chicago, sanFrancisco, 0.12),
  connect(sanFrancisco, mexico, 0.11),
  connect(mexico, santiago, 0.24),
  connect(singapore, sydney, 0.2),
  connect(singapore, seoul, 0.23),
  connect(sydney, tokyo, 0.35),
  connect(tokyo, delhi, 0.23),
  connect(sanFrancisco, honolulu, 0.24),
  connect(honolulu, tokyo, 0.22),
  connect(sydney, honolulu, 0.29),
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

function shine(c: Context, x: number, y: number, r: number, power: number) {
  const halo = c.createRadialGradient(x, y, 0, x, y, r);
  halo.addColorStop(0, `rgba(255,230,169,${power})`);
  halo.addColorStop(0.15, `rgba(255,186,86,${0.77 * power})`);
  halo.addColorStop(0.46, `rgba(245,133,31,${0.25 * power})`);
  halo.addColorStop(1, 'rgba(255,117,0,0)');
  c.fillStyle = halo;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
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
  c.globalCompositeOperation = 'lighter';
  c.lineCap = 'round';
  c.lineJoin = 'round';
  routes.forEach((route, i) => {
    const points = route.map(project);
    const za = points[0]?.[2] ?? 0,
      zb = points[steps]?.[2] ?? 0;
    const near = Math.max(za, zb),
      far = Math.min(za, zb);
    if (near < 0.05 || far < -0.62) return;
    // A tall arc viewed end-on doubles back into a hairpin at the limb.
    // Fade these alignments, preserving long arcs in the plane of the sky.
    const a = points[0],
      b = points[steps];
    if (!a || !b) return;
    const spread = Math.abs(a[0] * b[1] - a[1] * b[0]) / (radius * radius);
    const opening = Math.min(1, Math.max(0, spread * 4.6 - 0.27, far * 2.7));
    if (opening === 0) return;
    c.globalAlpha = opening * Math.min(1, (near - 0.05) * 3) * Math.min(1, (far + 0.62) * 1.9);
    const path = new Path2D();
    const head = ((i * 0.618 + time * (0.095 + (i % 4) * 0.012)) % 1) * steps;
    const tail = new Path2D();
    let connected = false;
    let visible = false;
    for (let k = 0; k < points.length; k++) {
      const p = points[k];
      if (!p) continue;
      const [x, y, z] = p;
      if (z < 0 && x * x + y * y < radius * radius) {
        connected = false;
        continue;
      }
      visible = true;
      if (!connected) path.moveTo(x, y);
      else path.lineTo(x, y);
      if (k <= head && k > head - 10) {
        if (!connected || k <= head - 9) tail.moveTo(x, y);
        else tail.lineTo(x, y);
      }
      connected = true;
    }
    if (!visible) return;
    c.strokeStyle = 'rgba(255,160,60,.13)';
    c.lineWidth = 2.05;
    c.stroke(path);
    c.strokeStyle = 'rgba(255,210,130,.69)';
    c.lineWidth = 0.63;
    c.stroke(path);
    const index = Math.floor(head),
      p = points[index],
      q = points[index + 1];
    if (!p || !q) return;
    const f = head - index;
    const x = p[0] + (q[0] - p[0]) * f,
      y = p[1] + (q[1] - p[1]) * f;
    if (p[2] < 0 && x * x + y * y < radius * radius) return;
    const trail = c.createRadialGradient(x, y, 0, x, y, 31);
    trail.addColorStop(0, '#ffe7b9');
    trail.addColorStop(1, '#ffb45800');
    c.strokeStyle = trail;
    c.lineWidth = 1.25;
    c.stroke(tail);
    shine(c, x, y, 6, 0.72);
    c.fillStyle = '#fff4d4';
    c.beginPath();
    c.arc(x, y, 1.05, 0, cycle);
    c.fill();
  });
  hubs.forEach((hub, i) => {
    const [x, y, z] = project(hub);
    if (z <= 0) return;
    c.globalAlpha = Math.min(1, z * 7);
    const light = (Math.cos(time * 1.75 + i * 3.8) + 1) * 0.5;
    const size = (i === 1 ? 2.4 : 1.5) + 0.35 * light;
    shine(c, x, y, 14 + 10 * light, 0.65);
    shine(c, x, y, 6, 1);
    c.fillStyle = '#fff9eb';
    c.beginPath();
    c.arc(x, y, size, 0, cycle);
    c.fill();
    c.strokeStyle = 'rgba(255,210,134,.52)';
    c.lineWidth = 0.58;
    c.beginPath();
    c.arc(x, y, size + 2.5, 0, cycle);
    c.stroke();
    if (i % 3 === 1) {
      const pulse = (time * 0.37 + i * 0.73) % 1;
      c.strokeStyle = `rgba(255,198,115,${0.65 * (1 - pulse)})`;
      c.beginPath();
      c.arc(x, y, 5 + 13 * pulse, 0, cycle);
      c.stroke();
    }
  });
  c.restore();
}

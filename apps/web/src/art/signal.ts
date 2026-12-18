import type { SearchConsoleReport } from '@searchunveil/core';

/** Only the outer ticks use daily counts. The moving light is illustrative. */
type Context = CanvasRenderingContext2D;
const turn = 2 * Math.PI;
const { sin, cos } = Math;
const gold = '#ffba67',
  ice = '#81cbff';

export function dailyMarks(report: SearchConsoleReport) {
  const period = report.comparison?.current;
  const days = period
    ? report.series.filter((d) => d.date >= period.start && d.date <= period.end)
    : [];
  return (['impressions', 'clicks'] as const).map((metric) => {
    const maximum = Math.max(1, ...days.map((day) => day[metric]));
    return days.map((day) => day[metric] / maximum);
  });
}

// Preserve the same particles across pauses. Larger orbits take longer.
let seed = 48273;
const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const dust = Array.from({ length: 900 }, () => {
  const radius = 45 + next() ** 2 * 78;
  return {
    radius,
    angle: turn * next(),
    depth: next() - 0.5,
    phase: next() * turn,
    speed: 0.24 * (48 / radius) ** 1.5,
    size: 0.29 + next() ** 5 * 1.23,
  };
});

function glow(c: Context, x: number, y: number, r: number, color: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color + 'f0');
  g.addColorStop(0.09, color + '96');
  g.addColorStop(0.32, color + '30');
  g.addColorStop(1, color + '00');
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}

function corona(c: Context) {
  const g = c.createRadialGradient(0, 0, 25, 0, 0, 124);
  g.addColorStop(0, '#fff0');
  g.addColorStop(0.22, '#ffffff48');
  g.addColorStop(0.269, '#ffffffee');
  g.addColorStop(0.33, '#ffffff50');
  g.addColorStop(0.54, '#ffffff11');
  g.addColorStop(1, '#fff0');
  c.fillStyle = g;
  c.fillRect(-124, -124, 248, 248);
  // Keep one continuous transition between the two sides of the corona.
  const light = c.createLinearGradient(-45, 0, 45, 0);
  light.addColorStop(0, gold);
  light.addColorStop(0.47, '#ffe7bd');
  light.addColorStop(0.55, '#d9efff');
  light.addColorStop(1, ice);
  c.globalCompositeOperation = 'source-in';
  c.fillStyle = light;
  c.fillRect(-124, -124, 248, 248);
  c.globalCompositeOperation = 'lighter';
}

function plasma(c: Context, time: number) {
  c.globalCompositeOperation = 'lighter';
  const spectrum = c.createLinearGradient(-60, -7, 60, 7);
  spectrum.addColorStop(0, gold);
  spectrum.addColorStop(0.36, '#ffdf95');
  spectrum.addColorStop(0.54, '#eaf6ff');
  spectrum.addColorStop(1, ice);
  c.strokeStyle = spectrum;
  c.fillStyle = spectrum;
  for (let i = 0; i < 54; i++) {
    const f = i / 54;
    const r = 51 + f * f * 46;
    const phase = time * 0.21 * (51 / r) ** 1.5 + 2.4 * i;
    const tilt = 0.87 + 0.08 * sin(i * 0.23);
    c.globalAlpha = (0.3 - 0.25 * f) * (0.77 + 0.2 * sin(i));
    c.lineWidth = i % 5 === 0 ? 1.3 : 0.58;
    c.beginPath();
    c.ellipse(0, 0, r, r * tilt, -0.43 + 0.36 * sin(i * 0.42), phase, phase + 1.2 + sin(i));
    c.stroke();
  }
  for (const star of dust) {
    const a = star.angle + time * star.speed;
    const u = star.radius * cos(a),
      v = star.radius * sin(a) * 0.91 + star.depth * 14;
    const x = u * 0.94 + v * 0.34,
      y = v * 0.94 - u * 0.34;
    c.globalAlpha = (1 - (star.radius - 45) / 80) * (0.55 + 0.34 * sin(a * 3 + star.phase));
    c.fillRect(x, y, star.size, star.size);
  }
  c.globalAlpha = 1;
  c.globalCompositeOperation = 'source-over';
}

function marks(c: Context, side: number, tint: string, points: readonly number[]) {
  c.strokeStyle = tint;
  c.globalAlpha = 0.34;
  c.lineWidth = 0.78;
  c.beginPath();
  c.arc(0, 0, 87, side < 0 ? 1.72 : -1.42, side < 0 ? 4.56 : 1.42);
  c.stroke();
  for (const [i, value] of points.entries()) {
    const azimuth = ((i + 0.5) / points.length - 0.5) * 2.75;
    const dx = side * cos(azimuth),
      dy = sin(azimuth);
    c.globalAlpha = 0.4 + 0.42 * value;
    c.lineWidth = 1.48;
    c.beginPath();
    c.moveTo(dx * 90, dy * 90);
    c.lineTo(dx * (90 + value * 12), dy * (90 + value * 12));
    c.stroke();
  }
  c.globalAlpha = 1;
  const beam = c.createLinearGradient(side * 68, 0, side * 145, 0);
  beam.addColorStop(0, tint + '00');
  beam.addColorStop(0.56, tint + 'cc');
  beam.addColorStop(1, tint + '00');
  c.fillStyle = beam;
  c.fillRect(side * 68, -0.55, side * 77, 1.1);
  glow(c, side * 111, 0, 12, tint);
}

export function paintSignal(c: Context, seconds: number, values: readonly (readonly number[])[]) {
  const { width, height } = c.canvas;
  const scale = Math.min(width / 600, height / 232);
  c.save();
  c.clearRect(0, 0, width, height);
  c.translate(width / 2, height / 2);
  c.scale(scale, scale);
  c.lineCap = 'round';
  corona(c);
  // Warm and cool sides stay aligned with the corresponding HTML readings.
  for (const side of [-1, 1]) {
    const hue = side < 0 ? gold : ice;
    c.globalAlpha = 0.45;
    glow(c, side * 49, side * 15, 130, hue);
  }
  plasma(c, seconds);
  const inside = c.createRadialGradient(-15, -22, 2, 0, 0, 50);
  inside.addColorStop(0, '#0d1b2e');
  inside.addColorStop(0.67, '#040812');
  inside.addColorStop(0.9, '#01040c');
  inside.addColorStop(1, '#132038');
  c.beginPath();
  c.arc(0, 0, 49, 0, turn);
  c.fillStyle = inside;
  c.fill();
  const rim = c.createLinearGradient(-45, 26, 45, -26);
  rim.addColorStop(0, '#ffbd6499');
  rim.addColorStop(0.33, '#fff3cf');
  rim.addColorStop(0.56, '#f8ffff');
  rim.addColorStop(1, '#7ebfffaa');
  c.strokeStyle = rim;
  c.lineWidth = 1.65;
  c.stroke();
  c.globalCompositeOperation = 'lighter';
  for (const side of [-1, 1]) {
    const tint = side < 0 ? gold : ice;
    const angle = side < 0 ? 3.45 : 0.29;
    const light = angle + 0.38 * sin(0.27 * seconds + side);
    glow(c, cos(light) * 50, sin(light) * 50, 32, tint);
    glow(c, cos(light) * 50, sin(light) * 50, 8, '#fffbe3');
    marks(c, side, tint, values[side < 0 ? 0 : 1] ?? []);
  }
  const fade = c.createLinearGradient(0, -height / (2 * scale), 0, height / (2 * scale));
  fade.addColorStop(0, '#0000');
  fade.addColorStop(0.08, '#000');
  fade.addColorStop(0.92, '#000');
  fade.addColorStop(1, '#0000');
  c.globalCompositeOperation = 'destination-in';
  c.fillStyle = fade;
  c.fillRect(-width / scale, -height / scale, (2 * width) / scale, (2 * height) / scale);
  c.restore();
}

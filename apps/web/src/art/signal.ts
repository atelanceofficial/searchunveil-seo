/** Decorative woven light in the sample header, separate from the data in the chart below. */
type Context = CanvasRenderingContext2D;
const WIDTH = 600;
const HEIGHT = 240;
const { sin, cos, PI } = Math;
const layers = [
  { color: '110,190,255', core: '#b4e8ff', count: 35, blue: true },
  { color: '255,172,70', core: '#ffdf9c', count: 50, blue: false },
] as const;
type Layer = (typeof layers)[number];

// Each strand follows a slightly different length of the wave. At a fold the projected
// strands converge, so adding their light gives a much brighter edge than the broad face.
function height(u: number, v: number, time: number, blue: boolean) {
  const t = time * (blue ? 0.39 : 0.49);
  const twist = 6.8 * u - 0.48 * cos(t) + (blue ? 1.4 : 0.3);
  const phase =
    (blue ? 9.6 * u - 3.58 : 10.2 * u - 1.44) +
    0.45 * sin(t - u * 5) +
    0.65 * v * cos(twist) +
    0.19 * v * v;
  const amplitude = (blue ? 45 : 41) + 10 * sin(6 * u - t) + (blue ? 0 : 18 * (u - 0.5));
  return (
    120 +
    (u - 0.5) * (blue ? 23 : -48) -
    amplitude * cos(phase) +
    v * (blue ? 19 : 26) * sin(twist) +
    9 * v * v * sin(phase * 1.7 + 0.5 * t)
  );
}

function light(ctx: Context, x: number, y: number, size: number, color: string) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, size);
  gradient.addColorStop(0, 'rgba(' + color + ', 1)');
  gradient.addColorStop(0.28, 'rgba(' + color + ', 0.4)');
  gradient.addColorStop(1, 'rgba(' + color + ', 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(x - size, y - size, 2 * size, 2 * size);
}

function ribbon(ctx: Context, layer: Layer, time: number) {
  const { color, core, blue, count } = layer;
  const wave = (u: number, v: number) => height(u, v, time, blue);

  // A soft pool of colour follows the fabric.
  ctx.globalAlpha = blue ? 0.045 : 0.055;
  for (let i = 1; i < 32; i++) {
    const u = i / 32;
    light(ctx, u * WIDTH, wave(u, 0), 65, color);
  }

  const silk = ctx.createLinearGradient(0, 0, WIDTH, 0);
  silk.addColorStop(0, 'rgb(' + color + ')');
  silk.addColorStop(0.25, core);
  silk.addColorStop(0.48, 'rgb(' + color + ')');
  silk.addColorStop(0.74, core);
  silk.addColorStop(1, 'rgb(' + color + ')');
  ctx.strokeStyle = silk;
  for (let i = -2; i <= count + 2; i++) {
    const v = (2 * i) / count - 1;
    const edge = i === 0 || i === count;
    ctx.globalAlpha = edge ? 0.84 : Math.abs(v) > 1 ? 0.12 : 0.24 + 0.22 * v ** 2;
    ctx.lineWidth = edge ? 1.05 : 0.55;
    ctx.beginPath();
    for (let j = 0; j <= 120; j++) {
      const u = j / 120;
      ctx.lineTo(u * WIDTH, wave(u, v));
    }
    ctx.stroke();
  }

  // A fixed seed keeps the same flecks in every frame, drifting along the ribbon.
  let seed = blue ? 823 : 131;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  ctx.fillStyle = core;
  for (let i = 0; i < 600; i++) {
    const u = (random() + time * (0.005 + 0.02 * random())) % 1;
    const v = 2 * random() - 1;
    const y = wave(u, v) + 94 * (random() - 0.5) * random() ** 2;
    const r = 0.25 + 0.8 * random() ** 4;
    ctx.globalAlpha = 0.55 + 0.42 * sin(i + time * 1.3);
    ctx.beginPath();
    ctx.arc(u * WIDTH, y, r, 0, 2 * PI);
    ctx.fill();
  }
  for (let i = 0; i < 4; i++) {
    const u = ((blue ? 0.139 : 0.029) + 0.25 * i + time * (blue ? 0.038 : 0.054)) % 1;
    const x = u * WIDTH;
    const y = wave(u, i % 2 ? -1 : 1);
    ctx.globalAlpha = 0.62 + 0.27 * cos(time + i);
    light(ctx, x, y, 15, color);
    light(ctx, x, y, 4, blue ? '187,235,255' : '255,235,178');
    ctx.fillStyle = '#fffef2';
    ctx.fillRect(x - 6, y - 0.32, 12, 0.64);
    ctx.fillRect(x - 0.32, y - 4, 0.64, 8);
  }
}

export function paintSignal(ctx: Context, time: number) {
  ctx.save();
  ctx.setTransform(ctx.canvas.width / WIDTH, 0, 0, ctx.canvas.height / HEIGHT, 0, 0);
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  ctx.globalCompositeOperation = 'lighter';
  for (const layer of layers) ribbon(ctx, layer, time);

  // Dissolve the strands into the page, including any stray dust near the border.
  ctx.globalCompositeOperation = 'destination-in';
  ctx.globalAlpha = 1;
  for (const [w, h, fade] of [
    [WIDTH, 0, 0.17],
    [0, HEIGHT, 0.11],
  ] as const) {
    const mask = ctx.createLinearGradient(0, 0, w, h);
    mask.addColorStop(0, 'transparent');
    mask.addColorStop(fade, 'black');
    mask.addColorStop(1 - fade, 'black');
    mask.addColorStop(1, 'transparent');
    ctx.fillStyle = mask;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
  }
  ctx.restore();
}

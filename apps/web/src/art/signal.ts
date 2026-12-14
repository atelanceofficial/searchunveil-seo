/** Contour drawing for the sample report. Its shape is independent of the chart data. */
type Context = CanvasRenderingContext2D;
const WIDTH = 600;
const HEIGHT = 240;
const { sin, cos } = Math;

type Cubic = readonly [number, number, number, number, number, number];
type Profile = readonly [number, Cubic, Cubic, Cubic, Cubic];
interface Swell {
  readonly crest: Profile;
  readonly foot: Profile;
  readonly lines: number;
  readonly shade: string;
  readonly ink: readonly string[];
  readonly gilded?: boolean;
}

// Each profile starts at x = -10 and ends just beyond the right edge. Adjacent
// curves share a tangent. The taller waves lean into the wind as they rise.
function swells(seconds: number): Swell[] {
  const time = seconds * 0.4;
  const lift = sin(time);
  const tide = sin(time * 0.81 + 1);
  const drift = sin(time * 0.67 + 0.6);
  const far = 66 + 10 * lift;
  const peak = 44 - 8 * tide;
  const near = 108 + 7 * drift;
  const hollow = 168 - 6 * tide;
  const shoulder = 131 + 11 * tide;

  return [
    {
      lines: 12,
      shade: '#25415b',
      ink: ['#1d3146', '#50768e', '#b7d3e8', '#719ebd', '#1d3e59', '#416175', '#7298af', '#436383'],
      crest: [
        137,
        [76, 141, 112 + 12 * tide, far, 181 + 12 * tide, far],
        [236 + 12 * tide, far, 210, 120 + 7 * drift, 302, 120 + 7 * drift],
        [408, 120 + 7 * drift, 455, 71, 537, 85 - 6 * lift],
        [578, 92 - 9 * lift, 592, 110, 610, 96],
      ],
      foot: [
        142,
        [68, 142, 84, 121 + 9 * drift, 145, 118 + 9 * drift],
        [206, 115 + 9 * drift, 275, 162, 328, 162],
        [440, 162, 471, 120, 548, 120],
        [578, 120, 592, 125, 610, 133],
      ],
    },
    {
      lines: 24,
      gilded: true,
      shade: '#825527',
      ink: ['#574739', '#ce9752', '#deaf6f', '#d89d58', '#ffeac5', '#efc780', '#a86a3c', '#ba9158'],
      crest: [
        159,
        [84, 162, 96 + 10 * tide, 122 + 8 * drift, 178 + 10 * tide, 117 + 8 * drift],
        [293 + 10 * tide, 110 + 8 * drift, 332 + 17 * lift, peak, 406 + 17 * lift, peak],
        [458 + 17 * lift, peak, 400 + 9 * lift, 109 + 5 * drift, 546, 119 + 5 * drift],
        [575, 121 + 5 * drift, 597, 114, 610, 110],
      ],
      foot: [
        184,
        [75, 182, 109, 159 + 7 * lift, 196, 165 + 7 * lift],
        [254, 169 + 7 * lift, 277, 161 + 5 * drift, 321, 161 + 5 * drift],
        [415, 161 + 5 * drift, 468, 166 + 3 * tide, 552, 157 + 3 * tide],
        [580, 154 + 3 * tide, 597, 150, 610, 145],
      ],
    },
    {
      lines: 14,
      shade: '#334961',
      ink: ['#58452f', '#b08b5e', '#ffdb9e', '#c28c53', '#ce914a', '#ffe5b0', '#937346', '#6d675b'],
      crest: [
        159,
        [59, 159, 66 + 10 * tide, near, 128 + 10 * tide, near],
        [192 + 10 * tide, near, 182, hollow, 270 + 18 * lift, hollow],
        [363 + 18 * lift, hollow, 376 + 12 * drift, shoulder, 458 + 12 * drift, shoulder],
        [536 + 12 * drift, shoulder, 596, 154, 610, 140],
      ],
      foot: [
        193,
        [48, 193, 39, 160 + 8 * lift, 97, 160 + 8 * lift],
        [158, 160 + 8 * lift, 183, 212, 279, 212],
        [400, 212, 384, 184 + 3 * lift, 459, 184 + 3 * lift],
        [556, 184 + 3 * lift, 587, 213, 610, 201],
      ],
    },
  ];
}

// Interpolate the control points as well as the endpoints. This lets the
// engraved lines fan out over the face and gather again along the crest.
function trace(ctx: Context, { crest, foot }: Swell, depth: number) {
  const mix = (a: number, b: number) => a + (b - a) * depth;
  ctx.beginPath();
  ctx.moveTo(-10, mix(crest[0], foot[0]));
  for (const segment of [1, 2, 3, 4] as const) {
    const a = crest[segment];
    const b = foot[segment];
    ctx.bezierCurveTo(
      mix(a[0], b[0]),
      mix(a[1], b[1]),
      mix(a[2], b[2]),
      mix(a[3], b[3]),
      mix(a[4], b[4]),
      mix(a[5], b[5]),
    );
  }
}

function paintSwell(ctx: Context, wave: Swell, time: number, scale: number) {
  const { ink, gilded } = wave;
  const body = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  body.addColorStop(0, wave.shade);
  body.addColorStop(gilded ? 0.63 : 0.72, '#0e1927');
  body.addColorStop(1, '#0d1723');

  // Paint an opaque face first. Lines on a distant wave cannot show through it.
  ctx.save();
  trace(ctx, wave, 0);
  ctx.lineTo(WIDTH + 10, HEIGHT);
  ctx.lineTo(-10, HEIGHT);
  ctx.closePath();
  if (gilded) {
    ctx.shadowColor = '#ffc3724a';
    ctx.shadowBlur = 9 * scale;
  }
  ctx.fillStyle = body;
  ctx.fill();
  ctx.restore();

  const light = ctx.createLinearGradient(0, 0, WIDTH, 0);
  const shift = sin(time * 0.43) * 0.055;
  ink.forEach((color, i) => {
    const stop = i / (ink.length - 1);
    light.addColorStop(stop + (stop > 0 && stop < 1 ? shift : 0), color);
  });

  // Leave enough physical pixels between lines on small and low-density displays.
  const count = Math.round(wave.lines * Math.min(1, Math.sqrt(scale * 0.86)));
  const width = Math.max(1, 0.88 / scale);
  for (let i = count - 1; i >= 0; i--) {
    const depth = i / count;
    trace(ctx, wave, depth ** 1.2);
    ctx.strokeStyle = light;
    const gleam = 0.72 + 0.14 * cos(depth * 11 + time * 0.42);
    ctx.globalAlpha = i === 0 ? 1 : (1 - depth ** 1.4) * gleam * (gilded ? 1 : 0.86);
    ctx.lineWidth = width * (i === 0 ? 1.75 : i % 6 === 0 ? 1.35 : 1);
    ctx.stroke();

    // Small breaks in the highlight give the warm lines a brushed finish.
    if (i === 0 || i === 5 || i === 9) {
      ctx.setLineDash([0.1, 6, 1.8, 3.2, 0.2, 2, 0.1, 4.3, 2.1, 4.7]);
      ctx.strokeStyle = '#fff3d2';
      ctx.globalAlpha = (i === 0 ? 0.16 : 0.35) * (1 - depth);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  ctx.globalAlpha = 1;
}

export function paintSignal(ctx: Context, time: number) {
  const scale = ctx.canvas.width / WIDTH;
  ctx.save();
  ctx.setTransform(scale, 0, 0, ctx.canvas.height / HEIGHT, 0, 0);
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  ctx.lineCap = 'round';
  swells(time).forEach((wave, i) => {
    paintSwell(ctx, wave, time + i * 2, scale);
  });

  ctx.globalCompositeOperation = 'destination-in';
  for (const [w, h, fade] of [
    [WIDTH, 0, 0.17],
    [0, HEIGHT, 0.2],
  ] as const) {
    const mask = ctx.createLinearGradient(0, 0, w, h);
    mask.addColorStop(0, 'transparent');
    mask.addColorStop(fade, 'black');
    mask.addColorStop(1 - fade, 'black');
    if (h) mask.addColorStop(0.9, '#0005');
    mask.addColorStop(1, 'transparent');
    ctx.fillStyle = mask;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
  }
  ctx.restore();
}

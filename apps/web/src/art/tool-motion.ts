/** The illustrations share a single local clock. All geometry uses SVG viewBox units. */
export type GraphicKind = 'review' | 'visibility' | 'mentions';
const { sin, cos, PI } = Math;
const turn = 2 * PI;
const move = (x: number, y: number) => `translate(${x.toFixed(2)} ${y.toFixed(2)})`;

export const orbits = [
  { tilt: -18, rx: 197, ry: 39, period: 19, phase: 0.45 },
  { tilt: 16, rx: 204, ry: 46, period: 24, phase: 0.94 },
  { tilt: -9, rx: 182, ry: 51, period: 14, phase: 0.1 },
] as const;

/** The back half is painted before the star, the near half after it. */
export function orbitAt(index: number, time: number) {
  const { rx, ry, phase, period } = orbits[index] ?? orbits[0];
  const angle = turn * (phase + time / period);
  const depth = sin(angle);
  const x = rx * cos(angle);
  const y = ry * depth;
  const start = angle - 0.29;
  return {
    near: depth >= 0,
    transform: `${move(x, y)} scale(${(0.79 + 0.23 * depth).toFixed(3)})`,
    trail: `M${(rx * cos(start)).toFixed(2)} ${(ry * sin(start)).toFixed(2)} A${rx} ${ry} 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)}`,
  };
}

function visibility(svg: SVGSVGElement) {
  const planets = Array.from(svg.querySelectorAll<SVGGElement>('[data-planet]'), (planet) => ({
    planet,
    runner: planet.querySelector('g'),
    trail: planet.querySelector('path'),
    near: planet.dataset['planet'] === 'near',
  }));
  const lens = svg.querySelector('[data-lens]');
  const star = svg.querySelector('[data-star]');
  const dial = svg.querySelector('[data-dial]');
  return (time: number) => {
    const positions = orbits.map((_, i) => orbitAt(i, time));
    planets.forEach(({ planet, runner, trail, near }, i) => {
      const point = positions[i % orbits.length];
      if (!point) return;
      planet.setAttribute('opacity', point.near === near ? '1' : '0');
      if (near !== point.near) return;
      runner?.setAttribute('transform', point.transform);
      trail?.setAttribute('d', point.trail);
    });
    dial?.setAttribute('transform', `rotate(${time * 2.4})`);
    lens?.setAttribute('transform', `rotate(${45 + 9 * sin(time * 0.62)}) scale(.74)`);
    star?.setAttribute('transform', `scale(${1 + 0.025 * sin(time * 1.26)})`);
  };
}

function review(svg: SVGSVGElement) {
  const beam = svg.querySelector('[data-beam]');
  const panes = svg.querySelectorAll('[data-pane]');
  const reflection = svg.querySelector('[data-reflection]');
  return (time: number) => {
    // The beam reverses gently over the two edges. The glass layers open up
    // slightly as it passes through the middle of the page.
    const sweep = sin(time * 0.91 - 0.24);
    const lift = 2.6 * sin(0.91 * time);
    panes.forEach((plane, i) => {
      const spread = 17 - 3 * sweep ** 2;
      plane.setAttribute('transform', move(0, lift + (2 - i) * spread));
    });
    beam?.setAttribute('transform', move(0, sweep * 54));
    reflection?.setAttribute('transform', move(145 * sin(time * 0.55), 0));
  };
}

function mentions(svg: SVGSVGElement) {
  const messages = svg.querySelectorAll('[data-message]');
  const flights = Array.from(svg.querySelectorAll<SVGPathElement>('[data-route]'), (route) => ({
    route,
    spark: route.nextElementSibling,
    length: route.getTotalLength(),
  }));
  const quote = svg.querySelector('[data-quote]');
  return (time: number) => {
    messages.forEach((node, i) => {
      const phase = time * 0.92 + 2.3 * i;
      node.setAttribute('transform', move(2 * sin(phase * 0.56), (i === 2 ? 3 : 5) * sin(phase)));
    });
    // The two replies travel in alternation. Each fades into the central quotation.
    let arrival = 0;
    flights.forEach(({ route, length, spark }, i) => {
      const distance = (0.22 + i * 0.5 + time / 7.2) % 1;
      const p = route.getPointAtLength(length * distance);
      spark?.setAttribute('transform', move(p.x, p.y));
      spark?.setAttribute('opacity', String(Math.min(1, 4 * sin(distance * PI) ** 2)));
      arrival += Math.exp(-(((distance - 0.85) * 11) ** 2));
    });
    quote?.setAttribute('transform', `scale(${1 + arrival * 0.05})`);
  };
}

/** Resolve the moving parts once, then update only those attributes each frame. */
export function animateGraphic(svg: SVGSVGElement, kind: GraphicKind) {
  return { visibility, review, mentions }[kind](svg);
}

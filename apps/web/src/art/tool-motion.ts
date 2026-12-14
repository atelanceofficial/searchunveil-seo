/** The illustrations share a single local clock. All geometry uses SVG viewBox units. */
export type GraphicKind = 'review' | 'visibility' | 'mentions';
const { sin, cos, PI } = Math;
const turn = 2 * PI;
const move = (x: number, y: number) => `translate(${x.toFixed(2)} ${y.toFixed(2)})`;

function visibility(svg: SVGSVGElement) {
  const links = Array.from(svg.querySelectorAll<SVGPathElement>('[data-link]'), (path) => ({
    path,
    length: path.getTotalLength(),
    light: path.parentElement?.querySelector('[data-light-trail]'),
  }));
  const thought = svg.querySelector('[data-thought]');
  const dots = svg.querySelectorAll('[data-thought-dot]');
  return (time: number) => {
    // Space the arrivals so the four sources take turns feeding the thought.
    links.forEach(({ path, length, light }, i) => {
      const phase = (time / 5.8 + i / links.length + 0.12) % 1;
      const distance = Math.min(1, phase * 1.8);
      const point = path.getPointAtLength(length * distance);
      light?.setAttribute('transform', move(point.x, point.y));
      light?.setAttribute('opacity', String(Math.min(1, 3 * sin(distance * PI) ** 2)));
    });
    thought?.setAttribute('transform', move(0, 2.25 * sin(time * 1.1)));
    dots.forEach((dot, i) => {
      const lift = (0.5 + 0.5 * cos((turn * time) / 2.9 - 1.13 * i)) ** 4;
      dot.setAttribute('transform', move(0, 2.5 - 8 * lift));
    });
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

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
  const citation = svg.querySelector('[data-citation]');
  const dots = svg.querySelectorAll('[data-thought-dot]');
  return (time: number) => {
    // A reflected glint reaches the chain as each assistant's signal arrives.
    let arrival = 0;
    links.forEach(({ path, length, light }, i) => {
      const phase = (time / 6.8 + 1 - i / links.length + 0.135) % 1;
      const distance = Math.min(1, phase * 1.85);
      const point = path.getPointAtLength(length * distance);
      light?.setAttribute('transform', move(point.x, point.y));
      light?.setAttribute('opacity', String(Math.min(1, 4 * sin(PI * distance) ** 2)));
      arrival += Math.exp(-(((phase - 0.51) * 14) ** 2));
    });
    citation?.setAttribute('opacity', String(arrival * 0.42));
    dots.forEach((dot, i) => {
      const reflection = (0.5 + 0.5 * cos((turn * time) / 3.4 + i * 0.7)) ** 3;
      dot.setAttribute('transform', 'scale(' + (0.6 + reflection * 0.85).toFixed(3) + ')');
      dot.setAttribute('opacity', String(0.17 + reflection * 0.52));
    });
  };
}

function review(svg: SVGSVGElement) {
  const scan = svg.querySelectorAll('[data-beam], [data-scan-edge]');
  const fields = svg.querySelectorAll('[data-field]');
  return (time: number) => {
    // Track the glass, not the bounding box of the tilted browser. Ease through
    // each edge, lighting up the inspected HTML fields as the scan passes.
    const x = 152 * sin((time / 8.4) * turn + 0.18);
    const transform = move(x, 0);
    scan.forEach((layer) => {
      layer.setAttribute('transform', transform);
    });
    fields.forEach((field, i) => {
      const distance = (x - (i - 1) * 113) / 57;
      field.setAttribute('opacity', String(0.08 + 0.92 * Math.exp(-(distance ** 2))));
    });
  };
}

function mentions(svg: SVGSVGElement) {
  const underline = svg.querySelector<SVGPathElement>('[data-underline]');
  const length = underline?.getTotalLength() ?? 0;
  const light = svg.querySelector('[data-penlight]');
  const bookmark = svg.querySelector('[data-bookmark]');
  return (time: number) => {
    // Trace the brand once per cycle, then catch the fold of the bookmark.
    const phase = (time / 8.4 + 0.21) % 1;
    const point = underline?.getPointAtLength(length * phase);
    if (point) light?.setAttribute('transform', move(point.x, point.y));
    light?.setAttribute('opacity', String(sin(PI * phase) ** 2));
    bookmark?.setAttribute('opacity', String(0.13 + 0.74 * sin(PI * (phase - 0.37)) ** 14));
  };
}

/** Resolve the moving parts once, then update only those attributes each frame. */
export function animateGraphic(svg: SVGSVGElement, kind: GraphicKind) {
  return { visibility, review, mentions }[kind](svg);
}

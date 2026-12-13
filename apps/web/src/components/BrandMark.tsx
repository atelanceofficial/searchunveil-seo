import { useEffect, useId, useRef } from 'preact/hooks';
import { AT_REST, lightAt, pathOf, PLAY, pointsAt, THREADS } from '../art/mark.ts';

const REDUCED = '(prefers-reduced-motion: reduce)';

/** Seconds after the mark first comes into view before it plays. */
const FIRST_PLAY = 0.6;

/**
 * The SearchUnveil mark: three fine threads running together as one S, unbroken. The threads
 * echo the cover's, and the gaps between them let any ground show through, so the mark works on
 * light and dark alike. The SVG replaces the initial in the wordmark.
 *
 * It plays now and then, as the cover's ribbons move (src/art/mark.ts): a turn rolls down the S
 * with a light on it, when the mark first comes into view, after each move to another page, and
 * when the pointer or the keyboard comes to it. While it plays, the link or line around it is
 * marked `data-playing`. Each play is over in under
 * two seconds, and none comes for anyone who asks for less motion.
 */
function BrandMark() {
  const id = useId();
  const threads = `${id}-threads`;
  const lit = `${id}-lit`;
  const glow = `${id}-glow`;
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const root = svg.current;
    if (root === null) return;
    const paths = [...root.querySelectorAll<SVGPathElement>('[data-thread]')];
    const light = root.querySelector<SVGCircleElement>('[data-light]');
    // The link around the mark, or the line it sits in.
    const host = root.closest('a') ?? root.parentElement;
    let frame = 0;
    let start = -1;
    let visible = false;
    let shown = false;
    let timer = 0;

    const rest = () => {
      paths.forEach((path, n) => {
        path.setAttribute('d', AT_REST[n] ?? '');
      });
      light?.setAttribute('opacity', '0');
      if (host !== null) delete host.dataset['playing'];
    };

    const tick = (now: number) => {
      if (start < 0) start = now;
      const time = (now - start) / 1000;
      if (time >= PLAY) {
        frame = 0;
        rest();
        return;
      }
      pointsAt(time).forEach((points, n) => {
        paths[n]?.setAttribute('d', pathOf(points));
      });
      const { x, y, glow: brightness } = lightAt(time);
      light?.setAttribute('cx', x.toFixed(2));
      light?.setAttribute('cy', y.toFixed(2));
      light?.setAttribute('opacity', brightness.toFixed(3));
      frame = window.requestAnimationFrame(tick);
    };

    const play = () => {
      if (frame !== 0 || !visible || window.matchMedia(REDUCED).matches) return;
      start = -1;
      // The name's S beside the mark, and the one across the footer, catch the light after it.
      if (host !== null) host.dataset['playing'] = '';
      frame = window.requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      if (visible && !shown) {
        shown = true;
        timer = window.setTimeout(play, FIRST_PLAY * 1000);
      }
    });
    observer.observe(root);
    host?.addEventListener('pointerenter', play);
    host?.addEventListener('focusin', play);
    window.addEventListener('hashchange', play);
    return () => {
      observer.disconnect();
      host?.removeEventListener('pointerenter', play);
      host?.removeEventListener('focusin', play);
      window.removeEventListener('hashchange', play);
      window.clearTimeout(timer);
      window.cancelAnimationFrame(frame);
      frame = 0;
      rest();
    };
  }, []);

  return (
    <svg ref={svg} class="brand-mark" viewBox="-1 -1 34 34" aria-hidden="true" focusable="false">
      <defs>
        <g id={threads} fill="none" stroke-linecap="round" stroke-linejoin="round">
          {THREADS.map((thread, n) => (
            <path key={n} data-thread d={AT_REST[n]} stroke-width={thread.width} />
          ))}
        </g>
        <mask id={lit} maskUnits="userSpaceOnUse" x="-1" y="-1" width="34" height="34">
          <use href={`#${threads}`} stroke="#fff" />
        </mask>
        <radialGradient id={glow}>
          <stop offset="0" class="brand-mark__glint" />
          <stop offset="1" class="brand-mark__glint" stop-opacity="0" />
        </radialGradient>
      </defs>
      <use href={`#${threads}`} class="brand-mark__threads" />
      {/* The light on the turn, seen only on the threads. */}
      <circle
        data-light
        class="brand-mark__light"
        r="7"
        cx="16"
        cy="16"
        opacity="0"
        fill={`url(#${glow})`}
        mask={`url(#${lit})`}
      />
    </svg>
  );
}

/** Only the custom S is visible. Keep the entire product name selectable as text. */
export function Wordmark() {
  return (
    <span class="brand__name" dir="ltr" role="img" aria-label="SearchUnveil">
      <BrandMark />
      <span class="visually-hidden">S</span>earch<span class="brand__accent">Unveil</span>
    </span>
  );
}

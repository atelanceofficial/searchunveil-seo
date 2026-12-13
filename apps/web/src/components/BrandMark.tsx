import { useEffect, useId, useRef } from 'preact/hooks';
import { AT_REST, lightAt, PLAY, THREADS } from '../art/mark.ts';

const REDUCED = '(prefers-reduced-motion: reduce)';

/** Seconds after the mark first comes into view before it plays. */
const FIRST_PLAY = 0.6;

/** A highlight travels over the fixed S. The paths and their gaps stay intact at every size. */
function BrandMark() {
  const id = useId();
  const threads = `${id}-threads`;
  const lit = `${id}-lit`;
  const glow = `${id}-glow`;
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const root = svg.current;
    if (root === null) return;
    const light = root.querySelector<SVGCircleElement>('[data-light]');
    // The link around the mark, or the line it sits in.
    const host = root.closest('a') ?? root.parentElement;
    let frame = 0;
    let start = -1;
    let visible = false;
    let shown = false;
    let timer = 0;

    const rest = () => {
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
      const { x, y, glow: brightness } = lightAt(time);
      light?.setAttribute('cx', x.toFixed(2));
      light?.setAttribute('cy', y.toFixed(2));
      light?.setAttribute('opacity', brightness.toFixed(3));
      frame = window.requestAnimationFrame(tick);
    };

    const play = () => {
      if (frame !== 0 || !visible || window.matchMedia(REDUCED).matches) return;
      start = -1;
      if (host !== null) host.dataset['playing'] = '';
      frame = window.requestAnimationFrame(tick);
    };

    const motion = window.matchMedia(REDUCED);
    const stop = () => {
      window.clearTimeout(timer);
      window.cancelAnimationFrame(frame);
      frame = 0;
      rest();
    };
    const observer = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      if (!visible) stop();
      if (visible && !shown) {
        shown = true;
        timer = window.setTimeout(play, FIRST_PLAY * 1000);
      }
    });
    observer.observe(root);
    motion.addEventListener('change', stop);
    host?.addEventListener('pointerenter', play);
    host?.addEventListener('focusin', play);
    window.addEventListener('hashchange', play);
    return () => {
      observer.disconnect();
      host?.removeEventListener('pointerenter', play);
      host?.removeEventListener('focusin', play);
      window.removeEventListener('hashchange', play);
      motion.removeEventListener('change', stop);
      stop();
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
      {/* Only the gold strokes catch the travelling light. */}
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

import { useEffect, useRef } from 'preact/hooks';
import { DRAWN_IN, motionAfter, paintThreads, type Canvas } from '../art/threads.ts';

/**
 * Seconds the cover's threads have been on screen during this visit. Kept across pages, so they
 * are drawn in once and then carry on where they were whenever the overview opens again.
 */
let shown = 0;

/** The longest step a frame may take, so that a tab woken after a while doesn't jump. */
const LONGEST_STEP = 0.1;

/**
 * The cover's threads on a canvas at the screen's own resolution.
 *
 * - `moving`: drawn in, then moving slowly; it stops while off screen or in a hidden tab.
 * - `paused`: the drawing as it stands, still.
 * - `still`: the threads at rest, fully drawn, for less motion and for quiet corners.
 */
export function Threads(props: { readonly mode: 'moving' | 'paused' | 'still' }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { mode } = props;

  useEffect(() => {
    const canvas = ref.current;
    if (canvas === null) return;
    const context = canvas.getContext('2d');
    if (context === null) return;
    let size: Canvas = { width: 0, height: 0, density: 1 };
    let frame = 0;
    let last = 0;
    let visible = true;

    const draw = () => {
      paintThreads(context, size, {
        time: mode === 'moving' ? shown : Math.max(shown, DRAWN_IN),
        motion: mode === 'still' ? 0 : motionAfter(shown),
      });
    };

    const fit = () => {
      const density = Math.min(window.devicePixelRatio || 1, 3);
      const width = Math.round(canvas.clientWidth * density);
      const height = Math.round(canvas.clientHeight * density);
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      size = { width, height, density };
      draw();
    };

    const tick = (now: number) => {
      if (last !== 0) shown += Math.min((now - last) / 1000, LONGEST_STEP);
      last = now;
      draw();
      frame = window.requestAnimationFrame(tick);
    };
    const start = () => {
      if (mode !== 'moving' || !visible || frame !== 0) return;
      last = 0;
      frame = window.requestAnimationFrame(tick);
    };
    const stop = () => {
      if (frame !== 0) window.cancelAnimationFrame(frame);
      frame = 0;
    };

    const resized = new ResizeObserver(fit);
    resized.observe(canvas);
    const seen = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      if (visible) start();
      else stop();
    });
    seen.observe(canvas);
    fit();
    start();
    return () => {
      stop();
      resized.disconnect();
      seen.disconnect();
    };
  }, [mode]);

  return <canvas ref={ref} class="threads" />;
}

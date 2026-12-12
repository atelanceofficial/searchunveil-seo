import { useEffect, useRef } from 'preact/hooks';
import { globeRenderer } from '../art/globe.ts';

/** Keep the same frame across navigation and pause, and never redraw an invisible globe. */
let elapsed = 0;

export function Globe({ mode }: { readonly mode: 'still' | 'paused' | 'moving' }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const node = canvas.current;
    const context = node?.getContext('2d');
    if (!node || !context) return;
    const render = globeRenderer(context);
    const draw = () => {
      render(mode === 'still' ? 0 : elapsed);
    };
    let frame = 0,
      last = 0,
      visible = true;
    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      node.width = Math.round(node.clientWidth * dpr);
      node.height = Math.round(node.clientHeight * dpr);
      draw();
    };
    const tick = (now: number) => {
      if (now - last >= 1000 / 30 - 1) {
        if (last !== 0) elapsed += Math.min(0.1, (now - last) / 1000);
        last = now;
        draw();
      }
      frame = requestAnimationFrame(tick);
    };
    const update = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (mode === 'moving' && visible && !document.hidden) frame = requestAnimationFrame(tick);
    };
    const resize = new ResizeObserver(fit);
    const view = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      update();
    });
    document.addEventListener('visibilitychange', update);
    resize.observe(node);
    view.observe(node);
    fit();
    update();
    return () => {
      document.removeEventListener('visibilitychange', update);
      resize.disconnect();
      view.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [mode]);
  return <canvas ref={canvas} class="globe" aria-hidden="true" />;
}

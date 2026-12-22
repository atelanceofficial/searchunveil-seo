import { useEffect, useRef } from 'preact/hooks';
import firstFrame from '../art/earth/first-frame.webp';
import { globeRenderer } from '../art/globe.ts';
import { paintSky } from '../art/sky.ts';
import { useI18n } from '../lib/i18n.tsx';

/** Nebulae are painted once, separately from the spinning planet. */
export function Sky() {
  const { locale } = useI18n();
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const node = canvas.current;
    const context = node?.getContext('2d');
    const earth = node?.parentElement?.querySelector('.globe');
    if (!node || !earth || !context) return;
    let job: AbortController | undefined;
    const draw = () => {
      const bounds = node.getBoundingClientRect();
      const sphere = earth.getBoundingClientRect();
      if (!bounds.width || !bounds.height || !sphere.height) return;
      const ratio = Math.min(1.65, window.devicePixelRatio || 1);
      job?.abort();
      node.hidden = false;
      const current = new AbortController();
      job = current;
      void paintSky(
        context,
        bounds.width,
        bounds.height,
        sphere.left - bounds.left + sphere.width / 2,
        sphere.top - bounds.top + sphere.height / 2,
        sphere.height * 0.43,
        current.signal,
        ratio,
      ).catch(() => {
        // The static gradient under the sky remains available without a canvas.
        if (!current.signal.aborted) node.hidden = true;
      });
    };
    const resize = new ResizeObserver(draw);
    resize.observe(node);
    resize.observe(earth);
    return () => {
      job?.abort();
      resize.disconnect();
    };
  }, [locale]);
  return <canvas ref={canvas} class="hero__sky" aria-hidden="true" />;
}

let elapsed = 0;
let rotation = 0;
function wrap(angle: number) {
  return ((((angle + 180) % 360) + 360) % 360) - 180;
}

/** A native range control gives keyboard and assistive technology access to the same
 * longitude offset that direct manipulation changes. Pausing preserves the selected view. */
export function Globe({
  mode,
  connections,
  deferred,
}: {
  readonly deferred: boolean;
  readonly connections: boolean;
  readonly mode: 'still' | 'paused' | 'moving';
}) {
  const { t } = useI18n();
  const canvas = useRef<HTMLCanvasElement>(null);
  const surface = useRef<HTMLSpanElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const cached = useRef<{
    width: number;
    height: number;
    controller: AbortController;
    paint: ReturnType<typeof globeRenderer>;
  } | null>(null);
  useEffect(
    () => () => {
      cached.current?.controller.abort();
    },
    [],
  );
  useEffect(() => {
    const node = canvas.current;
    if (deferred) return;
    const control = input.current;
    const hit = surface.current;
    const context = node?.getContext('2d');
    if (!node || !context || !control || !hit) return;
    let render: Awaited<ReturnType<typeof globeRenderer>> | undefined;
    let active = true;
    let frame = 0,
      last = 0,
      visible = true,
      velocity = 0;
    let drag: { id: number; x: number; at: number } | null = null;
    // Never queue animation frames. If the user turns the disk during a long
    // draw, use the latest position immediately after the current frame.
    let busy = false;
    let redraw = false;
    const draw = () => {
      const paint = render;
      if (!paint) return;
      if (busy) {
        redraw = true;
        return;
      }
      busy = true;
      redraw = false;
      const current = () => active && render === paint;
      void paint(mode === 'still' ? 0 : elapsed, rotation, connections, current)
        .then(() => {
          if (current() && node.dataset['ready'] !== 'true') node.dataset['ready'] = 'true';
        })
        .catch(() => {
          if (!current()) return;
          render = undefined;
          node.dataset['ready'] = 'fallback';
          cancelAnimationFrame(frame);
        })
        .finally(() => {
          busy = false;
          if (active && redraw) draw();
        });
    };
    const tick = (now: number) => {
      if (!busy && now - last >= 1000 / 30 - 1) {
        const dt = last === 0 ? 0 : Math.min(0.1, (now - last) / 1000);
        elapsed += dt;
        if (Math.abs(velocity) > 0.3) {
          rotation = wrap(rotation + velocity * dt);
          velocity *= Math.exp(-5.6 * dt);
          control.value = String(rotation);
        }
        last = now;
        draw();
      }
      frame = requestAnimationFrame(tick);
    };
    const update = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (render && mode === 'moving' && visible && !document.hidden && !drag)
        frame = requestAnimationFrame(tick);
    };
    let requested: typeof cached.current = null;
    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.round(node.clientWidth * dpr);
      const height = Math.round(node.clientHeight * dpr);
      if (!width || !height) return;
      if (requested?.width === width && requested.height === height) return;
      if (cached.current?.width !== width || cached.current.height !== height) {
        cached.current?.controller.abort();
        const controller = new AbortController();
        cached.current = {
          width,
          height,
          controller,
          paint: globeRenderer(context, width, height, controller.signal),
        };
      }
      const current = cached.current;
      requested = current;
      void current.paint
        .then((paint) => {
          if (!active || current !== cached.current) return;
          render = paint;
          draw();
          update();
        })
        .catch(() => {
          if (!active || current !== cached.current) return;
          cached.current = null;
          if (!render) node.dataset['ready'] = 'fallback';
        });
    };
    const grab = (e: PointerEvent) => {
      if (e.button !== 0 || !e.isPrimary) return;
      e.preventDefault();
      velocity = 0;
      drag = { id: e.pointerId, x: e.clientX, at: e.timeStamp };
      hit.setPointerCapture(e.pointerId);
      hit.setAttribute('data-dragging', '');
      update();
    };
    const move = (e: PointerEvent) => {
      if (drag?.id !== e.pointerId) return;
      const dx = e.clientX - drag.x;
      const delta = (dx * 155) / Math.max(1, control.clientWidth);
      const speed = (delta * 1000) / Math.max(9, e.timeStamp - drag.at);
      velocity = 0.43 * velocity + 0.57 * Math.min(180, Math.max(-180, speed));
      rotation = wrap(rotation + delta);
      control.value = String(rotation);
      drag.x = e.clientX;
      drag.at = e.timeStamp;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    };
    const drop = (e: PointerEvent) => {
      if (drag?.id !== e.pointerId) return;
      if (e.timeStamp - drag.at > 80 || e.type === 'pointercancel') velocity = 0;
      drag = null;
      hit.removeAttribute('data-dragging');
      draw();
      update();
    };
    const turn = () => {
      velocity = 0;
      rotation = control.valueAsNumber;
      draw();
    };
    control.value = String(rotation);
    hit.addEventListener('pointerdown', grab);
    hit.addEventListener('pointermove', move);
    hit.addEventListener('pointerup', drop);
    hit.addEventListener('pointercancel', drop);
    hit.addEventListener('lostpointercapture', drop);
    control.addEventListener('input', turn);
    const resize = new ResizeObserver(fit);
    const view = new IntersectionObserver((entries) => {
      visible = entries.at(-1)?.isIntersecting ?? false;
      update();
    });
    document.addEventListener('visibilitychange', update);
    view.observe(node);
    // Image requests started during page initialization can hold the web
    // view's loading indicator open. The HTML frame covers this short handoff.
    const start = () => {
      resize.observe(node);
      fit();
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => {
      window.removeEventListener('load', start);
      active = false;
      document.removeEventListener('visibilitychange', update);
      hit.removeEventListener('pointerdown', grab);
      hit.removeEventListener('pointermove', move);
      hit.removeEventListener('pointerup', drop);
      hit.removeEventListener('pointercancel', drop);
      hit.removeEventListener('lostpointercapture', drop);
      control.removeEventListener('input', turn);
      hit.removeAttribute('data-dragging');
      resize.disconnect();
      view.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [mode, connections, deferred]);
  return (
    <>
      <canvas ref={canvas} class="globe" aria-hidden="true" />
      <img
        class="globe-poster"
        src={firstFrame}
        alt=""
        fetchPriority="high"
        width="736"
        height="460"
      />
      <input
        type="range"
        class="globe-turn"
        dir="ltr"
        min="-180"
        max="180"
        step="1"
        ref={input}
        aria-label={t.t('ui.home.rotate')}
      />
      <span class="globe-drag" ref={surface} aria-hidden="true" />
    </>
  );
}

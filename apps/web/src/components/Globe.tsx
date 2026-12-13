import { useEffect, useRef } from 'preact/hooks';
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
    const draw = () => {
      const bounds = node.getBoundingClientRect();
      const sphere = earth.getBoundingClientRect();
      if (!bounds.width || !bounds.height || !sphere.height) return;
      const ratio = Math.min(1.65, window.devicePixelRatio || 1);
      node.width = Math.round(bounds.width * ratio);
      node.height = Math.round(bounds.height * ratio);
      context.scale(ratio, ratio);
      paintSky(
        context,
        bounds.width,
        bounds.height,
        sphere.left - bounds.left + sphere.width / 2,
        sphere.top - bounds.top + sphere.height / 2,
        sphere.height * 0.43,
      );
    };
    const resize = new ResizeObserver(draw);
    resize.observe(node);
    resize.observe(earth);
    return () => {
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
export function Globe({ mode }: { readonly mode: 'still' | 'paused' | 'moving' }) {
  const { t } = useI18n();
  const canvas = useRef<HTMLCanvasElement>(null);
  const surface = useRef<HTMLSpanElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const cached = useRef<ReturnType<typeof globeRenderer> | null>(null);
  useEffect(() => {
    const node = canvas.current;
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
    const draw = () => {
      render?.(mode === 'still' ? 0 : elapsed, rotation);
    };
    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(node.clientWidth * dpr);
      const h = Math.round(node.clientHeight * dpr);
      if (node.width === w && node.height === h) return;
      node.width = w;
      node.height = h;
      draw();
    };
    const tick = (now: number) => {
      if (now - last >= 1000 / 30 - 1) {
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
      visible = entries.some((e) => e.isIntersecting);
      update();
    });
    document.addEventListener('visibilitychange', update);
    resize.observe(node);
    view.observe(node);
    fit();
    cached.current ??= globeRenderer(context);
    void cached.current
      .then((paint) => {
        if (!active) return;
        render = paint;
        draw();
        node.dataset['ready'] = 'true';
        update();
      })
      .catch(() => {
        cached.current = null;
        if (active) node.dataset['ready'] = 'fallback';
      });
    return () => {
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
  }, [mode]);
  return (
    <>
      <canvas ref={canvas} class="globe" aria-hidden="true" />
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
      <span class="globe-help" aria-hidden="true">
        <svg
          viewBox="0 0 30 20"
          fill="none"
          stroke="currentColor"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="1.25"
        >
          <circle cx="15" cy="10" r="8.25" />
          <path d="M7 6C-3 8 1 14 15 14S33 8 23 6M12 11l3 3-3 3" />
        </svg>
        {t.t('ui.home.drag')}
      </span>
    </>
  );
}

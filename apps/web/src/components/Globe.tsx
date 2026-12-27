import { useEffect, useRef } from 'preact/hooks';
import poster from '../earth/poster.webp';
import { createPace } from '../earth/pace.ts';
import { createEarth, type Earth, type EarthPictures } from '../earth/renderer.ts';
import { FILL, firstLook, POSTER, sunAt, wrapDegrees, type Spot } from '../earth/sun.ts';
import { useI18n } from '../lib/i18n.tsx';

import clouds from '../earth/clouds.avif';
import day from '../earth/day.webp';
import night from '../earth/night.webp';
import smallClouds from '../earth/clouds-small.avif';
import smallDay from '../earth/day-small.webp';
import smallNight from '../earth/night-small.webp';

/** Degrees the reader drifts each second, slower than anyone would notice at once. */
const DRIFT = 0.32;
/** Seconds the still picture takes to turn into this very moment. */
const ARRIVAL = 4.2;
const FRAME = 1000 / 30;

/** Only one size is ever requested. The standalone file carries the large one alone. */
function pictures(): EarthPictures {
  const small =
    import.meta.env.MODE !== 'standalone' && window.matchMedia('(max-width: 53rem)').matches;
  return small ? { day: smallDay, night: smallNight, clouds: smallClouds } : { day, night, clouds };
}

const eased = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);

function between(from: Spot, to: Spot, share: number): Spot {
  return {
    latitude: from.latitude + (to.latitude - from.latitude) * share,
    longitude: wrapDegrees(from.longitude + wrapDegrees(to.longitude - from.longitude) * share),
  };
}

// The view survives a visit to another page of the app.
let rotation = 0;
let travelled = 0;
let arrived = 0;

/**
 * The Earth in the light of this moment: the sun stands where it stands now, the seas, clouds and
 * city lights are satellite pictures. A native range control gives keyboards and assistive
 * technology the same turn that dragging gives.
 */
export function Globe({
  mode,
  deferred,
}: {
  readonly deferred: boolean;
  readonly mode: 'still' | 'paused' | 'moving';
}) {
  const { t } = useI18n();
  const canvas = useRef<HTMLCanvasElement>(null);
  const surface = useRef<HTMLSpanElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const wake = useRef<(() => void) | null>(null);
  const current = useRef(mode);
  current.current = mode;

  useEffect(() => {
    wake.current?.();
  }, [mode]);

  useEffect(() => {
    const node = canvas.current;
    const control = input.current;
    const hit = surface.current;
    if (deferred || !node || !control || !hit) return;
    const stop = new AbortController();
    const { signal } = stop;
    const pace = createPace();
    let earth: Earth | undefined;
    let density = 1;
    let frame = 0;
    let last = 0;
    let visible = true;
    let velocity = 0;
    let drag: { id: number; x: number; at: number } | null = null;

    const give = () => {
      cancelAnimationFrame(frame);
      earth?.dispose();
      earth = undefined;
      node.dataset['ready'] = 'fallback';
    };
    const draw = () => {
      if (earth === undefined) return;
      const now = new Date();
      const look = firstLook(now);
      // A picture that stands still shows this moment, also when it is stopped on the way there.
      if (current.current !== 'moving') arrived = 1;
      const share = eased(arrived);
      const over = between(POSTER.over, look, share);
      try {
        earth.draw({
          over: {
            latitude: over.latitude,
            longitude: wrapDegrees(over.longitude - travelled - rotation),
          },
          sun: between(POSTER.sun, sunAt(now), share),
          drift: travelled * 0.05,
        });
        if (node.dataset['ready'] !== 'true') node.dataset['ready'] = 'true';
        // "The Earth right now" stands beside it only from here on.
        if (arrived === 1 && node.dataset['now'] !== 'true') node.dataset['now'] = 'true';
      } catch {
        give();
      }
    };
    const fit = () => {
      if (earth === undefined) return;
      const box = node.clientWidth;
      if (box === 0) return;
      const size = Math.round(box * Math.min(window.devicePixelRatio || 1, 2) * density);
      if (node.width !== size) {
        node.width = size;
        node.height = size;
      }
      earth.place(size / 2, size / 2, (size / 2) * FILL);
      draw();
    };
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (now - last < FRAME - 2) return;
      const passed = last === 0 ? 0 : Math.min(0.1, (now - last) / 1000);
      if (last !== 0) {
        // Drawing at half the screen's pace: count what one screen frame would have taken.
        const next = pace.frame(Math.max(1, (now - last) / 2));
        if (next.hopeless) {
          give();
          return;
        }
        if (next.density !== density) {
          density = next.density;
          fit();
        }
      }
      last = now;
      if (arrived < 1) arrived = Math.min(1, arrived + passed / ARRIVAL);
      else if (!drag) travelled = wrapDegrees(travelled + DRIFT * passed);
      if (Math.abs(velocity) > 0.3) {
        rotation = wrapDegrees(rotation + velocity * passed);
        velocity *= Math.exp(-4.2 * passed);
        control.value = String(rotation);
      }
      draw();
    };
    const update = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (earth && current.current === 'moving' && visible && !document.hidden && !drag)
        frame = requestAnimationFrame(tick);
      else draw();
    };
    wake.current = update;

    const grab = (event: PointerEvent) => {
      if (event.button !== 0 || !event.isPrimary) return;
      event.preventDefault();
      velocity = 0;
      drag = { id: event.pointerId, x: event.clientX, at: event.timeStamp };
      hit.setPointerCapture(event.pointerId);
      hit.setAttribute('data-dragging', '');
      update();
    };
    const move = (event: PointerEvent) => {
      if (drag?.id !== event.pointerId) return;
      const delta = ((event.clientX - drag.x) * 140) / Math.max(1, control.clientWidth);
      const speed = (delta * 1000) / Math.max(9, event.timeStamp - drag.at);
      velocity = 0.43 * velocity + 0.57 * Math.min(160, Math.max(-160, speed));
      rotation = wrapDegrees(rotation + delta);
      control.value = String(rotation);
      drag = { id: drag.id, x: event.clientX, at: event.timeStamp };
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    };
    const drop = (event: PointerEvent) => {
      if (drag?.id !== event.pointerId) return;
      if (event.timeStamp - drag.at > 80 || event.type === 'pointercancel') velocity = 0;
      drag = null;
      hit.removeAttribute('data-dragging');
      update();
    };
    const turn = () => {
      velocity = 0;
      rotation = control.valueAsNumber;
      draw();
    };
    control.value = String(rotation);
    hit.addEventListener('pointerdown', grab, { signal });
    hit.addEventListener('pointermove', move, { signal });
    for (const kind of ['pointerup', 'pointercancel', 'lostpointercapture'] as const)
      hit.addEventListener(kind, drop, { signal });
    control.addEventListener('input', turn, { signal });
    document.addEventListener('visibilitychange', update, { signal });
    node.addEventListener('webglcontextlost', give, { signal });

    const resize = new ResizeObserver(fit);
    const view = new IntersectionObserver((entries) => {
      visible = entries.at(-1)?.isIntersecting ?? false;
      update();
    });
    view.observe(node);
    // Large pictures wait until the page itself has arrived; the still frame covers the handoff.
    const start = () => {
      createEarth(node, pictures(), signal).then(
        (ready) => {
          if (signal.aborted) {
            ready.dispose();
            return;
          }
          earth = ready;
          resize.observe(node);
          fit();
          update();
        },
        () => {
          if (!signal.aborted) node.dataset['ready'] = 'fallback';
        },
      );
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true, signal });
    return () => {
      stop.abort();
      wake.current = null;
      hit.removeAttribute('data-dragging');
      resize.disconnect();
      view.disconnect();
      cancelAnimationFrame(frame);
      earth?.dispose();
    };
  }, [deferred]);

  return (
    <>
      <img class="globe-poster" src={poster} alt="" fetchPriority="high" width="960" height="960" />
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
      <span class="globe-drag" ref={surface} title={t.t('ui.home.drag')} aria-hidden="true" />
    </>
  );
}

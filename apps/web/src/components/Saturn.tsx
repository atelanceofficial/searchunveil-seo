import { useEffect, useRef, useState } from 'preact/hooks';
import { saturnLight } from '../art/saturn.ts';
import { useI18n } from '../lib/i18n.tsx';
import { useArtPaused, useReducedMotion } from '../lib/motion.ts';
import { Icon } from './Icon.tsx';
import daylight from '../art/hubble-saturn.jpg';
import rings from '../art/saturn.jpg';
import '../styles/saturn.css';

// Use three paths for the entire field, with identical positions in the static and live views.
function starlight(count: number, seed: number) {
  let state = seed;
  const next = () => (state = (state * 16807) % 2147483647) / 2147483647;
  return Array.from(
    { length: count },
    () => `M${String(Math.round(next() * 1200))} ${String(Math.round(next() * 340))}h.01`,
  ).join('');
}

const dust = starlight(320, 8329);
const ice = starlight(108, 946);
const amber = starlight(43, 2303);
const sunlightThreshold = 0.72;

/** Hubble's 2019 cloud belts inside Cassini's backlit rings. The light brightens once. */
export function Saturn() {
  const frame = useRef<HTMLDivElement>(null);
  const surface = useRef<HTMLCanvasElement>(null);
  const iceLight = useRef<HTMLCanvasElement>(null);
  const elapsed = useRef(0);
  const [paused, setPaused] = useArtPaused('saturn');
  const [active, setActive] = useState(false);
  const [light, setLight] = useState<ReturnType<typeof saturnLight>>(null);
  const reduced = useReducedMotion();
  const playing = active && !paused && !reduced;
  const { t } = useI18n();
  const label = t.t(paused ? 'ui.home.saturn.play' : 'ui.home.saturn.pause');

  useEffect(() => {
    const node = frame.current;
    if (!node || !('IntersectionObserver' in window)) return;
    const [backlight, clouds] = node.querySelectorAll('img');
    if (!backlight || !clouds) return;
    let visible = false;
    const update = () => {
      setActive(visible && !document.hidden && node.dataset['exposure'] === 'day');
    };
    document.addEventListener('visibilitychange', update);
    const observer = new IntersectionObserver(
      (entries) => {
        // A direct link can deliver the initial and final scroll positions in one batch.
        const latest = entries.at(-1);
        if (!latest) return;
        visible = latest.intersectionRatio >= 0.02;
        if (latest.intersectionRatio >= sunlightThreshold) node.dataset['arrived'] = 'true';
        update();
      },
      { threshold: [0.02, sunlightThreshold] },
    );
    // Reveal the two exposures together. Cassini alone is still a complete scene.
    const photos = [backlight, clouds];
    const compose = () => {
      if (!photos.every((photo) => photo.complete)) return;
      if (!backlight.naturalWidth) return;
      node.dataset['exposure'] = clouds.naturalWidth ? 'day' : 'night';
      observer.observe(node);
    };
    node.dataset['exposure'] = 'waiting';
    for (const photo of photos) {
      photo.addEventListener('load', compose);
      photo.addEventListener('error', compose);
    }
    compose();
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
      for (const photo of photos) {
        photo.removeEventListener('load', compose);
        photo.removeEventListener('error', compose);
      }
    };
  }, []);

  useEffect(() => {
    const atmosphere = surface.current;
    const band = iceLight.current;
    if (!active || reduced || !atmosphere || !band) {
      setLight(null);
      return;
    }
    const resize = new ResizeObserver(() => {
      const draw = saturnLight(atmosphere, band);
      draw?.(elapsed.current);
      setLight(() => draw);
    });
    resize.observe(band);
    return () => {
      resize.disconnect();
    };
  }, [active, reduced]);

  useEffect(() => {
    if (!playing || !light) return;
    let last = 0,
      frameId = 0;
    const tick = (stamp: number) => {
      if (stamp - last >= 1000 / 24 - 1) {
        if (last) elapsed.current += Math.min(0.1, (stamp - last) / 1000);
        last = stamp;
        light(elapsed.current);
      }
      frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frameId);
    };
  }, [playing, light]);

  return (
    <div class="saturn-stage">
      <div ref={frame} class="saturn" aria-hidden="true" data-moving={playing ? 'yes' : 'no'}>
        <svg
          class="saturn__sky"
          viewBox="0 0 1200 340"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
          stroke-linecap="round"
        >
          <path d={dust} stroke="#a6c5fa" stroke-width=".8" opacity=".4" />
          <path d={ice} stroke="#d4e7ff" stroke-width="1.1" opacity=".58" />
          <path d={amber} stroke="#ffde9e" stroke-width="1.25" opacity=".7" />
        </svg>
        <div class="saturn__camera">
          <div class="saturn__portrait">
            <img
              class="saturn__rings"
              loading="lazy"
              decoding="async"
              width="2766"
              height="1364"
              src={rings}
              alt=""
            />
            <div class="saturn__globe">
              <img
                loading="lazy"
                decoding="async"
                width="2560"
                height="1828"
                src={daylight}
                alt=""
              />
              <canvas ref={surface} class="saturn__atmosphere" />
            </div>
            <canvas ref={iceLight} class="saturn__ice" />
            <div class="saturn__sun" />
          </div>
        </div>
      </div>
      {light && !reduced && (
        <button
          type="button"
          class="motion-toggle"
          aria-label={label}
          title={label}
          onClick={() => {
            setPaused(!paused);
          }}
        >
          <Icon name={paused ? 'play' : 'pause'} />
        </button>
      )}
    </div>
  );
}

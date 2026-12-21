import { useEffect, useRef, useState } from 'preact/hooks';
import ngc1300 from '../art/ngc1300.webp';
import { useI18n } from '../lib/i18n.tsx';
import { useArtPaused } from '../lib/motion.ts';
import { useSceneImages } from '../lib/scene-images.ts';
import { Icon } from './Icon.tsx';
import '../styles/galaxy.css';

// A fixed seed keeps foreground stars in the same places at each visit.
function sky(count: number, seed: number) {
  let state = seed;
  const next = () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
  return Array.from({ length: count }, (_, i) => ({
    x: Math.round(next() * 1200),
    y: Math.round(next() * 700),
    size: 0.36 + Math.pow(next(), 4) * 1.25,
    brightness: 0.28 + next() * 0.7,
    hue: i % 5 === 0 ? '#ffe2a8' : '#c8e4ff',
  }));
}

const depths = [sky(160, 3103), sky(48, 92021)];

/** Hubble's image is fixed on its central bar. Two independent foreground layers convey depth. */
export function Galaxy({ reduced }: { readonly reduced: boolean }) {
  const { t } = useI18n();
  const [paused, setPaused] = useArtPaused('galaxy');
  const [active, setActive] = useState(false);
  const art = useRef<HTMLElement>(null);
  const photos = useSceneImages(art);
  const state = !photos ? 'waiting' : photos[0] ? 'ready' : 'fallback';
  const label = t.t(paused ? 'ui.home.galaxy.play' : 'ui.home.galaxy.pause');
  useEffect(() => {
    const node = art.current;
    if (!node || state !== 'ready' || reduced || paused) return;
    let visible = false;
    const update = () => {
      setActive(visible && !document.hidden);
    };
    const view = new IntersectionObserver((entries) => {
      visible = entries.at(-1)?.isIntersecting ?? false;
      update();
    });
    view.observe(node);
    document.addEventListener('visibilitychange', update);
    return () => {
      view.disconnect();
      document.removeEventListener('visibilitychange', update);
      setActive(false);
    };
  }, [paused, reduced, state]);
  return (
    <figure
      ref={art}
      class="galaxy"
      data-art={state}
      data-moving={active && !paused && !reduced ? 'yes' : 'no'}
    >
      <div class="galaxy__field" aria-hidden="true">
        <div class="galaxy__scene">
          <img
            data-src={ngc1300}
            width="2260"
            height="1290"
            loading="lazy"
            decoding="async"
            alt=""
          />
        </div>
        {state === 'ready' &&
          depths.map((stars, layer) => (
            <svg
              key={layer}
              class="galaxy__depth"
              viewBox="0 0 1200 700"
              preserveAspectRatio="xMidYMid slice"
            >
              {stars.map(({ x, y, size, brightness, hue }, i) => (
                <circle key={i} cx={x} cy={y} r={size} opacity={brightness} fill={hue} />
              ))}
              {layer === 0 ? null : (
                <g class="galaxy__star" fill="#ebf6ff">
                  <circle cx="262" cy="118" r="2.1" />
                  <circle cx="885" cy="469" r="2.4" />
                  <circle cx="370" cy="541" r="1.9" />
                </g>
              )}
            </svg>
          ))}
      </div>
      <figcaption>
        <div dir="ltr" lang="en">
          <a
            href="https://science.nasa.gov/asset/hubble/barred-spiral-galaxy-ngc-1300/"
            rel="noreferrer"
            target="_blank"
          >
            NASA/Hubble · NGC 1300 <Icon name="external" />
          </a>
        </div>
        {reduced || state !== 'ready' ? null : (
          <button
            class="motion-toggle"
            type="button"
            title={label}
            aria-label={label}
            onClick={() => {
              setPaused(!paused);
            }}
          >
            <Icon name={paused ? 'play' : 'pause'} />
          </button>
        )}
      </figcaption>
    </figure>
  );
}

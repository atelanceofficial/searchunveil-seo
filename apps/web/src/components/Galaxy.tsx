import { useEffect, useRef, useState } from 'preact/hooks';
import ngc1300 from '../art/ngc1300.webp';
import { useI18n } from '../lib/i18n.tsx';
import { useArtPaused } from '../lib/motion.ts';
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
  const label = t.t(paused ? 'ui.home.galaxy.play' : 'ui.home.galaxy.pause');
  useEffect(() => {
    const node = art.current;
    if (!node || reduced || paused) return;
    let visible = false;
    const update = () => {
      setActive(visible && !document.hidden);
    };
    const view = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      update();
    });
    view.observe(node);
    document.addEventListener('visibilitychange', update);
    return () => {
      view.disconnect();
      document.removeEventListener('visibilitychange', update);
      setActive(false);
    };
  }, [paused, reduced]);
  return (
    <figure ref={art} class="galaxy" data-moving={active && !paused && !reduced ? 'yes' : 'no'}>
      <div class="galaxy__field" aria-hidden="true">
        <div class="galaxy__scene">
          <img src={ngc1300} width="2260" height="1290" decoding="async" alt="" />
        </div>
        {depths.map((stars, layer) => (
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
              <path
                fill="#e2f1ff"
                d="M262 104l1.6 12.4 12.4 1.6-12.4 1.6L262 132l-1.6-12.4-12.4-1.6 12.4-1.6zM885 458l1.2 9.8 9.8 1.2-9.8 1.2L885 480l-1.2-9.8-9.8-1.2 9.8-1.2zM370 532l1 8 8 1-8 1-1 8-1-8-8-1 8-1z"
              />
            )}
          </svg>
        ))}
      </div>
      <figcaption>
        <div dir="ltr" lang="en">
          <a href="https://esahubble.org/images/opo0501a/" rel="noreferrer" target="_blank">
            Hubble · NGC 1300 <Icon name="external" />
          </a>
          <span>
            NASA, ESA, and The Hubble Heritage Team (STScI/AURA)
            {' · '}
            <a href="https://creativecommons.org/licenses/by/4.0/" rel="noreferrer" target="_blank">
              CC BY 4.0
            </a>
          </span>
        </div>
        {reduced ? null : (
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

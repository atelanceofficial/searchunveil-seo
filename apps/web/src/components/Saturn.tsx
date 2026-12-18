import { useEffect, useRef } from 'preact/hooks';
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

  useEffect(() => {
    const node = frame.current;
    if (!node || !('IntersectionObserver' in window)) return;
    const [backlight, clouds] = node.querySelectorAll('img');
    if (!backlight || !clouds) return;
    const observer = new IntersectionObserver(
      (entries) => {
        // A direct link can deliver the initial and final scroll positions in one batch.
        const latest = entries.at(-1);
        if (!latest || latest.intersectionRatio < sunlightThreshold) return;
        observer.disconnect();
        node.dataset['arrived'] = 'true';
      },
      { threshold: sunlightThreshold },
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
      for (const photo of photos) {
        photo.removeEventListener('load', compose);
        photo.removeEventListener('error', compose);
      }
    };
  }, []);

  return (
    <div ref={frame} class="saturn" aria-hidden="true">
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
            <img loading="lazy" decoding="async" width="2560" height="1828" src={daylight} alt="" />
          </div>
          <div class="saturn__sun" />
        </div>
      </div>
    </div>
  );
}

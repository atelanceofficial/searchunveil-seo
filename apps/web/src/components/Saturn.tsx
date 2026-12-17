import { useEffect, useRef } from 'preact/hooks';
import saturn from '../art/saturn.jpg';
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

/** Cassini's backlit mosaic (PIA08329). The solar glint brightens once on arrival. */
export function Saturn() {
  const frame = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = frame.current;
    const image = node?.querySelector('img');
    if (!node || !image || !('IntersectionObserver' in window)) return;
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
    // Wait for the planet first so the light never shines over an empty sky.
    const watch = () => {
      observer.observe(node);
    };
    if (image.complete && image.naturalWidth > 0) watch();
    else image.addEventListener('load', watch, { once: true });
    return () => {
      observer.disconnect();
      image.removeEventListener('load', watch);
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
          <img src={saturn} width="2766" height="1364" loading="lazy" decoding="async" alt="" />
          <div class="saturn__sun" />
        </div>
      </div>
    </div>
  );
}

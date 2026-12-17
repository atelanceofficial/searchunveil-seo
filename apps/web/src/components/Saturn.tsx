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
    // On a slow connection, never show a detached point of sunlight before the planet.
    const illuminate = () => {
      if (image.naturalWidth > 0) node.dataset['arrived'] = 'true';
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry || entry.intersectionRatio < sunlightThreshold) return;
        observer.disconnect();
        if (image.complete) illuminate();
        else image.addEventListener('load', illuminate, { once: true });
      },
      { threshold: sunlightThreshold },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      image.removeEventListener('load', illuminate);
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

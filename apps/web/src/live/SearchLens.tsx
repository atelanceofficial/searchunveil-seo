import { useState } from 'preact/hooks';
import day from '../art/lens-day.webp';
import night from '../art/lens-night.webp';
import type { ThemePreference } from '../lib/theme.ts';

/** Both renders have identical geometry. The light follows the two brightest filaments
 * and then the inner Einstein ring. All positions use the plate's 1000 × 300 frame. */
const paths = [
  'M419 181 Q406 164 375 171 C338 179 300 199 247 191 S164 165 67 250',
  'M576 109 C606 136 642 94 703 83 S811 100 943 86',
];

function Reflections() {
  return (
    <svg class="lens-light" viewBox="0 0 1000 300" fill="none" focusable="false">
      <defs>
        <radialGradient id="lens-glow">
          <stop stop-color="#fff" />
          <stop offset=".16" stop-color="#fff0d2" stop-opacity=".67" />
          <stop offset=".43" stop-color="#fff0d2" stop-opacity=".26" />
          <stop offset="1" stop-color="#fff0d2" stop-opacity="0" />
        </radialGradient>
        <g id="lens-glint">
          <circle r="33" fill="url(#lens-glow)" />
          <path
            d="M-25 0L-4 -1Q-1 -1 -1 -4L0 -17L1 -4Q1 -1 4 -1L25 0L4 1Q1 1 1 4L0 17L-1 4Q-1 1 -4 1Z"
            fill="#fff"
          />
        </g>
      </defs>
      {paths.map((d, index) => (
        <g class={index === 0 ? 'lens-cool' : 'lens-warm'} key={index}>
          <g class="lens-current" stroke-linecap="round" stroke="currentColor">
            {/* Draw from the ring outwards. A decreasing distance moves the brighter
                short strokes ahead of the diffuse tails as they approach the ring. */}
            <path d={d} pathLength={100} stroke-width="18" stroke-dasharray="2 140" opacity=".09" />
            <path d={d} pathLength={100} stroke-width="8" stroke-dasharray="5 140" opacity=".26" />
            <path
              d={d}
              pathLength={100}
              stroke-width="1.6"
              stroke-dasharray="16 140"
              opacity=".56"
            />
            <path
              d={d}
              pathLength={100}
              stroke-width="2.5"
              stroke-dasharray="7 140"
              opacity=".73"
            />
            <path
              d={d}
              pathLength={100}
              stroke-width="3.8"
              stroke-dasharray=".65 140"
              stroke="#fff"
            />
          </g>
        </g>
      ))}
      <g class="lens-rim">
        <g transform="translate(419 181) rotate(-8)">
          <use href="#lens-glint" />
        </g>
        <g transform="translate(576 109) rotate(-8)">
          <use href="#lens-glint" />
        </g>
      </g>
      <g class="lens-core" transform="translate(500 150) rotate(-28)">
        <ellipse fill="url(#lens-glow)" rx="58" ry="35" />
        <use href="#lens-glint" transform="scale(.62)" />
      </g>
    </svg>
  );
}

/** The art is complete without animation. Never float a shine over an unpainted plate. */
export function SearchLens({ theme }: { readonly theme: ThemePreference }) {
  const source = theme === 'dark' ? night : day;
  const [loaded, setLoaded] = useState('');
  return (
    <div class="live-lens" aria-hidden="true">
      <div class="lens-plate">
        <img
          width="1800"
          height="540"
          alt=""
          src={source}
          fetchPriority="high"
          decoding="sync"
          onLoad={() => {
            setLoaded(source);
          }}
          onError={() => {
            setLoaded('');
          }}
        />
        {loaded === source && <Reflections />}
      </div>
    </div>
  );
}

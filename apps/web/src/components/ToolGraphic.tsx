import { useId } from 'preact/hooks';
import '../styles/tool-graphic.css';

type Kind = 'review' | 'mentions' | 'visibility';

const gold = '#ffcf85';
const mist = '#96d5ef';
const flare = 'M-9 0Q-.8 -.8 0 -9Q.8 -.8 9 0Q.8 .8 0 9Q-.8 .8 -9 0Z';

/** These drawings explain the tool's role. None of the marks represent reported data. */
export function ToolGraphic({ kind }: { readonly kind: Kind }) {
  const id = useId();
  const paint = (name: string) => `url(#${id}-${name})`;
  function light(x: number, y: number, scale = 1, warm = true) {
    return (
      <g transform={`translate(${x} ${y}) scale(${scale})`}>
        <circle r="29" fill={paint(warm ? 'amber' : 'ice')} />
        <circle r="10" fill={paint(warm ? 'amber' : 'ice')} />
        <path fill={warm ? '#fff1d1' : '#def7ff'} d={flare} />
        <circle r="1.85" fill="white" />
      </g>
    );
  }

  function review() {
    // Orthographic projection. Translate in screen space so the planes remain parallel.
    const plane = 'matrix(.92 -.255 .78 .565 0 -14)';
    return (
      <>
        <g stroke={mist} stroke-width=".7" opacity=".36" stroke-dasharray="2 5">
          <path d="M-253 24l201 60 289-79M-235 -6l286-78 198 61M-254 67L159-47M-145 54l348-96" />
          <path d="M-161 -18v65M-60 53v40M161 -8v51M60 -82v48" />
        </g>
        {[31, 16].map((dy, i) => (
          <g key={dy} transform={`translate(0 ${dy}) ${plane}`} opacity={i ? '.75' : '.44'}>
            <rect
              x="-120"
              y="-66"
              width="240"
              height="132"
              rx="10"
              fill="#10273a"
              stroke={mist}
              stroke-width="1.15"
            />
            <rect
              x="-112"
              y="-58"
              width="224"
              height="116"
              rx="6"
              stroke={mist}
              stroke-dasharray="2 4"
              opacity=".53"
            />
            <path d="M-88 66h47M71 66h21" stroke={mist} stroke-width="2.5" />
          </g>
        ))}
        <g transform={plane}>
          <rect
            x="-120"
            y="-66"
            width="240"
            height="132"
            rx="10"
            fill={paint('pane')}
            stroke={paint('edge')}
            stroke-width="1.6"
          />
          <path d="M-120 -44H120" stroke={gold} opacity=".55" />
          {[-105, -97, -89].map((x) => (
            <circle key={x} cx={x} cy="-55" r="2.2" fill={gold} />
          ))}
          <path
            d="M-43 -55h91M90 -55h12"
            stroke="#c3deea"
            opacity=".58"
            stroke-width="3"
            stroke-linecap="round"
          />
          <rect
            x="-105"
            y="-30"
            width="80"
            height="61"
            rx="5"
            fill="#84bbd1"
            fill-opacity=".16"
            stroke="#9ad5ec"
            stroke-opacity=".63"
          />
          <path
            d="M-104 19L-82 -8L-63 9L-50 -4L-25 16"
            stroke="#c6eaff"
            stroke-width="2"
            stroke-linejoin="round"
          />
          <circle cx="-65" cy="-16" r="5" fill={gold} />
          <path d="M-7 -21h88M-7 -8h58" stroke={gold} stroke-width="6" stroke-linecap="round" />
          <path
            d="M-7 7h110M-7 17h96M-7 27h73M-104 48h116"
            stroke="#c0d9e9"
            stroke-width="3.3"
            stroke-linecap="round"
            opacity=".7"
          />
          <rect x="62" y="42" width="42" height="10" rx="4" fill={gold} opacity=".83" />
          <g class="tool-graphic__scan">
            <rect x="-119" y="-41" width="238" height="49" fill={paint('beam')} />
            <path d="M-148 8H148" stroke={gold} stroke-width="7" opacity=".14" />
            <path d="M-148 8H148" stroke="#fff1c8" stroke-width="1.5" />
            {light(-120, 8, 1.2)}
            {light(120, 8, 1.2)}
          </g>
        </g>
        {light(-161, 18, 0.6, false)}
        {light(-59, 83, 0.54, false)}
        {light(88, -56, 0.76)}
      </>
    );
  }

  function mentions() {
    const frame =
      'M-60 -48H60Q79 -48 79 -29V17Q79 36 60 36H-15L-46 55L-42 36H-60Q-79 36 -79 17V-29Q-79 -48 -60 -48Z';
    const quote =
      'M-16 4V-7Q-16 -20 -3 -23V-16Q-9 -14 -9 -8H-3V4ZM4 4V-7Q4 -20 17 -23V-16Q11 -14 11 -8H17V4Z';
    return (
      <>
        {Array.from({ length: 6 }, (_, i) => (
          <path
            key={i}
            d={`M-257 24C-216 ${-34 + i * 4} -132 -94 -88 -21S42 100 114 16S210 -42 265 18`}
            fill="none"
            stroke={paint('thread')}
            opacity={i === 0 ? 0.96 : 0.24}
            transform={`rotate(${i * 2})`}
            stroke-width={i === 0 ? 1.2 : 0.8}
          />
        ))}
        <path
          d="M-214 -10C-170 77 -72 93 0 0S159-65 212 8"
          stroke={mist}
          stroke-dasharray="2 5"
          opacity=".53"
        />
        {[-1, 1].map((side) => (
          <g
            key={side}
            transform={`translate(${side * 149} ${side * 17}) rotate(${side * 6}) scale(.69)`}
          >
            <path d={frame} fill="#142430" stroke={mist} stroke-width="1.6" />
            <path d={quote} transform="translate(-41 0)" fill={mist} />
            <path
              d="M-11 -17H57M-11 -4H36M-54 16H19"
              stroke={mist}
              opacity=".61"
              stroke-width="5"
              stroke-linecap="round"
            />
          </g>
        ))}
        <g transform="translate(0 -7) scale(1.07)">
          <path
            d={frame}
            transform="translate(0 7)"
            fill="#171e21"
            stroke={gold}
            stroke-opacity=".32"
          />
          <path d={frame} fill={paint('pane')} stroke={paint('edge')} stroke-width="1.4" />
          <path d={quote} transform="translate(0 -1) scale(1.24)" fill="#ffdb99" />
          <path d="M-30 18H30" stroke={gold} opacity=".8" stroke-width="3" stroke-linecap="round" />
        </g>
        {light(-89, -22, 0.75)}
        {light(-108, 48, 0.63, false)}
        {light(108, 23, 0.77)}
        {light(155, -47, 0.55, false)}
        {light(63, -58, 0.94)}
      </>
    );
  }

  function visibility() {
    const spark = 'M0 -76C9 -20 20 -9 76 0C20 9 9 20 0 76C-9 20 -20 9 -76 0C-20 -9 -9 -20 0 -76Z';
    return (
      <>
        {[-18, -11, 12, 19].map((angle, i) => (
          <g key={angle} transform={`rotate(${angle})`}>
            <ellipse
              rx={186 + i * 7}
              ry={34 + i * 5}
              stroke={paint('edge')}
              stroke-dasharray={i === 2 ? '2 5' : undefined}
              stroke-opacity={i === 0 || i === 2 ? 0.85 : 0.5}
            />
            {light((i % 2 ? 1 : -1) * (186 + i * 7), 0, 0.65, i % 2 === 0)}
          </g>
        ))}
        <g stroke={mist} stroke-opacity=".44" stroke-width=".7">
          <circle r="84" stroke-dasharray="1 5" />
          <circle r="60" opacity=".5" />
        </g>
        <circle r="91" fill={paint('amber')} />
        <g fill={paint('pane')} stroke={gold} stroke-linejoin="round">
          <path
            d={spark}
            fill={paint('edge')}
            transform="rotate(45) scale(.72)"
            stroke-opacity=".3"
          />
          <path d={spark} fill="#302721" />
          {Array.from({ length: 8 }, (_, i) => (
            <path
              key={i}
              d={spark}
              transform={`scale(${0.95 - i * 0.087})`}
              stroke-width={0.95 + i * 0.12}
              stroke={i === 0 ? '#fff3cd' : gold}
              fill={paint('amber')}
            />
          ))}
        </g>
        {light(0, 0, 1.45)}
        {light(47, -46, 1.18)}
        {light(-72, 1, 0.64)}
        {light(-109, -52, 0.7, false)}
        {light(128, 53, 0.62, false)}
      </>
    );
  }

  return (
    <svg
      key={kind}
      class="tool-graphic"
      width="100%"
      height="100%"
      viewBox="-285 -98 570 196"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={id + '-edge'} x2="1" y2=".35">
          <stop stop-color={mist} />
          <stop offset=".38" stop-color="#eed6ac" />
          <stop offset=".78" stop-color={gold} />
          <stop offset="1" stop-color="#d39050" />
        </linearGradient>
        <linearGradient id={id + '-pane'} x2="1" y2=".36">
          <stop stop-color="#152a39" />
          <stop offset=".47" stop-color="#19212a" />
          <stop offset="1" stop-color="#413427" />
        </linearGradient>
        <linearGradient id={id + '-thread'}>
          <stop stop-color={mist} stop-opacity="0" />
          <stop offset=".15" stop-color={mist} />
          <stop offset=".84" stop-color={gold} />
          <stop offset="1" stop-color={gold} stop-opacity="0" />
        </linearGradient>
        <linearGradient id={id + '-beam'} x2="0" y2="1">
          <stop stop-color="#fbb155" stop-opacity="0" />
          <stop offset=".84" stop-color="#fbb155" stop-opacity=".28" />
          <stop offset="1" stop-color="#ffecba" stop-opacity=".75" />
        </linearGradient>
        {(['amber', 'ice'] as const).map((name) => (
          <radialGradient key={name} id={id + '-' + name}>
            <stop stop-color={name === 'amber' ? gold : mist} stop-opacity=".84" />
            <stop
              offset=".33"
              stop-color={name === 'amber' ? '#ffab49' : '#589ecd'}
              stop-opacity=".3"
            />
            <stop
              offset="1"
              stop-color={name === 'amber' ? '#ff9441' : '#337db4'}
              stop-opacity="0"
            />
          </radialGradient>
        ))}
      </defs>
      <ellipse rx="255" ry="93" opacity=".26" fill={paint('ice')} />
      <ellipse rx="156" ry="93" opacity=".28" fill={paint('amber')} />
      {Array.from({ length: 78 }, (_, i) => (
        <circle
          key={i}
          cx={Math.sin(i * 303) * Math.cos(i * 22) * 249}
          cy={Math.sin(13 * i) * Math.cos(i * 7) * 92}
          r={i % 4 === 0 ? 1 : 0.6}
          fill={i % 3 ? mist : gold}
          opacity={0.26 + (i % 6) * 0.1}
        />
      ))}
      {kind === 'review' ? review() : kind === 'mentions' ? mentions() : visibility()}
    </svg>
  );
}

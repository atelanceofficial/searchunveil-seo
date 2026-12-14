import { useId, useLayoutEffect, useRef } from 'preact/hooks';
import { animateGraphic, orbitAt, orbits, type GraphicKind } from '../art/tool-motion.ts';
import { useArtPaused, useReducedMotion } from '../lib/motion.ts';
import { useI18n } from '../lib/i18n.tsx';
import { Icon } from './Icon.tsx';
import '../styles/tool-graphic.css';

const gold = '#ffd38b';
const mist = '#9bd6ed';
const flare = 'M-10 0Q-.9 -.9 0 -10Q.9 -.9 10 0Q.9 .9 0 10Q-.9 .9 -10 0Z';
const spark = 'M0 -75C9 -21 21 -9 75 0C21 9 9 21 0 75C-9 21 -21 9 -75 0C-21 -9 -9 -21 0 -75Z';
const plane = 'matrix(.99 -.236 .79 .64 0 -17)';
const screen = { x: -120, y: -66, width: 240, height: 132, rx: 11 } as const;
const frame =
  'M-60 -48H60Q79 -48 79 -29V17Q79 36 60 36H-15L-46 55L-42 36H-60Q-79 36 -79 17V-29Q-79 -48 -60 -48Z';
const quote =
  'M-18 5V-6Q-18 -20 -4 -24L-3 -18Q-11 -15 -11 -8H-4Q-2 -8 -2 -6V5Q-2 7 -4 7H-16Q-18 7 -18 5ZM4 5V-6Q4 -20 18 -24L19 -18Q11 -15 11 -8H18Q20 -8 20 -6V5Q20 7 18 7H6Q4 7 4 5Z';

function useDrawing(kind: GraphicKind, paused: boolean, reduced: boolean) {
  const ref = useRef<SVGSVGElement>(null);
  const elapsed = useRef(0);
  // Cancel the next frame in the same render that changes the play button.
  useLayoutEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    const draw = animateGraphic(svg, kind);
    draw(reduced ? 0 : elapsed.current);
    if (reduced || paused) return;

    let last = 0;
    let visible = false;
    let frame = 0;
    const advance = (now: number) => {
      if (now - last >= 1000 / 30 - 1) {
        if (last) elapsed.current += Math.min(0.08, (now - last) / 1000);
        draw(elapsed.current);
        last = now;
      }
      frame = requestAnimationFrame(advance);
    };
    const update = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (visible && !document.hidden) frame = requestAnimationFrame(advance);
    };
    const view = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      update();
    });
    document.addEventListener('visibilitychange', update);
    view.observe(svg);
    return () => {
      view.disconnect();
      document.removeEventListener('visibilitychange', update);
      cancelAnimationFrame(frame);
    };
  }, [paused, reduced, kind]);
  return ref;
}

export function ToolGraphic({ kind }: { readonly kind: GraphicKind }) {
  const { t } = useI18n();
  const [paused, setPaused] = useArtPaused('tool');
  const reduced = useReducedMotion();
  const ref = useDrawing(kind, paused, reduced);
  const label = t.t(paused ? 'ui.home.tool.play' : 'ui.home.tool.pause');
  const id = useId();
  const paint = (name: string) => `url(#${id}-${name})`;

  function light(x: number, y: number, scale = 1, warm = true) {
    return (
      <g transform={`translate(${x} ${y}) scale(${scale})`}>
        <circle r="30" fill={paint(warm ? 'amber' : 'ice')} />
        <circle r="9" fill={paint(warm ? 'amber' : 'ice')} />
        <path fill={warm ? '#fff1d1' : '#e7fcff'} d={flare} />
        <circle r="2" fill="white" />
      </g>
    );
  }

  function review() {
    return (
      <>
        <g stroke={mist} stroke-width=".75" opacity=".36" stroke-dasharray="2 5">
          <path d="M-268 8L42 -67 270 -2M-266 54L34 -21 248 44M-263 -42L-34 65 263 -17M-163 -43L-163 31M170 -14V45" />
        </g>
        <ellipse cx="0" cy="51" rx="181" ry="37" fill={paint('ice')} opacity=".18" />
        {[34, 17].map((dy, i) => (
          <g key={dy} data-pane="" transform={`translate(0 ${dy})`}>
            <g transform={plane}>
              <rect {...screen} y="-62" fill="#101d2e" stroke={mist} opacity=".34" />
              <rect
                {...screen}
                fill={paint('glass')}
                stroke={mist}
                stroke-opacity={i ? '.78' : '.48'}
                stroke-width="1.25"
              />
              <rect
                x="-111"
                y="-57"
                width="222"
                height="114"
                rx="6"
                stroke={mist}
                stroke-dasharray="2 5"
                opacity=".52"
              />
              <path d="M-100 66h42M33 66h39" stroke={mist} opacity=".59" stroke-width="2.6" />
              {light(i ? -120 : -109, i ? -22 : 66, 0.68, false)}
            </g>
          </g>
        ))}
        <g data-pane="">
          <g transform={plane}>
            <rect
              {...screen}
              y="-62"
              fill="#202534"
              stroke={paint('edge')}
              stroke-opacity=".58"
              stroke-width="1.2"
            />
            <rect {...screen} fill={paint('pane')} stroke={paint('edge')} stroke-width="1.8" />
            <g clip-path={paint('window')}>
              <path d="M-120 -44H120" stroke={gold} opacity=".58" />
              {[-105, -97, -89].map((x) => (
                <circle key={x} cx={x} cy="-55" r="2.2" fill={gold} />
              ))}
              <rect x="-49" y="-59" width="98" height="8" rx="4" fill="#b5d7fa" opacity=".14" />
              <path
                d="M-38 -55h76M90 -55h12"
                stroke="#c3deea"
                opacity=".7"
                stroke-width="2.7"
                stroke-linecap="round"
              />
              <rect
                x="-105"
                y="-30"
                width="80"
                height="61"
                rx="5"
                fill={paint('glass')}
                stroke="#9ad5ec"
                stroke-opacity=".72"
              />
              <path d="M-104 23L-81 -5L-58 18L-43 4L-26 19V28H-104Z" fill={mist} opacity=".16" />
              <path
                d="M-104 23L-81 -5L-58 18L-43 4L-26 19"
                stroke="#c6eaff"
                stroke-width="2"
                stroke-linejoin="round"
              />
              <circle cx="-62" cy="-15" r="6" fill={gold} />
              <g stroke-linecap="round">
                <path d="M-7 -21h88M-7 -8h58" stroke={gold} stroke-width="6.4" />
                <path
                  d="M-7 7h110M-7 17h96M-7 27h73M-104 48h116"
                  stroke="#c0d9e9"
                  stroke-width="3.3"
                  opacity=".73"
                />
              </g>
              <rect x="62" y="42" width="42" height="10" rx="4" fill={gold} opacity=".88" />
              <g data-reflection="">
                <path d="M-64 -70 H21 L90 70 H5Z" fill={paint('sheen')} />
              </g>
            </g>
            <g data-beam="">
              <rect x="-119" y="-24" width="238" height="48" fill={paint('beam')} />
              <path d="M-148 0H148" stroke={gold} stroke-width="6" opacity=".18" />
              <path d="M-148 0H148" stroke="#ffedc9" stroke-width="1.7" />
              {light(-120, 0, 1.12)}
              {light(120, 0, 1.12)}
            </g>
          </g>
        </g>
      </>
    );
  }

  function mentions() {
    return (
      <>
        {[-1, 1].map((side, i) => (
          <g key={side} transform={`scale(${side} 1)`}>
            {Array.from({ length: 7 }, (_, n) => (
              <path
                key={n}
                d={`M270 ${17 + n * 5} Q190 ${-132 + n * 6} 92 ${-14 + n * 4} T-16 56`}
                stroke={paint('thread')}
                opacity={n === 0 ? 0.7 : 0.26 - n * 0.023}
                stroke-width={n === 0 ? 1.3 : 0.9}
              />
            ))}
            <path
              data-route=""
              d="M159 14 C133 83 64 82 19 20"
              stroke={i ? gold : mist}
              stroke-dasharray="2 5"
              opacity=".64"
            />
            <g>{light(0, 0, 0.94, i === 1)}</g>
          </g>
        ))}
        {[-1, 1].map((side) => (
          <g key={side} data-message="">
            <g transform={`translate(${side * 151} ${side * 15}) rotate(${side * 7}) scale(.715)`}>
              <path
                d={frame}
                transform="translate(0 5)"
                fill="#07131d"
                stroke={mist}
                stroke-opacity=".28"
              />
              <path d={frame} fill={paint('glass')} stroke={mist} stroke-width="1.6" />
              <path d={quote} transform="translate(-44 1) scale(.92)" fill="#acdcee" />
              <path
                d="M-11 -17H55M-11 -4H34M-57 18H19"
                stroke={mist}
                opacity=".68"
                stroke-width="5"
                stroke-linecap="round"
              />
              {light(side * 65, -47, 0.93, false)}
            </g>
          </g>
        ))}
        <g data-message="">
          <g transform="translate(0 -7) scale(1.09)">
            <path
              d={frame}
              transform="translate(0 7)"
              fill="#151e29"
              stroke={paint('edge')}
              stroke-opacity=".5"
            />
            <path d={frame} fill={paint('pane')} stroke={paint('edge')} stroke-width="1.65" />
            <path
              d={frame}
              transform="translate(0 -.4) scale(.949 .913)"
              stroke={paint('edge')}
              opacity=".24"
            />
            <path d="M-78 -23Q-78 -47 -59 -47H45 Q-16 -6 -78 10Z" fill={paint('sheen')} />
            <g data-quote="">
              <ellipse rx="57" ry="43" fill={paint('amber')} opacity=".16" />
              <path d={quote} transform="translate(-1 2) scale(1.24)" fill="#714820" />
              <path
                d={quote}
                transform="translate(-1 0) scale(1.24)"
                fill={paint('foil')}
                stroke="#fff1c5"
                stroke-opacity=".6"
                stroke-width=".65"
              />
            </g>
            <path
              d="M-32 21H32"
              stroke={gold}
              opacity=".87"
              stroke-width="2.6"
              stroke-linecap="round"
            />
            {light(-79, -9, 0.68, false)}
            {light(57, -48, 0.96)}
            {light(76, 26, 0.61)}
          </g>
        </g>
      </>
    );
  }

  // Split each orbit around the central lens for real occlusion, including its moving light.
  function sky(near: boolean) {
    return orbits.map(({ rx, ry, tilt }, i) => {
      const point = orbitAt(i, 0);
      const tone = i === 1 ? mist : gold;
      return (
        <g key={i} transform={`rotate(${tilt})`}>
          <path
            d={`M${rx} 0 A${rx} ${ry} 0 0 ${near ? 1 : 0} ${-rx} 0`}
            stroke={paint('edge')}
            stroke-opacity={near ? 0.75 : 0.52}
            stroke-dasharray={i === 2 ? '2 5' : undefined}
          />
          <g data-planet={near ? 'near' : 'far'} opacity={point.near === near ? 1 : 0}>
            <path
              d={point.trail}
              stroke={tone}
              stroke-width="1.4"
              stroke-linecap="round"
              opacity=".8"
            />
            <g transform={point.transform}>{light(0, 0, 1.1, i !== 1)}</g>
          </g>
        </g>
      );
    });
  }

  function visibility() {
    return (
      <>
        <circle r="91" fill={paint('amber')} opacity=".35" />
        <g data-dial="" stroke={mist} stroke-width=".8" opacity=".58">
          <circle r="83" stroke-dasharray="1 5" />
          <circle r="64" opacity=".42" />
          {Array.from({ length: 24 }, (_, n) => (
            <path key={n} d={n % 3 ? 'M0 -79V-76' : 'M0 -80V-72'} transform={`rotate(${n * 15})`} />
          ))}
        </g>
        {sky(false)}
        <g stroke={gold} stroke-linejoin="round">
          <path
            data-lens=""
            d={spark}
            fill={paint('edge')}
            transform="rotate(45) scale(.74)"
            stroke-opacity=".4"
          />
          <g data-star="">
            <path d={spark} fill="#372819" stroke="#fff0bf" stroke-width="1.6" />
            <path d={spark} fill={paint('foil')} opacity=".94" />
            {[0, 90, 180, 270].map((angle) => (
              <g key={angle} transform={`rotate(${angle})`} stroke="none">
                <path
                  d="M0 0V-75C4 -46 9 -31 18.75 -20Z"
                  fill="#824624"
                  opacity={angle === 270 ? 0.36 : 0.53}
                />
                <path
                  d="M0 0V-75C-4 -46 -9 -31 -18.75 -20Z"
                  fill="#fff0be"
                  opacity={angle === 90 ? 0.26 : 0.58}
                />
              </g>
            ))}
            {Array.from({ length: 7 }, (_, i) => (
              <path
                key={i}
                d={spark}
                transform={`scale(${0.94 - i * 0.093})`}
                stroke-width={0.92 + i * 0.12}
                stroke={i % 2 ? '#ffc679' : '#fff0c6'}
                stroke-opacity=".85"
                fill={paint('amber')}
              />
            ))}
            <path d={spark} transform="scale(.34)" fill="#ffebba" />
          </g>
        </g>
        {light(0, 0, 1.65)}
        {sky(true)}
        {light(93, -39, 0.68)}
        {light(-105, -49, 0.59, false)}
        {light(130, 48, 0.59, false)}
      </>
    );
  }

  return (
    <>
      <svg
        ref={ref}
        class="tool-graphic"
        data-kind={kind}
        data-paused={paused}
        width="100%"
        height="100%"
        viewBox="-285 -104 570 208"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <clipPath id={id + '-window'}>
            <rect {...screen} />
          </clipPath>
          <linearGradient id={id + '-edge'} x2="1" y2=".36">
            <stop stop-color="#85bada" />
            <stop offset=".21" stop-color="#d9f4ff" />
            <stop offset=".51" stop-color="#ffecbe" />
            <stop offset=".79" stop-color={gold} />
            <stop offset="1" stop-color="#c5813b" />
          </linearGradient>
          <linearGradient id={id + '-pane'} x2="1" y2=".45">
            <stop stop-color="#28516c" />
            <stop offset=".26" stop-color="#172e40" />
            <stop offset=".55" stop-color="#16212d" />
            <stop offset=".88" stop-color="#493528" />
            <stop offset="1" stop-color="#694c30" />
          </linearGradient>
          <linearGradient id={id + '-glass'} x2=".68" y2="1">
            <stop stop-color="#304e66" />
            <stop offset=".4" stop-color="#183045" />
            <stop offset="1" stop-color="#0b1728" />
          </linearGradient>
          <linearGradient id={id + '-sheen'}>
            <stop stop-color="#d1f0ff" stop-opacity="0" />
            <stop offset=".67" stop-color="#d1f0ff" stop-opacity=".11" />
            <stop offset="1" stop-color="#fff6dd" stop-opacity=".018" />
          </linearGradient>
          <linearGradient id={id + '-foil'} x2=".64" y2="1">
            <stop stop-color="#f5be6c" />
            <stop offset=".34" stop-color="#fff3cd" />
            <stop offset=".63" stop-color="#ffc56d" />
            <stop offset="1" stop-color="#d78837" />
          </linearGradient>
          <linearGradient id={id + '-thread'}>
            <stop stop-color={mist} stop-opacity="0" />
            <stop offset=".46" stop-color={mist} />
            <stop offset=".77" stop-color={gold} />
            <stop offset="1" stop-color={gold} stop-opacity="0" />
          </linearGradient>
          <linearGradient id={id + '-beam'} x2="0" y2="1">
            <stop stop-color="#fab35a" stop-opacity="0" />
            <stop offset=".4" stop-color="#ffb951" stop-opacity=".29" />
            <stop offset=".5" stop-color="#ffecba" stop-opacity=".83" />
            <stop offset=".6" stop-color="#ffb951" stop-opacity=".29" />
            <stop offset="1" stop-color="#fbb155" stop-opacity="0" />
          </linearGradient>
          {(['amber', 'ice'] as const).map((name) => (
            <radialGradient key={name} id={id + '-' + name}>
              <stop stop-color={name === 'amber' ? gold : mist} stop-opacity=".87" />
              <stop
                offset=".33"
                stop-color={name === 'amber' ? '#ffa639' : '#6fbce8'}
                stop-opacity=".32"
              />
              <stop
                offset="1"
                stop-color={name === 'amber' ? '#ff932c' : '#2878b2'}
                stop-opacity="0"
              />
            </radialGradient>
          ))}
        </defs>
        <ellipse cx="-69" cy="2" rx="211" ry="102" fill={paint('ice')} opacity=".28" />
        <ellipse cx="76" rx="161" ry="96" fill={paint('amber')} opacity=".24" />
        {Array.from({ length: 94 }, (_, i) => (
          <circle
            key={i}
            cx={Math.sin(i * 303) * Math.cos(i * 22) * 256}
            cy={Math.sin(13 * i) * Math.cos(i * 7) * 98}
            r={i % 4 === 0 ? 0.95 : 0.58}
            fill={i % 3 ? mist : gold}
            opacity={0.25 + (i % 6) * 0.095}
          />
        ))}
        {kind === 'review' ? review() : kind === 'mentions' ? mentions() : visibility()}
      </svg>
      {reduced ? null : (
        <button
          class="motion-toggle"
          type="button"
          aria-label={label}
          title={label}
          onClick={() => {
            setPaused(!paused);
          }}
        >
          <Icon name={paused ? 'play' : 'pause'} />
        </button>
      )}
    </>
  );
}

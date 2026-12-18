import { useId, useLayoutEffect, useRef } from 'preact/hooks';
import { animateGraphic, type GraphicKind } from '../art/tool-motion.ts';
import { useArtPaused, useReducedMotion } from '../lib/motion.ts';
import { useI18n } from '../lib/i18n.tsx';
import { AssistantThought, type SourceKey } from './AssistantThought.tsx';
import { PageInspection } from './PageInspection.tsx';
import { Icon } from './Icon.tsx';
import '../styles/tool-graphic.css';

const gold = '#ffd38b';
const mist = '#9bd6ed';
const frame =
  'M-60 -48H60Q79 -48 79 -29V17Q79 36 60 36H-15L-46 55L-42 36H-60Q-79 36 -79 17V-29Q-79 -48 -60 -48Z';
const quote =
  'M-18 5V-6Q-18 -20 -4 -24L-3 -18Q-11 -15 -11 -8H-4Q-2 -8 -2 -6V5Q-2 7 -4 7H-16Q-18 7 -18 5ZM4 5V-6Q4 -20 18 -24L19 -18Q11 -15 11 -8H18Q20 -8 20 -6V5Q20 7 18 7H6Q4 7 4 5Z';

function useDrawing(kind: GraphicKind, paused: boolean, reduced: boolean, poster: boolean) {
  const ref = useRef<SVGSVGElement>(null);
  const elapsed = useRef(0);
  // Cancel the next frame in the same render that changes the play button.
  useLayoutEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    const draw = animateGraphic(svg, kind);
    // Let each masthead settle after one short pass. Only the tool
    // shelf loops, with a shared play / pause control.
    const limit = poster ? 4.2 : Infinity;
    draw(reduced ? 0 : elapsed.current);
    if (reduced || paused || elapsed.current >= limit) return;

    let last = 0;
    let visible = false;
    let frame = 0;
    const advance = (now: number) => {
      if (now - last >= 1000 / 30 - 1) {
        if (last) {
          const step = (now - last) / 1000;
          elapsed.current = Math.min(
            limit,
            elapsed.current + (poster ? step : Math.min(0.08, step)),
          );
        }
        draw(elapsed.current);
        last = now;
      }
      if (elapsed.current < limit) frame = requestAnimationFrame(advance);
    };
    const update = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (visible && !document.hidden && elapsed.current < limit)
        frame = requestAnimationFrame(advance);
    };
    const view = new IntersectionObserver((entries) => {
      visible = entries.at(-1)?.isIntersecting ?? false;
      update();
    });
    document.addEventListener('visibilitychange', update);
    view.observe(svg);
    return () => {
      view.disconnect();
      document.removeEventListener('visibilitychange', update);
      cancelAnimationFrame(frame);
    };
  }, [paused, reduced, kind, poster]);
  return ref;
}

export function ToolGraphic({
  kind,
  poster = false,
  selected,
}: {
  readonly kind: GraphicKind;
  readonly poster?: boolean;
  readonly selected?: SourceKey;
}) {
  const { t } = useI18n();
  const [paused, setPaused] = useArtPaused('tool');
  const reduced = useReducedMotion() || (poster && kind === 'mentions');
  const ref = useDrawing(kind, paused, reduced, poster);
  const label = t.t(paused ? 'ui.home.tool.play' : 'ui.home.tool.pause');
  return (
    <>
      <svg
        ref={ref}
        class="tool-graphic"
        data-kind={kind}
        data-studio={kind === 'mentions' ? undefined : ''}
        data-paused={paused}
        width="100%"
        height="100%"
        viewBox={kind === 'mentions' ? '-285 -104 570 208' : '-300 -150 600 300'}
        fill="none"
        role={kind === 'visibility' ? 'img' : undefined}
        aria-label={kind === 'visibility' ? 'ChatGPT, Claude, Gemini, Perplexity' : undefined}
        aria-hidden={kind === 'visibility' ? undefined : true}
        focusable="false"
      >
        {kind !== 'mentions' && <Starlight />}
        {kind === 'review' ? (
          <PageInspection />
        ) : kind === 'visibility' ? (
          <AssistantThought selected={selected} />
        ) : (
          <MentionDrawing />
        )}
      </svg>
      {reduced || poster ? null : (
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

// The same fixed points keep the two studio scenes visually connected.
function Starlight() {
  return (
    <g>
      {Array.from({ length: 68 }, (_, i) => (
        <circle
          key={i}
          cx={Math.sin(i * 143) * 268 + Math.sin(22 * i) * 20}
          cy={Math.sin(i * 107) * 120 - 19}
          r={i % 5 === 0 ? 1.07 : 0.65}
          fill={i % 4 === 0 ? '#ffe0ae' : '#c5e6ff'}
          opacity={0.16 + (i % 5) * 0.078}
        />
      ))}
    </g>
  );
}

function MentionDrawing() {
  const id = useId();
  const paint = (name: string) => `url(#${id}-${name})`;

  function light(x: number, y: number, scale = 1, warm = true) {
    return (
      <g transform={`translate(${x} ${y}) scale(${scale})`}>
        <circle r="30" fill={paint(warm ? 'amber' : 'ice')} />
        <circle r="9" fill={paint(warm ? 'amber' : 'ice')} />
        <ellipse rx="10" ry="1.1" fill={warm ? '#fff1d1' : '#e7fcff'} opacity=".66" />
        <circle r="2" fill="white" />
      </g>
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

  return (
    <>
      <defs>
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
      {mentions()}
    </>
  );
}

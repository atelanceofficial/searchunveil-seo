import { useId } from 'preact/hooks';
import mounts from '../art/assistant-sources.webp';
import { brandMarks } from '../art/brand-marks.ts';

// The centers are projected from the four glass mounts. Each route starts
// on the rim of its assistant and finishes on the shared citation.
export const sources = [
  {
    key: 'openai',
    name: 'ChatGPT',
    x: -194.67,
    y: 42.34,
    tone: '#d9efff',
    route: 'M-195 -5 C-195 -58 -161 -48 -139 -82',
  },
  {
    key: 'claude',
    name: 'Claude',
    x: -64.89,
    y: 53.34,
    tone: '#ff976e',
    route: 'M-65 6 C-65 -15 -42 -10 -42 -33',
  },
  {
    key: 'gemini',
    name: 'Gemini',
    x: 64.89,
    y: 53.34,
    tone: '#9ebaff',
    route: 'M65 6 C65 -15 42 -10 42 -33',
  },
  {
    key: 'perplexity',
    name: 'Perplexity',
    x: 194.67,
    y: 42.34,
    tone: '#7ce5e2',
    route: 'M195 -5 C195 -58 161 -48 139 -82',
  },
] as const;
const pearls = [
  [-102, -30, 22],
  [-121, -20, 15],
  [-137, -14, 10],
] as const;

export type SourceKey = (typeof sources)[number]['key'];

export function AssistantThought({ selected }: { readonly selected?: SourceKey | undefined }) {
  const id = useId();
  const paint = (name: string) => 'url(#' + id + '-' + name + ')';
  return (
    <g text-anchor="middle" direction="ltr">
      <defs>
        <radialGradient id={id + '-gemini'} cx=".13" cy=".22" r=".76">
          <stop stop-color="#ea4335" />
          <stop offset=".3" stop-color="#ef5144" />
          <stop offset=".46" stop-color="#ffc84b" />
          <stop offset=".56" stop-color="#42ba76" />
          <stop offset=".76" stop-color="#50a9fc" />
          <stop offset="1" stop-color="#4785ff" />
        </radialGradient>
        <radialGradient id={id + '-gold'}>
          <stop stop-color="#fff5ce" />
          <stop offset=".29" stop-color="#ffce6d" stop-opacity=".52" />
          <stop offset="1" stop-color="#ffaf45" stop-opacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="0" cy="-69" rx="223" ry="81" fill={paint('gold')} opacity=".22" />
      <image href={mounts} x="-300" y="-150" width="600" height="300" />
      {sources.map(({ key, name, x, y, tone, route }) => (
        <g key={key} data-source={key} data-current={key === selected || undefined}>
          <defs>
            <linearGradient id={id + '-' + key + '-link'} x1="0" y1="1" x2="0" y2="0">
              <stop stop-color={tone} />
              <stop offset=".57" stop-color="#f4e8d4" />
              <stop offset="1" stop-color="#efb869" />
            </linearGradient>
            <radialGradient id={id + '-' + key + '-light'}>
              <stop stop-color={tone} stop-opacity=".92" />
              <stop offset=".27" stop-color={tone} stop-opacity=".48" />
              <stop offset="1" stop-color={tone} stop-opacity="0" />
            </radialGradient>
          </defs>
          <path d={route} stroke={tone} stroke-width="8" stroke-opacity=".075" />
          <path d={route} stroke={tone} stroke-width="3.5" stroke-opacity=".16" />
          <path d={route} data-link="" stroke={paint(key + '-link')} stroke-width="1.7" />
          {key === selected && (
            <g>
              <path
                d={route}
                class="citation-streak"
                pathLength="1"
                stroke="#fff1b4"
                stroke-width="3.4"
                stroke-linecap="round"
              />
              <circle cx={x} cy={y} r="54" stroke="#ffcf77" stroke-opacity=".13" stroke-width="9" />
              <circle cx={x} cy={y} r="54" stroke="#ffdf9f" stroke-width="2.25" />
            </g>
          )}
          <g data-light-trail="">
            <circle r="21" fill={paint(key + '-light')} />
            <circle r="5.4" fill={tone} opacity=".37" />
            <circle r="2.8" fill="#fffdf2" />
          </g>
          <g data-assistant={key} transform={'translate(' + String(x) + ' ' + String(y) + ')'}>
            <path
              d={brandMarks[key]}
              transform="scale(2.39) translate(-12 -12)"
              fill={key === 'gemini' ? paint('gemini') : key === 'openai' ? '#fff' : tone}
            />
          </g>
          {selected === undefined && (
            <text
              x={x}
              y="129"
              font-size="20"
              font-weight="520"
              letter-spacing="-.32"
              fill="currentColor"
            >
              {name}
            </text>
          )}
        </g>
      ))}
      <g data-thought="">
        <circle data-citation="" cx="-91" cy="-77" r="43" fill={paint('gold')} />
        <text
          x="31"
          y="-67.8"
          font-size="27"
          font-weight="560"
          letter-spacing="-.36"
          fill="#fff8e5"
        >
          example.com
        </text>
        {pearls.map(([x, y, r]) => (
          <g key={x} transform={'translate(' + String(x) + ' ' + String(y) + ')'}>
            <circle data-thought-dot="" r={r} fill={paint('gold')} />
          </g>
        ))}
      </g>
    </g>
  );
}

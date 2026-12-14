import { useId } from 'preact/hooks';
import { brandMarks } from '../art/brand-marks.ts';

// The four marks keep their original proportions. Leave the lower corners clear
// for the animation control in both writing directions.
const sources = [
  { key: 'openai', x: -202, y: -47, tone: '#cee7f5', route: 'M-166 -47 C-121 -47 -130 -9 -78 -9' },
  { key: 'perplexity', x: 153, y: 59, tone: '#72dfdc', route: 'M117 59 C76 59 112 17 66 17' },
  { key: 'claude', x: -153, y: 59, tone: '#ffad76', route: 'M-117 59 C-76 59 -112 17 -66 17' },
  { key: 'gemini', x: 202, y: -47, tone: '#9dbaff', route: 'M166 -47 C121 -47 130 -9 78 -9' },
] as const;

const cloud =
  'M-60 29 C-80 29 -92 16 -92 -2 C-92 -18 -80 -32 -65 -34 C-65 -53 -47 -66 -30 -61 C-14 -86 25 -83 38 -58 C57 -63 74 -48 73 -30 C100 -20 98 19 71 27 C67 44 47 50 32 42 C19 58 -10 57 -21 44 C-39 53 -57 44 -60 29Z';

/** A shared thought. The marks stay still as the light travels along each path. */
export function AssistantThought() {
  const id = useId();
  const paint = (name: string) => `url(#${id}-${name})`;

  return (
    <g>
      <defs>
        <linearGradient id={id + '-rim'} x1="0" x2=".84" y2="1">
          <stop stop-color="#abdef4" />
          <stop offset=".22" stop-color="#fff2ca" />
          <stop offset=".44" stop-color="#f0ac53" />
          <stop offset=".74" stop-color="#ffe4a6" />
          <stop offset="1" stop-color="#c38243" />
        </linearGradient>
        <linearGradient id={id + '-cloud'} x1=".1" y1=".07" x2=".9" y2="1">
          <stop stop-color="#536070" />
          <stop offset=".27" stop-color="#233344" />
          <stop offset=".56" stop-color="#1c2533" />
          <stop offset=".87" stop-color="#4b3426" />
          <stop offset="1" stop-color="#9b643a" />
        </linearGradient>
        <linearGradient id={id + '-tile'} x1=".16" y1="0" x2=".6" y2="1">
          <stop stop-color="#294159" />
          <stop offset=".44" stop-color="#132537" />
          <stop offset="1" stop-color="#0a121f" />
        </linearGradient>
        <linearGradient id={id + '-edge'} x1=".2" y1="0" x2=".58" y2="1">
          <stop stop-color="white" stop-opacity=".82" />
          <stop offset=".34" stop-color="white" stop-opacity=".06" />
          <stop offset=".78" stop-color="#fff" stop-opacity=".1" />
          <stop offset="1" stop-color="#fff" stop-opacity=".5" />
        </linearGradient>
        <linearGradient id={id + '-glint'} x1=".1" x2=".86" y2=".5">
          <stop stop-color="#d1efff" stop-opacity=".2" />
          <stop offset=".78" stop-color="#e0f3ff" stop-opacity="0" />
        </linearGradient>
        <radialGradient id={id + '-gold'} cx=".37" cy=".22" r=".79">
          <stop stop-color="#fffbe2" />
          <stop offset=".55" stop-color="#ffe1a5" />
          <stop offset="1" stop-color="#df9441" />
        </radialGradient>
        <radialGradient id={id + '-aura'}>
          <stop stop-color="#ffcc69" stop-opacity=".66" />
          <stop offset=".45" stop-color="#ffab50" stop-opacity=".23" />
          <stop offset="1" stop-color="#f3a950" stop-opacity="0" />
        </radialGradient>
        <radialGradient id={id + '-gemini'} cx=".13" cy=".22" r=".76">
          <stop stop-color="#ea4335" />
          <stop offset=".3" stop-color="#ef5144" />
          <stop offset=".46" stop-color="#ffc84b" />
          <stop offset=".56" stop-color="#42ba76" />
          <stop offset=".76" stop-color="#50a9fc" />
          <stop offset="1" stop-color="#4785ff" />
        </radialGradient>
        <clipPath id={id + '-outline'}>
          <path d={cloud} />
        </clipPath>
      </defs>
      <ellipse rx="151" ry="110" cy="-8" fill={paint('aura')} opacity=".48" />
      {sources.map(({ key, route, x, y, tone }) => (
        <g key={key} data-source={key}>
          <defs>
            <linearGradient
              id={id + key + '-link'}
              gradientUnits="userSpaceOnUse"
              x1={x}
              x2="0"
              y1={y}
              y2="0"
            >
              <stop stop-color={tone} />
              <stop offset=".68" stop-color="#ffdd96" />
            </linearGradient>
            <radialGradient id={id + key + '-light'}>
              <stop stop-color={tone} stop-opacity=".87" />
              <stop offset=".27" stop-color={tone} stop-opacity=".34" />
              <stop offset="1" stop-color={tone} stop-opacity="0" />
            </radialGradient>
          </defs>
          <path d={route} stroke={tone} stroke-width="8" stroke-opacity=".075" />
          <path d={route} data-link="" stroke={`url(#${id}${key}-link)`} stroke-width="1.8" />
          <g data-light-trail="">
            <circle r="20" fill={`url(#${id}${key}-light)`} />
            <circle r="5.2" fill={tone} opacity=".35" />
            <circle r="2.7" fill="#fffbeb" />
          </g>
          <g data-assistant={key} transform={`translate(${x} ${y})`}>
            <circle r="71" fill={`url(#${id}${key}-light)`} opacity=".36" />
            <rect
              x="-37"
              y="-34"
              width="74"
              height="74"
              rx="22"
              fill="#040915"
              stroke={tone}
              stroke-opacity=".24"
            />
            <rect
              x="-37"
              y="-37"
              width="74"
              height="74"
              rx="22"
              fill={paint('tile')}
              stroke={tone}
              stroke-opacity=".64"
              stroke-width="1.6"
            />
            <rect x="-37" y="-37" width="74" height="74" rx="22" stroke={paint('edge')} />
            <rect x="-34" y="-34" width="68" height="68" rx="19" fill={paint('glint')} />
            <path
              d={brandMarks[key]}
              transform="scale(1.93) translate(-12 -12)"
              fill={
                key === 'gemini'
                  ? paint('gemini')
                  : key === 'openai'
                    ? '#fff'
                    : key === 'claude'
                      ? '#ef8963'
                      : tone
              }
            />
          </g>
        </g>
      ))}
      <g data-thought="">
        <path
          d={cloud}
          transform="translate(0 4)"
          stroke="#d39e5d"
          stroke-opacity=".64"
          stroke-width="1.25"
          fill="#2e2d31"
        />
        <path d={cloud} stroke={paint('rim')} fill={paint('cloud')} stroke-width="2.5" />
        <g clip-path={paint('outline')}>
          <path d="M-106 11Q0 -4 84 -72V-107H-106Z" fill={paint('glint')} />
          <ellipse cx="4" cy="-8" rx="77" ry="50" fill={paint('aura')} opacity=".22" />
        </g>
        <path
          d={cloud}
          transform="scale(.927 .9)"
          stroke={paint('rim')}
          stroke-width="1.15"
          opacity=".39"
        />
        {[-31, 0, 31].map((x) => (
          <g key={x} transform={`translate(${x} -8)`}>
            <g data-thought-dot="">
              <circle r="29" fill={paint('aura')} opacity=".68" />
              <circle cy="1.8" r="8.6" fill="#653a23" />
              <circle r="8.6" stroke="#fff0b5" stroke-width=".85" fill={paint('gold')} />
            </g>
          </g>
        ))}
        <circle
          cx="-38"
          cy="65"
          r="10.1"
          fill={paint('cloud')}
          stroke={paint('rim')}
          stroke-width="2.2"
        />
        <circle
          cx="-57"
          cy="84"
          r="5.5"
          fill={paint('cloud')}
          stroke={paint('rim')}
          stroke-width="1.9"
        />
      </g>
    </g>
  );
}

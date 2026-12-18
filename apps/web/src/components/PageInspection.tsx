import { useId } from 'preact/hooks';
import inspection from '../art/page-inspection.webp';

// The projection of the glass surface in the orthographic render. The type
// stays vector-sharp and the beam follows the page even when it is resized.
const glass = 'matrix(.95683 -.09214 .14644 .97207 3.264 -6.806)';
const fields = ['<title>', '<h1>', 'alt'];

export function PageInspection() {
  const id = useId();
  const paint = (name: string) => 'url(#' + id + '-' + name + ')';
  return (
    <g direction="ltr">
      <defs>
        <linearGradient id={id + '-scan'}>
          <stop stop-color="#f9b355" stop-opacity="0" />
          <stop offset=".56" stop-color="#ffbd55" stop-opacity=".14" />
          <stop offset=".74" stop-color="#ffe3a3" stop-opacity=".58" />
          <stop offset=".78" stop-color="#ffcc72" stop-opacity=".21" />
          <stop offset="1" stop-color="#fdad54" stop-opacity="0" />
        </linearGradient>
        <radialGradient id={id + '-glow'}>
          <stop stop-color="#fff9d8" />
          <stop offset=".14" stop-color="#ffedb5" stop-opacity=".94" />
          <stop offset=".42" stop-color="#ffae47" stop-opacity=".36" />
          <stop offset="1" stop-color="#f99942" stop-opacity="0" />
        </radialGradient>
        <radialGradient id={id + '-shadow'}>
          <stop stop-color="#020610" stop-opacity=".6" />
          <stop offset="1" stop-color="#020610" stop-opacity="0" />
        </radialGradient>
        <clipPath id={id + '-viewport'}>
          <rect x="-172" y="-59" width="344" height="110" rx="6" />
        </clipPath>
      </defs>
      <ellipse cx="3" cy="122" rx="196" ry="26" fill={paint('shadow')} />
      <image href={inspection} x="-300" y="-150" width="600" height="300" />
      <g transform={glass} text-anchor="middle">
        <path
          d="M-52 -89h8l5 5v9h-13z M-44 -89v5h5 M-49 -81h7 M-49 -78h5"
          stroke="#b4daee"
          stroke-width="1.4"
          stroke-linejoin="round"
        />
        <text x="14" y="-76" fill="#e7f5ff" font-size="17.5" font-weight="530">
          index.html
        </text>
        {fields.map((field, i) => (
          <g key={field} transform={'translate(' + String((i - 1) * 113) + ' 72)'}>
            <rect
              data-field=""
              x="-52"
              y="-15"
              width="104"
              height="30"
              rx="6"
              stroke="#ffd185"
              stroke-width="1.5"
              fill="#ffb640"
              fill-opacity=".12"
            />
            <text y="7" fill="#ffe7b9" font-size="20" font-weight="580">
              {field}
            </text>
          </g>
        ))}
        <g clip-path={paint('viewport')}>
          <g data-beam="">
            <rect x="-49" y="-59" width="66" height="110" fill={paint('scan')} />
          </g>
        </g>
        <g data-scan-edge="">
          <path d="M0 -62V54" stroke="#ffb53b" stroke-width="5" opacity=".16" />
          <path d="M0 -62V54" stroke="#fff0bf" stroke-width="1.5" />
          {[-59, 51].map((y) => (
            <g key={y} transform={'translate(0 ' + String(y) + ')'}>
              <circle r="23" fill={paint('glow')} />
              <ellipse rx="35" ry="3" fill={paint('glow')} />
              <circle r="2.6" fill="#ffffed" />
            </g>
          ))}
        </g>
      </g>
    </g>
  );
}

import { useId } from 'preact/hooks';

/** Static artwork, separate from the scales and values of an actual report. */
export function ReportIllustration({ privacy }: { readonly privacy: boolean }) {
  const id = useId();
  const paint = (part: string) => `url(#${id}-${part})`;
  const shield = 'M0 -85Q33 -68 69 -61V-12Q69 48 0 82Q-69 48 -69 -12V-61Q-33 -68 0 -85Z';
  const wave =
    'M-218 40C-180 40 -177 11 -143 11S-91 30 -64 18C-31 4 -24 -38 20 -32C54 -27 61 -3 95 -11S153 -61 213 -59';
  return (
    <svg viewBox="-285 -114 570 228" fill="none" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id + '-rim'} x2="1" y2=".3">
          <stop stop-color="#689dc5" />
          <stop offset=".22" stop-color="#b7e5f6" />
          <stop offset=".5" stop-color="#f8fbf4" />
          <stop offset=".72" stop-color="#f8d69c" />
          <stop offset="1" stop-color="#b87944" />
        </linearGradient>
        <linearGradient id={id + '-brass'} x2=".8" y2="1">
          <stop stop-color="#c89143" />
          <stop offset=".48" stop-color="#ffefbd" />
          <stop offset=".65" stop-color="#e2a85b" />
          <stop offset="1" stop-color="#ffdda0" />
        </linearGradient>
        <linearGradient id={id + '-depth'} x2=".85" y2="1">
          <stop stop-color="#315675" />
          <stop offset=".38" stop-color="#152838" />
          <stop offset=".62" stop-color="#112030" />
          <stop offset="1" stop-color="#4b3926" />
        </linearGradient>
        <linearGradient id={id + '-bar'} x2=".08" y2="1">
          <stop stop-color="#aadbf7" />
          <stop offset=".12" stop-color="#538dbd" stop-opacity=".96" />
          <stop offset="1" stop-color="#17304a" stop-opacity=".05" />
        </linearGradient>
        <radialGradient id={id + '-blue'}>
          <stop stop-color="#70bff5" stop-opacity=".63" />
          <stop offset="1" stop-color="#173b6e" stop-opacity="0" />
        </radialGradient>
        <radialGradient id={id + '-bright'}>
          <stop stop-color="#ffffeb" />
          <stop offset=".19" stop-color="#ffdb8f" stop-opacity=".75" />
          <stop offset=".45" stop-color="#ffac45" stop-opacity=".28" />
          <stop offset="1" stop-color="#ff9139" stop-opacity="0" />
        </radialGradient>
        <radialGradient id={id + '-shade'}>
          <stop stop-color="white" />
          <stop offset=".68" stop-color="white" stop-opacity=".78" />
          <stop offset="1" stop-color="white" stop-opacity="0" />
        </radialGradient>
        <mask id={id + '-fade'}>
          <rect x="-285" y="-114" width="570" height="228" fill={paint('shade')} />
        </mask>
      </defs>
      <g mask={paint('fade')}>
        <ellipse rx="280" ry="101" fill={paint('blue')} opacity=".27" />
        <path
          stroke="#88bada"
          stroke-opacity=".37"
          stroke-dasharray="2 6"
          d="M-260 -78H260M-280 -39H280M-285 0H285M-280 39H280M-260 78H260"
        />
        {Array.from({ length: 13 }, (_, i) => (
          <path key={i} stroke="#8bbce4" stroke-opacity=".16" d={`M${(i - 6) * 38} -108v216`} />
        ))}
      </g>
      {privacy ? (
        <>
          {[-1, 1].map((side) => (
            <g key={side} transform={`scale(${side} 1)`}>
              <g
                stroke={side < 0 ? '#85badc' : '#efc782'}
                stroke-width="1.25"
                stroke-opacity=".61"
                stroke-linecap="round"
              >
                <path d="M55 15H113L136 -8H228M61 34H147L166 15H198M61 -7H93L119 -33H159M60 -29H80L109 -58H190" />
                {[
                  [228, -8],
                  [198, 15],
                  [159, -33],
                  [190, -58],
                ].map(([x, y], i) => (
                  <circle key={i} cx={x} cy={y} r="3.4" fill="#121f2a" />
                ))}
              </g>
              <circle cx="115" cy="13" r="13" fill={paint(side < 0 ? 'blue' : 'bright')} />
              <circle cx="115" cy="13" r="2.6" fill="white" />
            </g>
          ))}
          <path
            d={shield}
            transform="translate(0 7)"
            stroke={paint('rim')}
            fill="#182634"
            opacity=".68"
          />
          <path d={shield} stroke={paint('rim')} stroke-width="2.4" fill={paint('depth')} />
          <path d={shield} transform="scale(.89)" stroke={paint('rim')} stroke-opacity=".53" />
          <path d="M0 -74L0 70Q-58 39 -58 -12V-52Q-25 -58 0 -74" fill="#9cd4f8" opacity=".08" />
          <circle r="57" fill={paint('bright')} opacity=".27" />
          <path
            d="M-29 -6L-9 14 29 -24"
            stroke={paint('brass')}
            stroke-width="8.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <circle cx="48" cy="-65" r="30" fill={paint('bright')} opacity=".8" />
          <circle cx="48" cy="-65" r="3" fill="#fff8dd" />
        </>
      ) : (
        <>
          <g transform="translate(0 4)">
            {[32, 49, 62, 69, 48, 42, 57, 90, 109, 102, 89, 83, 92, 108, 126, 138, 123].map(
              (height, i) => (
                <g key={i} transform={`translate(${(i - 8) * 25 - 7} ${72 - height})`}>
                  <rect width="14" height={height} rx="4" fill={paint('bar')} opacity=".74" />
                  <path
                    d={`M14 ${height * 0.83}V4Q14 0 10 0H4Q0 0 0 4V${height * 0.73}`}
                    stroke="#a0d5ea"
                    stroke-opacity=".65"
                  />
                </g>
              ),
            )}
          </g>
          <path d={wave} stroke="#df9945" stroke-opacity=".18" stroke-width="8" />
          <path d={wave} stroke={paint('brass')} stroke-width="3" stroke-linecap="round" />
          {[
            [-143, 11],
            [-64, 18],
            [20, -32],
            [95, -11],
            [213, -59],
          ].map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              <circle r={i === 4 ? 35 : 23} fill={paint('bright')} />
              <circle r={i === 4 ? 6 : 3.8} fill="#fff5d1" stroke="#e5ab6a" />
            </g>
          ))}
          <path d="M-233 76H233" stroke={paint('rim')} opacity=".55" />
        </>
      )}
    </svg>
  );
}

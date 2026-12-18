import { useId } from 'preact/hooks';
import journal from '../art/mention-journal.webp';

/** One still life. Only the window light changes, keeping the pen in contact with the paper. */
export function MentionJournal() {
  const id = useId();
  return (
    <g>
      <defs>
        <linearGradient
          id={id + '-window'}
          gradientUnits="userSpaceOnUse"
          x1="-335"
          y1="0"
          x2="285"
          y2="0"
          gradientTransform="skewX(29)"
        >
          <stop stop-color="#161829" stop-opacity="0" />
          <stop offset=".08" stop-color="#181b29" stop-opacity=".13" />
          <stop offset=".17" stop-color="#171929" stop-opacity="0" />
          <stop offset=".24" stop-color="#fff4ce" stop-opacity=".16" />
          <stop offset=".35" stop-color="#ffedcd" stop-opacity="0" />
          <stop offset=".422" stop-color="#121930" stop-opacity=".15" />
          <stop offset=".49" stop-color="#171e30" stop-opacity="0" />
          <stop offset=".56" stop-color="#fff3ca" stop-opacity=".23" />
          <stop offset=".655" stop-color="#ffdb94" stop-opacity="0" />
          <stop offset=".765" stop-color="#151c31" stop-opacity=".135" />
          <stop offset=".89" stop-color="#ffdcaa" stop-opacity="0" />
        </linearGradient>
        <radialGradient id={id + '-reflection'}>
          <stop stop-color="#fffff8" />
          <stop offset=".23" stop-color="#fff6d2" stop-opacity=".79" />
          <stop offset="1" stop-color="#ffe4a7" stop-opacity="0" />
        </radialGradient>
      </defs>
      <image href={journal} x="-300" y="-150" width="600" height="300" />
      <rect
        data-sunbeam=""
        x="-415"
        y="-150"
        width="830"
        height="300"
        fill={'url(#' + id + '-window)'}
      />
      <g transform="translate(77 43) rotate(-46)">
        <ellipse data-nib="" rx="13.5" ry="3.5" fill={'url(#' + id + '-reflection)'} />
      </g>
    </g>
  );
}

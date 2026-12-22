import { useId } from 'preact/hooks';
import cards from '../art/mention-cards.webp';
import { brandMarks } from '../art/brand-marks.ts';
import { useI18n } from '../lib/i18n.tsx';

// An illustrative record only. It never enters the user's log.
export const mentionExample = {
  assistant: 'ChatGPT',
  brand: 'SearchUnveil',
  source: 'github.com',
};

// Projection of the front slide. Keep the lettering sharp at every scale.
const plate = 'matrix(.99579 -.02869 .03775 .99385 .493 3.369)';

export function MentionCards() {
  const id = useId();
  const { t, locale } = useI18n();
  const paint = (name: string) => 'url(#' + id + '-' + name + ')';
  return (
    <g direction="ltr">
      <defs>
        <radialGradient id={id + '-shadow'}>
          <stop stop-color="#020612" stop-opacity=".84" />
          <stop offset="1" stop-color="#020612" stop-opacity="0" />
        </radialGradient>
        <linearGradient id={id + '-gold'} x1="0" y1="0" x2=".13" y2="1">
          <stop stop-color="#fff9e2" />
          <stop offset=".54" stop-color="#ffe3ac" />
          <stop offset="1" stop-color="#ffc46b" />
        </linearGradient>
        <linearGradient id={id + '-line'}>
          <stop stop-color="#ebba68" stop-opacity="0" />
          <stop offset=".2" stop-color="#ffd89c" stop-opacity=".85" />
          <stop offset=".71" stop-color="#edbc68" stop-opacity=".63" />
          <stop offset="1" stop-color="#f5be7a" stop-opacity="0" />
        </linearGradient>
        <radialGradient id={id + '-light'}>
          <stop stop-color="#fffdf2" />
          <stop offset=".14" stop-color="#fff3cb" stop-opacity=".94" />
          <stop offset=".43" stop-color="#ffc56f" stop-opacity=".42" />
          <stop offset="1" stop-color="#ffa13f" stop-opacity="0" />
        </radialGradient>
        <path
          id={id + '-quote'}
          d="M-15 11V4C-15 -4 -11 -10 -3 -13L-1 -9Q-8 -5 -8 0H-2V11ZM2 11V4C2 -4 6 -10 14 -13L16 -9Q9 -5 9 0H15V11Z"
        />
      </defs>
      <ellipse cy="118" rx="246" ry="30" fill={paint('shadow')} />
      <image href={cards} x="-300" y="-150" width="600" height="300" />
      <g transform={plate}>
        <g transform="translate(144 -67)">
          <use href={'#' + id + '-quote'} fill="#ffedb6" y="1.8" />
          <use href={'#' + id + '-quote'} fill="#603712" />
        </g>
        <path transform="translate(-180 -75) scale(1.33)" d={brandMarks.openai} fill="#f4faff" />
        <text x="-136" y="-50" fill="#f2f7ff" font-size="24" font-weight="560">
          {mentionExample.assistant}
        </text>
        <circle cx="-18" cy="-59" r="2.4" fill="#b7c8db" />
        <text x="47" y="-51" text-anchor="middle" font-size="20" fill="#d2e3f7" font-weight="490">
          {t.t('ui.mentions.sample')}
        </text>
        <text
          x="-137"
          text-anchor="middle"
          y="9"
          font-size={locale === 'ar' ? 16 : 23}
          fill="#d2e3f7"
          font-weight="490"
        >
          {t.t('ui.visibility.col.brand')}
        </text>
        <text
          class="mention-card__brand"
          text-anchor="middle"
          x="43"
          y="17"
          font-size="43"
          font-weight="480"
          fill={paint('gold')}
        >
          {mentionExample.brand}
        </text>
        <path
          data-underline=""
          d="M-189 30 Q-50 27 188 30"
          stroke={paint('line')}
          stroke-width="1.65"
        />
        <g data-penlight="">
          <circle r="17" fill={paint('light')} />
          <ellipse rx="40" ry="2.3" fill={paint('light')} />
        </g>
        <text x="-86" text-anchor="middle" y="67" font-size="23" fill="#d2e3f7" font-weight="490">
          {t.t('ui.mentions.source')}
        </text>
        <text x="77" text-anchor="middle" y="67" font-size="27" fill="#edf7ff" font-weight="540">
          {mentionExample.source}
        </text>
        <ellipse data-bookmark="" cx="144" cy="-103" rx="36" ry="10" fill={paint('light')} />
      </g>
    </g>
  );
}

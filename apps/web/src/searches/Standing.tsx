import type { Standing } from '@searchunveil/core';
import { useI18n } from '../lib/i18n.tsx';
import type { UiMessageKey } from '../messages/en.ts';
import '../styles/standing.css';
import { STANDINGS } from './words.ts';

/** The mark a search has in the chart, always with its meaning in words. */
export function StandingMark(props: {
  readonly standing: Standing;
  /** A fuller wording than the usual short one. */
  readonly text?: UiMessageKey;
}) {
  const { t } = useI18n();
  const { standing, text = STANDINGS[standing] } = props;
  return (
    <span class="standing" data-standing={standing}>
      {t.t(text)}
    </span>
  );
}

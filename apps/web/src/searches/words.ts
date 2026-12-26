import {
  decimal,
  percent,
  type CoreMessageKey,
  type ParamValue,
  type Standing,
  type Translator,
} from '@searchunveil/core';
import type { UiMessageKey } from '../messages/en.ts';
import type { Gap, Search, Searches, Topic } from './model.ts';

type Words = Translator<CoreMessageKey | UiMessageKey>;

/** Average positions carry one decimal, as in Search Console. */
export const positionText = (position: number): ParamValue => decimal(position, 1);

/** The color says it too, but never alone. */
export const STANDINGS = {
  less: 'ui.searches.less',
  usual: 'ui.searches.usual',
  more: 'ui.searches.more',
} as const satisfies Readonly<Record<Standing, UiMessageKey>>;

export function topicName({ kind, label }: Topic, t: Words): string {
  if (kind === 'own') return t.t('ui.searches.topic.own');
  return kind === 'rest' ? t.t('ui.searches.topic.rest') : label;
}

/** Why there is no comparison: for the whole export, or for one search in it. */
export const GAPS = {
  few: 'ui.searches.gap.few',
  alike: 'ui.searches.gap.alike',
  own: 'ui.searches.gap.own',
  alone: 'ui.searches.gap.alone',
  wrong: 'ui.searches.gap.wrong',
} as const satisfies Readonly<Record<NonNullable<Searches['gap']> | Gap, UiMessageKey>>;

/**
 * How often a search was clicked, next to what is usual at its position, or why that can't be
 * said. `null` when no search can be compared: the page says so once, for the whole export.
 */
export function comparisonText({ usual, gap }: Search, t: Words): string | null {
  if (usual === null) return gap === null ? null : t.t(GAPS[gap]);
  return t.t('ui.searches.compared', { standing: usual.standing, usual: percent(usual.rate) });
}

/**
 * What to look at next. A result that is seen but passed over starts with the words people see
 * there; one that few people reach starts with the page behind it. `null` near the top,
 * unless the page knows that nothing is wrong there.
 */
export function nextText(
  { usual, position }: Search,
  { list }: Pick<Searches, 'list'>,
  t: Words,
): string | null {
  if (usual?.standing === 'less' && position <= 20) return t.t('ui.searches.next.title');
  if (position > 10) return t.t('ui.searches.next.answer');
  if (position > 3) return t.t('ui.searches.next.others');
  return usual?.standing === 'usual' && list.length > 1 ? t.t('ui.searches.next.fine') : null;
}

/** One search in a sentence, for screen readers. */
export function readSearch(search: Search, t: Words): string {
  const { key, position, impressions, clicks, usual } = search;
  const facts = t.t('ui.searches.read', {
    search: key,
    position: positionText(position),
    impressions,
    clicks,
  });
  return usual === null
    ? facts
    : `${facts}. ${t.t('metric.ctr')}: ${t.t(STANDINGS[usual.standing])}`;
}

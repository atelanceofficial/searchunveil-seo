import {
  dateTime,
  percent,
  decimal,
  pairedVisibility,
  type CoreMessageKey,
  type Translator,
  type VisibilityRecord,
} from '@searchunveil/core';
import type { UiMessageKey } from '../messages/en.ts';
type Words = Translator<CoreMessageKey | UiMessageKey>;

// Preserve fractional visibility. At eight replies, 1/8 and 3/8 are 12.5% and
// 37.5%. Rounding either to a whole percent can hide a change in a small sample.
export function visibilityRate(rate: number, t: Words): string {
  return t.value(percent(rate, false, 2));
}

export function pairedInsights(a: VisibilityRecord, b: VisibilityRecord, t: Words) {
  const delta = pairedVisibility(a, b);
  if (delta.kind !== 'matched') return { error: t.t(`ui.pair.${delta.kind}`) } as const;
  const { earlier, later, pairs, changes } = delta;
  const change = (difference: number) => {
    const hundredths = Math.round(Math.abs(difference) * 10000);
    const digits = hundredths % 100 === 0 ? 0 : hundredths % 10 === 0 ? 1 : 2;
    return decimal((Math.sign(difference) * hundredths) / 100, digits, true);
  };
  const rate = (label: string, from: number, to: number) => ({
    label,
    before: visibilityRate(from, t),
    after: visibilityRate(to, t),
    difference: t.t('ui.pair.change', {
      value: change(to - from),
    }),
  });
  const measures = [rate(t.t('ui.visibility.metric.visible'), earlier.presence, later.presence)];
  if (earlier.citations !== null && later.citations !== null)
    measures.push(rate(t.t('ui.visibility.metric.citations'), earlier.citations, later.citations));
  const rows = changes.map(({ earlier: first, later: last }) => {
    const ratio = (n: number, all: number) => `${t.value(n)} / ${t.value(all)}`;
    const data = [
      `${last.assistant}${last.model ? ' · ' + last.model : ''} · ${last.question}`,
      `${ratio(first.present, first.answers)} → ${ratio(last.present, last.answers)}`,
    ];
    if (earlier.citations !== null)
      data.push(`${ratio(first.links, first.answers)} → ${ratio(last.links, last.answers)}`);
    return data;
  });
  const dates = [earlier, later].map(
    (item) =>
      `${t.value(dateTime(item.startedAt))} · ${t.t('ui.pair.answers', { count: item.answers })}`,
  );
  return {
    error: null,
    changes,
    earlierStart: earlier.startedAt,
    basis: t.t('ui.pair.basis', { pairs }),
    measures,
    rows,
    dates,
    columns: [
      t.t('ui.visibility.col.question'),
      t.t('ui.visibility.col.appears'),
      ...(earlier.citations === null ? [] : [t.t('ui.visibility.col.cited')]),
    ],
  } as const;
}

import {
  comparePageReports,
  type CoreMessageKey,
  type PageReport,
  type Translator,
} from '@searchunveil/core';
import type { UiMessageKey } from '../messages/en.ts';

export type Baseline = Pick<PageReport, 'url' | 'title' | 'findings'>;

/** Keep matching issues together. A count change should never look like a fix and
 * a new regression at the same time. */
export function pageChanges(
  before: Baseline,
  after: Baseline,
  t: Translator<CoreMessageKey | UiMessageKey>,
) {
  const delta = comparePageReports(before, after);
  if (!delta) return null;
  const groups = [
    {
      key: 'added',
      title: t.t('ui.rev.added'),
      items: delta.added.map((item) => t.message(item.title)),
    },
    {
      key: 'gone',
      title: t.t('ui.rev.gone'),
      items: delta.gone.map((item) => t.message(item.title)),
    },
    {
      key: 'remaining',
      title: t.t('ui.rev.remaining'),
      items: delta.remaining.map((pair) => {
        const first = t.message(pair.before.title),
          second = t.message(pair.after.title);
        return first === second ? second : `${first} → ${second}`;
      }),
    },
  ];
  const stable = !delta.added.length && !delta.gone.length;
  const note = t.t('ui.rev.note');
  const title = t.t('ui.rev.title');
  const lines = [title];
  if (stable) lines.push(t.t('ui.rev.stable'));
  for (const group of groups) {
    lines.push(
      '',
      `${group.title} (${t.value(group.items.length)})`,
      ...group.items.map((item) => `- ${item}`),
    );
  }
  lines.push('', note);
  return { title, groups, stable, note, text: lines.join('\n') };
}

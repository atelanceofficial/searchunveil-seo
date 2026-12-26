import {
  dateTime,
  siteAddress,
  type MatchedReplies,
  type VisibilityRecord,
} from '@searchunveil/core';
import { useMemo, useState } from 'preact/hooks';
import { downloadText } from '../lib/download.ts';
import { useI18n } from '../lib/i18n.tsx';
import { pairedInsights } from '../lib/paired-insights.ts';
import { AssistantMark } from './AssistantMark.tsx';
import { Icon } from './Icon.tsx';

type Period = MatchedReplies['earlier'];

/** Read only the successful, uncached replies that actually went into this ratio.
 * Source addresses stay inert, and their query strings never appear in the source label. */
function OriginalReplies({
  period,
  record,
}: {
  readonly period: Period;
  readonly record: VisibilityRecord;
}) {
  const { t } = useI18n();
  return (
    <div class="original-replies">
      <strong>{t.value(dateTime(record.startedAt))}</strong>
      {period.evidence.map(({ index, presence, position }) => {
        const answer = record.answers[index]?.answer;
        if (!answer?.ok) return null;
        const source = position === null ? null : answer.sources[position - 1];
        const address = source ? siteAddress(source) : null;
        const url = address ? new URL(address) : null;
        return (
          <div key={index}>
            <span class="hint">{t.t('ui.visibility.cell', { status: presence })}</span>
            <blockquote dir="auto" tabIndex={0}>
              {answer.text}
            </blockquote>
            {url && <bdi dir="ltr">{url.origin + url.pathname}</bdi>}
          </div>
        );
      })}
    </div>
  );
}

function ChangedAnswer({
  change,
  before,
  after,
}: {
  readonly change: MatchedReplies;
  readonly before: VisibilityRecord;
  readonly after: VisibilityRecord;
}) {
  const { t } = useI18n();
  const [show, setShow] = useState(false);
  const { earlier, later } = change;
  const ratio = (p: Period, key: 'present' | 'links') =>
    `${t.value(p[key])} / ${t.value(p.answers)}`;
  return (
    <div class="changed-answer">
      <div class="changed-answer__assistant">
        <AssistantMark name={later.assistant} />
        <strong>
          <bdi>{later.assistant}</bdi>
        </strong>
        {later.model && later.model !== later.assistant && <bdi dir="auto">{later.model}</bdi>}
      </div>
      <p dir="auto">{later.question}</p>
      <dl>
        {(['present', 'links'] as const).map((key) =>
          key === 'links' && after.level === 'basic' ? null : (
            <div key={key}>
              <dt>
                {t.t(
                  key === 'present'
                    ? 'ui.visibility.metric.visible'
                    : 'ui.visibility.metric.citations',
                )}
              </dt>
              <dd>
                <bdi dir="ltr">{ratio(earlier, key)}</bdi> <Icon name="arrow" />{' '}
                <bdi dir="ltr">{ratio(later, key)}</bdi>
              </dd>
            </div>
          ),
        )}
      </dl>
      <details
        class="gap-proof"
        onToggle={(e) => {
          setShow(e.currentTarget.open);
        }}
      >
        <summary>{t.t('ui.pair.read')}</summary>
        {show && (
          <div class="insight-grid">
            <OriginalReplies record={before} period={earlier} />
            <OriginalReplies record={after} period={later} />
          </div>
        )}
      </details>
    </div>
  );
}

export function PairedVisibility({
  first,
  second,
  id,
  example = false,
}: {
  readonly example?: boolean;
  readonly first: VisibilityRecord;
  readonly second: VisibilityRecord;
  readonly id: string;
}) {
  const { t } = useI18n();
  const result = useMemo(() => pairedInsights(first, second, t), [first, second, t]);
  const title = t.t('ui.pair.title');
  const exportComparison = () => {
    if (result.error !== null) return;
    const text = [
      title,
      ...(example ? [t.t('ui.visibility.example.simulated')] : []),
      result.basis,
      result.dates.join(' → '),
      '',
      ...result.measures.map((m) => `${m.label} · ${m.before} → ${m.after} (${m.difference})`),
      '',
      ...(result.rows.length
        ? [
            t.t('ui.pair.movers'),
            result.columns.join(' · '),
            ...result.rows.map((row) => row.join(' · ')),
          ]
        : [t.t('ui.pair.unchanged')]),
    ];
    downloadText('searchunveil-visibility.txt', text.join('\n'), 'text/plain;charset=utf-8');
  };
  return (
    <section aria-labelledby={id} class="panel insight paired-visibility">
      <h2 id={id} tabIndex={-1}>
        <Icon name="compare" />
        {title}
      </h2>
      {result.error !== null ? (
        <p class="callout">{result.error}</p>
      ) : (
        <>
          {example && (
            <p class="pair-example">
              <Icon name="demo" />
              <span>{t.t('ui.visibility.example.simulated')}</span>
            </p>
          )}
          <p class="muted">{result.basis}</p>
          <p class="pair-dates">
            <span>{result.dates[0]}</span>
            <Icon name="arrow" />
            <span>{result.dates[1]}</span>
          </p>
          <div class="insight-grid">
            {result.measures.map(({ label, before, after, difference }) => (
              <div key={label} class="pair-cell">
                <span>{label}</span>
                <strong>
                  <bdi>{before}</bdi>
                  <Icon name="arrow" />
                  <bdi>{after}</bdi>
                </strong>
                <span>{difference}</span>
              </div>
            ))}
          </div>
          {result.changes.length > 0 ? (
            <div class="pair-changes">
              <h3>{t.t('ui.pair.movers')}</h3>
              {result.changes.map((change, i) => (
                <ChangedAnswer
                  key={i}
                  before={first.startedAt === result.earlierStart ? first : second}
                  after={first.startedAt === result.earlierStart ? second : first}
                  change={change}
                />
              ))}
            </div>
          ) : (
            <p class="hint">{t.t('ui.pair.unchanged')}</p>
          )}
          <div class="actions">
            <button class="button" type="button" onClick={exportComparison}>
              <Icon name="download" />
              {t.t('ui.inspect.export')}
            </button>
          </div>
        </>
      )}
    </section>
  );
}

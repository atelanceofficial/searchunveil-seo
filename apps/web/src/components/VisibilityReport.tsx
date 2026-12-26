import {
  cellStatus,
  percent,
  siteAddress,
  siteKey,
  onSite,
  list,
  message,
  type CellStatus,
  presenceRate,
  visibilityReport,
  type AnswerEngine,
  type Tally,
  type VisibilityRecord,
} from '@searchunveil/core';
import type { ComponentChildren } from 'preact';
import { useMemo } from 'preact/hooks';
import { openQuestion } from '../lib/handoff.ts';
import { visibilityRate } from '../lib/paired-insights.ts';
import { useI18n } from '../lib/i18n.tsx';
import { mostCitedPage } from '../lib/visibility-form.ts';
import { VisibilityMeasures } from './VisibilityMeasures.tsx';
import { DataTable } from './DataTable.tsx';
import '../styles/visibility-report.css';

/** How each cell reads at a glance; the words say it too, for those who can't tell colours. */
const BADGE: Readonly<Record<CellStatus, string>> = {
  cited: 'badge badge--good',
  named: 'badge badge--review',
  absent: 'badge badge--attention',
  'no-answer': 'badge badge--muted',
};

/** The results' heading, which takes the focus when a check's results are shown. */
export const RESULTS_HEADING_ID = 'visibility-results';

/** An AI and the model that answered, as people know them. */
export function engineName(engine: AnswerEngine): string {
  const model = engine.model?.split('/').pop();
  return model === undefined || model === '' ? engine.label : `${engine.label} · ${model}`;
}

/** Trace a gap to the actual reply. The record is user-supplied data.
 * Keep both the reply and the sanitized URL inert, even if they contain markup. */
function GapProof({
  record,
  question,
  site,
}: {
  readonly record: VisibilityRecord;
  readonly question: string;
  readonly site: string;
}) {
  const { t } = useI18n();
  const q = record.plan.questions.indexOf(question);
  const own = siteKey(record.plan.brand.site);
  if (record.level !== 'full' || !own) return null;
  for (const entry of record.answers) {
    if (entry.question !== q || !entry.answer.ok) continue;
    const hosts = entry.answer.sources.map(siteKey);
    if (hosts.some((host) => host !== null && onSite(host, own))) continue;
    const source = entry.answer.sources[hosts.indexOf(site)];
    const url = source ? siteAddress(source) : null;
    if (!url) continue;
    const address = new URL(url);
    const engine = record.engines.find((item) => item.id === entry.engine);
    return (
      <details class="gap-proof">
        <summary>{t.t('ui.gap.proof')}</summary>
        <bdi>{engine ? engineName(engine) : entry.engine}</bdi>
        <blockquote dir="auto" tabIndex={0}>
          {entry.answer.text}
        </blockquote>
        <bdi dir="ltr">{address.origin + address.pathname}</bdi>
      </details>
    );
  }
  return null;
}

/**
 * A finished check, read for the person: how often their brand appeared, by AI and by question,
 * how competitors fared, and which sites were cited instead. Always marked approximate.
 */
export function VisibilityReport(props: {
  readonly record: VisibilityRecord;
  readonly headingId?: string;
  /** What can be done with the results, such as downloading them. */
  readonly children?: ComponentChildren;
}) {
  const { t } = useI18n();
  const headingId = props.headingId ?? RESULTS_HEADING_ID;
  const report = useMemo(() => visibilityReport(props.record), [props.record]);
  const rate = (tally: Tally | undefined) => {
    const value = tally === undefined ? null : presenceRate(tally);
    return value === null ? '—' : visibilityRate(value, t);
  };
  // Why calls brought no answer; calls the person stopped are told apart above.
  const failures = report.calls.failures.filter(({ failure }) => failure !== 'stopped');
  const own = report.totals[0];
  const ownRate = own === undefined ? null : presenceRate(own);
  const ownBrand = report.brands[0];
  const topPage = useMemo(() => mostCitedPage(props.record), [props.record]);

  return (
    <section class="panel visibility-report" aria-labelledby={headingId}>
      <h2 id={headingId} tabIndex={-1}>
        {t.t('ui.visibility.results')}
      </h2>
      {ownRate === null || ownBrand === undefined ? null : (
        <p class="visibility-headline">
          {t.t('ui.visibility.presence', {
            brand: ownBrand.label,
            rate: percent(ownRate, false, 2),
          })}
        </p>
      )}
      <p class="muted">{t.t('ui.visibility.approximate')}</p>
      {own && own.answers > 0 && (
        <div class="citation-summary tone-dark">
          <VisibilityMeasures
            answers={own.answers}
            visible={own.named + own.cited}
            citations={report.level === 'full' ? own.cited : null}
            page={topPage}
          />
        </div>
      )}
      {report.level === 'basic' ? <p class="callout">{t.t('ui.visibility.basic-note')}</p> : null}
      {report.complete ? null : <p class="callout">{t.message(message('visibility.stopped'))}</p>}

      <DataTable
        caption={t.t('ui.visibility.brands')}
        columns={[
          { label: t.t('ui.visibility.col.brand') },
          { label: t.t('ui.visibility.col.appears'), numeric: true },
          { label: t.t('ui.visibility.col.cited'), numeric: true },
          { label: t.t('ui.visibility.col.named'), numeric: true },
          { label: t.t('ui.visibility.col.place'), numeric: true },
        ]}
        rows={report.brands.map((brand, b) => {
          const tally = report.totals[b];
          return [
            brand.label,
            rate(tally),
            t.value(tally?.cited ?? 0),
            t.value(tally?.named ?? 0),
            tally === undefined || tally.bestPosition === null ? '—' : t.value(tally.bestPosition),
          ];
        })}
      />

      <DataTable
        caption={t.t('ui.visibility.by-engine')}
        columns={[
          { label: t.t('ui.visibility.col.ai') },
          { label: t.t('ui.visibility.col.appears'), numeric: true },
          { label: t.t('ui.visibility.col.cited'), numeric: true },
          { label: t.t('ui.visibility.col.named'), numeric: true },
        ]}
        rows={report.engines.map((engine, e) => {
          const tally = report.byEngine[e]?.[0];
          return [
            engineName(engine),
            rate(tally),
            t.value(tally?.cited ?? 0),
            t.value(tally?.named ?? 0),
          ];
        })}
      />

      <DataTable
        caption={t.t('ui.visibility.by-question')}
        columns={[
          { label: t.t('ui.visibility.col.question') },
          ...report.engines.map((engine) => ({ label: engineName(engine) })),
        ]}
        rows={report.questions.map((question, q) => [
          question,
          ...report.engines.map((_, e) => {
            const tally = report.cells[q]?.[e]?.[0];
            const status = tally === undefined ? 'no-answer' : cellStatus(tally);
            return <span class={BADGE[status]}>{t.t('ui.visibility.cell', { status })}</span>;
          }),
        ])}
      />

      {report.gaps.length > 0 && (
        <section class="gap-list">
          <h3>{t.t('ui.gap.title')}</h3>
          {report.gaps.map(({ question, answers, misses, site, occurrences }) => (
            <div key={question}>
              <strong dir="auto">{question}</strong>
              <p>{t.t('ui.gap.detail', { answers, misses, site, count: occurrences })}</p>
              <GapProof record={props.record} question={question} site={site} />
              <button
                type="button"
                class="button button--small"
                onClick={() => {
                  openQuestion(question);
                }}
              >
                {t.t('ui.focus.check')}
              </button>
            </div>
          ))}
          <p class="hint">{t.t('ui.inspect.next')}</p>
        </section>
      )}

      {report.otherSources.length === 0 ? null : (
        <DataTable
          caption={t.message(message('visibility.other-sources'))}
          columns={[
            { label: t.t('ui.visibility.col.site') },
            { label: t.t('ui.visibility.col.answers'), numeric: true },
          ]}
          rows={report.otherSources.map((source) => [
            <bdi dir="ltr">{source.site}</bdi>,
            t.value(source.answers),
          ])}
        />
      )}

      <p class="muted">
        {t.t('ui.visibility.calls', {
          answered: report.calls.answered,
          reused: report.calls.reused,
          failed: report.calls.failed,
        })}
      </p>
      {failures.length === 0 ? null : (
        <p class="muted">
          {t.message(
            message('visibility.calls.failed', {
              count: report.calls.failed,
              reasons: list(
                failures.map(
                  ({ failure, count }) =>
                    `${t.message(message('visibility.failure', { reason: failure }))} (${t.value(count)})`,
                ),
              ),
            }),
          )}
        </p>
      )}
      {props.children}
    </section>
  );
}

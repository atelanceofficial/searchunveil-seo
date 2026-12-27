import {
  analyzeSearchConsole,
  dateRange,
  decimal,
  importSearchConsole,
  legacyEncodingFor,
  percent,
  type Diagnostic,
  type InputFile,
  type Locale,
  type MetricRow,
  type SearchConsoleReport,
} from '@searchunveil/core';
import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { ClickAnalysis } from '../components/ClickAnalysis.tsx';
import { DataTable } from '../components/DataTable.tsx';
import { DiagnosticList } from '../components/Diagnostics.tsx';
import { FileDrop } from '../components/FileDrop.tsx';
import { FindingCard, FindingList } from '../components/FindingCard.tsx';
import { Icon } from '../components/Icon.tsx';
import { MetricTiles } from '../components/MetricTiles.tsx';
import { PageHeading } from '../components/PageHeading.tsx';
import { Value } from '../components/Value.tsx';
import { useAnnounce } from '../lib/announce.tsx';
import { handOff } from '../lib/handoff.ts';
import { useI18n } from '../lib/i18n.tsx';
import { href } from '../lib/router.ts';
import { sampleSearchConsoleFiles } from '../samples/search-console.ts';
import { keepExport, keptExport, useSampleInLanguage, type OpenExport } from '../searches/data.ts';

/**
 * Search Console's Performance report, where its export starts. It opens on the person's own
 * site, or asks them to choose one.
 */
const SEARCH_CONSOLE_PERFORMANCE =
  'https://search.google.com/search-console/performance/search-analytics';

type State =
  | { readonly kind: 'idle' }
  | { readonly kind: 'reading' }
  | { readonly kind: 'failed'; readonly diagnostics: readonly Diagnostic[] }
  | {
      readonly kind: 'ready';
      readonly report: SearchConsoleReport;
      readonly diagnostics: readonly Diagnostic[];
      /** Its language, or `null` for the reader's own files. */
      readonly sample: Locale | null;
    };

function show({ data, diagnostics, sample }: OpenExport): State {
  return { kind: 'ready', report: analyzeSearchConsole(data), diagnostics, sample };
}

/** What the reader opened in this tab is still here when they come back from another page. */
function firstState(sample: boolean): State {
  const kept = sample ? null : keptExport();
  return kept === null ? { kind: 'idle' } : show(kept);
}

export function SearchConsoleView({ sample = false }: { readonly sample?: boolean }) {
  const { t, locale } = useI18n();
  const announce = useAnnounce();
  const [state, setState] = useState(() => firstState(sample));
  const resultsHeading = useRef<HTMLHeadingElement>(null);
  const fileHeading = useRef<HTMLHeadingElement>(null);
  // The files last chosen, so a site's ZIP can go on to the page review without choosing again.
  const chosen = useRef<readonly File[]>([]);

  const arrived = useRef(true);
  useEffect(() => {
    // On arrival, the page's own title has the focus.
    if (arrived.current) arrived.current = false;
    else if (state.kind === 'ready' || state.kind === 'failed') resultsHeading.current?.focus();
    else if (state.kind === 'idle') fileHeading.current?.focus();
  }, [state.kind]);

  useSampleInLanguage(state.kind === 'ready' ? state.sample : null, (open) => {
    setState(show(open));
  });

  const analyze = async (
    files: readonly InputFile[] | Promise<readonly InputFile[]>,
    sample: Locale | null,
  ) => {
    setState({ kind: 'reading' });
    announce(t.t('ui.gsc.reading'));
    try {
      const imported = await importSearchConsole(await files, {
        legacyEncoding: legacyEncodingFor(locale),
      });
      if (!imported.ok) {
        setState({ kind: 'failed', diagnostics: imported.diagnostics });
        announce(t.t('ui.gsc.failed'));
        return;
      }
      const open = { data: imported.value, diagnostics: imported.diagnostics, sample };
      keepExport(open);
      setState(show(open));
      announce(t.t('ui.gsc.ready'));
    } catch {
      setState({ kind: 'failed', diagnostics: [] });
      announce(t.t('ui.gsc.failed'));
    }
  };

  useEffect(() => {
    if (sample) void analyze(sampleSearchConsoleFiles(locale), locale);
  }, [sample]);

  // Files are read in parts as the analysis needs them, never loaded whole: any size works.
  const readFiles = async (files: readonly File[]) => {
    chosen.current = files;
    await analyze(
      files.map((file) => ({ name: file.name, blob: file })),
      null,
    );
  };
  const website =
    state.kind === 'failed' && state.diagnostics.some((d) => d.code === 'zip.website');

  return (
    <>
      <PageHeading relief="delta" lead={state.kind === 'ready' ? undefined : t.t('ui.gsc.lead')}>
        {t.t(
          state.kind !== 'ready'
            ? 'ui.gsc.title'
            : state.sample
              ? 'ui.gsc.sample.title'
              : 'ui.gsc.report',
        )}
      </PageHeading>

      {state.kind === 'ready' || state.kind === 'failed' ? null : (
        <section
          class="panel import-panel"
          aria-labelledby="export-steps"
          aria-busy={state.kind === 'reading'}
        >
          {/* What to do, in order: two steps in Search Console, then the file here. */}
          <div class="import-panel__instructions">
            <h2 id="export-steps" ref={fileHeading} tabIndex={-1}>
              {t.t('ui.gsc.instructions')}
            </h2>
            <ol class="steps" role="list">
              <li>
                <span>
                  <a href={SEARCH_CONSOLE_PERFORMANCE} target="_blank" rel="noopener noreferrer">
                    {t.t('ui.gsc.step.report')}
                    <Icon name="external" class="icon--inline" />
                    <span class="visually-hidden"> {t.t('ui.finding.new-tab')}</span>
                  </a>{' '}
                  {t.t('ui.gsc.step.dates')}
                </span>
              </li>
              <li>
                <span>{t.t('ui.gsc.step.export')}</span>
              </li>
              <li>
                <span>{t.t('ui.gsc.step.open')}</span>
              </li>
            </ol>
          </div>
          <FileDrop
            label={t.t('ui.gsc.choose')}
            dropText={t.t('ui.file.drop')}
            hint={t.t('ui.gsc.choose.hint')}
            accept=".zip,.csv,application/zip,text/csv"
            multiple
            disabled={state.kind === 'reading'}
            onFiles={(files) => void readFiles(files)}
          />
          {state.kind === 'reading' ? <p class="progress">{t.t('ui.gsc.reading')}</p> : null}
          <div class="panel__aside">
            <button
              type="button"
              class="button"
              disabled={state.kind === 'reading'}
              onClick={() => void analyze(sampleSearchConsoleFiles(locale), locale)}
            >
              <Icon name="demo" />
              {t.t('ui.gsc.sample')}
            </button>
            <p class="hint">{t.t('ui.gsc.sample.note')}</p>
          </div>
        </section>
      )}

      {state.kind === 'failed' ? (
        <section class="section" aria-labelledby="gsc-failed">
          <h2 id="gsc-failed" ref={resultsHeading} tabIndex={-1}>
            {t.t('ui.gsc.failed')}
          </h2>
          {state.diagnostics.length === 0 ? (
            <p>{t.t('ui.gsc.unexpected')}</p>
          ) : (
            <DiagnosticList diagnostics={state.diagnostics} />
          )}
          {website ? (
            <p>
              <a
                class="button button--primary"
                href={href('page-review')}
                onClick={() => {
                  handOff(chosen.current);
                }}
              >
                {t.t('ui.gsc.website')}
              </a>
            </p>
          ) : null}
          <ResetButton
            onReset={() => {
              setState({ kind: 'idle' });
            }}
          />
        </section>
      ) : null}

      {state.kind === 'ready' ? (
        <Results
          report={state.report}
          diagnostics={state.diagnostics}
          sample={state.sample !== null}
          headingRef={resultsHeading}
          onReset={() => {
            keepExport(null);
            if (sample) window.location.hash = href('search-console');
            setState({ kind: 'idle' });
          }}
        />
      ) : null}
    </>
  );
}

function ResetButton(props: { readonly onReset: () => void }) {
  const { t } = useI18n();
  return (
    <p>
      <button type="button" class="button" onClick={props.onReset}>
        {t.t('ui.gsc.again')}
      </button>
    </p>
  );
}

function Results(props: {
  readonly report: SearchConsoleReport;
  readonly diagnostics: readonly Diagnostic[];
  readonly sample: boolean;
  readonly headingRef: { current: HTMLHeadingElement | null };
  readonly onReset: () => void;
}) {
  const { t } = useI18n();
  const { report } = props;
  const range = report.overview?.dateRange ?? null;
  // Without a period comparison, the most important note answers "what happened" instead.
  const leadNote = report.headline === null ? report.notes[0] : undefined;
  const notes = leadNote === undefined ? report.notes : report.notes.slice(1);

  return (
    <div class="results">
      <section class="section" aria-labelledby="gsc-what">
        <div class="section__title-row">
          <h2 id="gsc-what" ref={props.headingRef} tabIndex={-1}>
            {t.t('ui.gsc.what-happened')}
          </h2>
          {props.sample ? (
            <>
              <span class="tag tag--sample">{t.t('ui.gsc.sample.badge')}</span>
              <button class="button report-own" type="button" onClick={props.onReset}>
                <Icon name="upload" />
                {t.t('ui.gsc.sample.own')}
              </button>
            </>
          ) : null}
        </div>
        {report.headline === null ? null : (
          <div class="headline tone-dark">
            <FindingCard finding={report.headline} />
          </div>
        )}
        {leadNote === undefined ? null : <FindingCard finding={leadNote} />}
      </section>

      {report.overview === null ? null : (
        <section class="section" aria-labelledby="gsc-overview">
          <h2 id="gsc-overview">{t.t('ui.gsc.overview')}</h2>
          {range === null ? null : (
            <p class="muted">
              {t.t('ui.gsc.covers', { range: dateRange(range.start, range.end) })}
            </p>
          )}
          <MetricTiles report={report} />
        </section>
      )}

      <ClickAnalysis report={report} sample={props.sample} />

      <section class="section" aria-labelledby="gsc-findings">
        <h2 id="gsc-findings">{t.t('ui.gsc.findings')}</h2>
        {report.findings.length === 0 ? (
          <p class="muted">{t.t('ui.gsc.findings.none')}</p>
        ) : (
          <FindingList findings={report.findings} />
        )}
      </section>

      <TopTable
        id="gsc-top-queries"
        title={t.t('ui.gsc.top-queries')}
        label={t.t('table.query')}
        rows={report.topQueries}
      >
        <p>
          <a href={href('all-searches')}>{t.t('ui.searches.link')}</a>
        </p>
      </TopTable>
      <TopTable
        id="gsc-top-pages"
        title={t.t('ui.gsc.top-pages')}
        label={t.t('table.page')}
        rows={report.topPages}
      />

      <section class="section" aria-labelledby="gsc-notes">
        <h2 id="gsc-notes">{t.t('ui.gsc.notes')}</h2>
        <FindingList findings={notes} />
        {props.diagnostics.length === 0 ? null : (
          <>
            <h3>{t.t('ui.gsc.diagnostics')}</h3>
            <DiagnosticList diagnostics={props.diagnostics} />
          </>
        )}
        <h3>{t.t('ui.gsc.files')}</h3>
        <ul class="file-list">
          {report.files.map((file) => (
            <li key={file}>
              <Value value={{ kind: 'code', value: file }} />
            </li>
          ))}
        </ul>
      </section>

      <ResetButton onReset={props.onReset} />
    </div>
  );
}

function TopTable(props: {
  readonly id: string;
  readonly title: string;
  readonly label: string;
  readonly rows: readonly MetricRow[];
  readonly children?: ComponentChildren;
}) {
  const { t } = useI18n();
  if (props.rows.length === 0) return null;
  return (
    <section class="section" aria-labelledby={props.id}>
      <h2 id={props.id}>{props.title}</h2>
      <DataTable
        caption={props.title}
        captionHidden
        columns={[
          { label: props.label },
          { label: t.t('metric.clicks'), numeric: true },
          { label: t.t('metric.impressions'), numeric: true },
          { label: t.t('metric.ctr'), numeric: true },
          { label: t.t('metric.position'), numeric: true },
        ]}
        rows={props.rows.map((row) => [
          <bdi key="key">{row.key}</bdi>,
          t.value(row.primary.clicks),
          t.value(row.primary.impressions),
          row.primary.ctr === null ? '–' : t.value(percent(row.primary.ctr)),
          row.primary.position === null ? '–' : t.value(decimal(row.primary.position, 1)),
        ])}
      />
      {props.children}
    </section>
  );
}

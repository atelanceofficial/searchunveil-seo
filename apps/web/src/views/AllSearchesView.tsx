import {
  dateRange,
  importSearchConsole,
  legacyEncodingFor,
  type Diagnostic,
  type InputFile,
} from '@searchunveil/core';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { DiagnosticList } from '../components/Diagnostics.tsx';
import { FileDrop } from '../components/FileDrop.tsx';
import { Icon } from '../components/Icon.tsx';
import { PageHeading } from '../components/PageHeading.tsx';
import { useAnnounce } from '../lib/announce.tsx';
import { useI18n } from '../lib/i18n.tsx';
import { href } from '../lib/router.ts';
import { sampleSearchConsoleFiles } from '../samples/search-console.ts';
import { keepExport, keptExport, type OpenExport } from '../searches/data.ts';
import { Filters } from '../searches/Filters.tsx';
import {
  matching,
  NO_FILTER,
  periodOf,
  readSearches,
  sourceOf,
  startWith,
  type Filter,
  type Searches,
} from '../searches/model.ts';
import { Places } from '../searches/Places.tsx';
import { PositionChart } from '../searches/PositionChart.tsx';
import { SearchFacts } from '../searches/SearchFacts.tsx';
import { SearchTable } from '../searches/SearchTable.tsx';
import { StandingMark } from '../searches/Standing.tsx';
import { StartList } from '../searches/StartList.tsx';
import '../styles/all-searches.css';

type State =
  | { readonly kind: 'idle' }
  | { readonly kind: 'reading' }
  /** Without diagnostics, the files were fine but have no searches to show. */
  | { readonly kind: 'failed'; readonly diagnostics: readonly Diagnostic[] | null }
  | {
      readonly kind: 'ready';
      readonly open: OpenExport;
      readonly searches: Searches;
    };

function show(open: OpenExport): State {
  const searches = readSearches(open.data);
  return searches === null
    ? { kind: 'failed', diagnostics: null }
    : { kind: 'ready', open, searches };
}

const failure = (state: { readonly diagnostics: readonly Diagnostic[] | null }) =>
  state.diagnostics === null ? 'ui.searches.nothing' : 'ui.gsc.failed';

/** What the reader opened in this tab is still here when they come from the report. */
function firstState(): State {
  const kept = keptExport();
  return kept === null ? { kind: 'idle' } : show(kept);
}

export function AllSearchesView() {
  const { t, locale } = useI18n();
  const announce = useAnnounce();
  const [state, setState] = useState(firstState);
  const result = useRef<HTMLHeadingElement>(null);
  const fileHeading = useRef<HTMLHeadingElement>(null);
  const answered = useRef(false);

  useEffect(() => {
    // Only an answer to the reader's own action may move their focus. While the files are read,
    // the answer can already be on its way.
    if (state.kind === 'reading' || !answered.current) return;
    answered.current = false;
    (state.kind === 'idle' ? fileHeading : result).current?.focus();
  }, [state]);

  const read = async (files: readonly InputFile[], sample: boolean) => {
    setState({ kind: 'reading' });
    announce(t.t('ui.gsc.reading'));
    let next: State;
    try {
      const imported = await importSearchConsole(files, {
        legacyEncoding: legacyEncodingFor(locale),
      });
      if (imported.ok) {
        const open = { data: imported.value, diagnostics: imported.diagnostics, sample };
        next = show(open);
        if (next.kind === 'ready') keepExport(open);
      } else {
        next = { kind: 'failed', diagnostics: imported.diagnostics };
      }
    } catch {
      next = { kind: 'failed', diagnostics: [] };
    }
    answered.current = true;
    setState(next);
    announce(t.t(next.kind === 'failed' ? failure(next) : 'ui.gsc.ready'));
  };

  if (state.kind === 'ready') {
    return (
      <>
        {/* No photo here: the reader has come for the chart, which should be in sight at once. */}
        <PageHeading>{t.t('ui.nav.all-searches')}</PageHeading>
        <Report
          open={state.open}
          searches={state.searches}
          headingRef={result}
          onReset={() => {
            keepExport(null);
            answered.current = true;
            setState({ kind: 'idle' });
          }}
        />
      </>
    );
  }

  const reading = state.kind === 'reading';
  return (
    <>
      <PageHeading photo="peaks" lead={t.t('ui.searches.lead')}>
        {t.t('ui.nav.all-searches')}
      </PageHeading>
      {state.kind === 'failed' ? (
        <section class="section" aria-labelledby="searches-failed">
          <h2 id="searches-failed" ref={result} tabIndex={-1}>
            {t.t(failure(state))}
          </h2>
          {state.diagnostics !== null && state.diagnostics.length > 0 ? (
            <DiagnosticList diagnostics={state.diagnostics} />
          ) : (
            <p>
              {t.t(state.diagnostics === null ? 'ui.searches.no-searches' : 'ui.gsc.unexpected')}
            </p>
          )}
        </section>
      ) : null}
      <section
        class="panel import-panel search-import"
        aria-labelledby="searches-file"
        aria-busy={reading}
      >
        <div>
          <h2 id="searches-file" ref={fileHeading} tabIndex={-1}>
            {t.t('ui.searches.file')}
          </h2>
          <p>{t.t('ui.searches.file.text')}</p>
          <p>
            <a class="text-button" href={href('search-console')}>
              {t.t('ui.searches.how')}
            </a>
          </p>
          <button
            type="button"
            class="button"
            disabled={reading}
            onClick={() => void read(sampleSearchConsoleFiles(), true)}
          >
            <Icon name="demo" />
            {t.t('ui.gsc.sample')}
          </button>
        </div>
        <FileDrop
          label={t.t('ui.gsc.choose')}
          dropText={t.t('ui.file.drop')}
          hint={t.t('ui.gsc.choose.hint')}
          accept=".zip,.csv,application/zip,text/csv"
          multiple
          disabled={reading}
          onFiles={(files) =>
            void read(
              files.map((file) => ({ name: file.name, blob: file })),
              false,
            )
          }
        />
        {reading ? <p class="progress">{t.t('ui.gsc.reading')}</p> : null}
      </section>
    </>
  );
}

function Report(props: {
  readonly open: OpenExport;
  readonly searches: Searches;
  readonly headingRef: { current: HTMLHeadingElement | null };
  readonly onReset: () => void;
}) {
  const { t } = useI18n();
  const { open, searches } = props;
  const { diagnostics } = open;
  const [filter, setFilter] = useState<Filter>(NO_FILTER);
  const [picked, setPicked] = useState(() => startWith(searches)[0]?.index ?? 0);
  const chart = useRef<HTMLDivElement>(null);
  const facts = useRef<HTMLHeadingElement>(null);
  /** Counts the choices made in a list, away from the chart. */
  const [arrivals, setArrivals] = useState(0);
  const shown = useMemo(() => matching(searches, filter), [searches, filter]);
  const period = useMemo(() => periodOf(open.data), [open]);
  const labels = open.data.tables.find((table) => table.periods !== null)?.periods?.primary;
  const source = useMemo(() => sourceOf(open.data), [open]);

  // While a filter hides the picked search, the facts follow the filter; then they come back.
  const chosen = shown.includes(picked) ? picked : (shown[0] ?? null);
  const search = chosen === null ? undefined : searches.list[chosen];

  const choose = (index: number) => {
    if (!shown.includes(index)) setFilter(NO_FILTER);
    setPicked(index);
    setArrivals(arrivals + 1);
  };
  // From a list further down the page back up to the chart and the facts beside it.
  useEffect(() => {
    if (arrivals === 0) return;
    const heading = facts.current;
    const drawing = chart.current;
    if (heading === null || drawing === null) return;
    const beside = heading.getBoundingClientRect().top < drawing.getBoundingClientRect().bottom;
    (beside ? drawing : heading).scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'start',
    });
    heading.focus({ preventScroll: true });
  }, [arrivals]);

  return (
    <div class="results all-searches">
      <div class="search-source">
        <h2 ref={props.headingRef} tabIndex={-1}>
          <bdi>{source}</bdi>
        </h2>
        <p>
          {[
            ...(open.sample ? [t.t('ui.gsc.sample.badge')] : []),
            ...(period !== null
              ? [t.value(dateRange(period.start, period.end))]
              : labels === undefined
                ? []
                : [t.value(labels)]),
            t.t('ui.searches.count', { count: searches.list.length }),
          ].join(' · ')}
        </p>
        <button type="button" class="text-button" onClick={props.onReset}>
          {t.t(open.sample ? 'ui.gsc.sample.own' : 'ui.searches.another')}
        </button>
      </div>

      <div class="search-explore">
        <Filters searches={searches} filter={filter} shown={shown.length} onFilter={setFilter} />
        <div class="search-explore__sheet">
          <figure aria-labelledby="searches-chart">
            <div class="search-explore__head" ref={chart}>
              <h2 id="searches-chart">{t.t('ui.searches.chart')}</h2>
              <p>{t.t('ui.searches.chart.help')}</p>
              {searches.gap === null ? (
                <p class="search-legend">
                  <StandingMark standing="less" text="ui.searches.fewer" />
                  <StandingMark standing="more" text="ui.searches.clicked-more" />
                </p>
              ) : null}
            </div>
            <PositionChart searches={searches} shown={shown} chosen={chosen} onChoose={setPicked} />
          </figure>
          {search === undefined ? (
            <p class="search-facts search-facts--none">{t.t('ui.searches.none')}</p>
          ) : (
            <SearchFacts searches={searches} search={search} headingRef={facts} />
          )}
        </div>
      </div>

      <StartList searches={searches} chosen={chosen} onChoose={choose} />
      <SearchTable searches={searches} shown={shown} chosen={chosen} onChoose={choose} />
      <Places data={open.data} />

      {diagnostics.length === 0 ? null : (
        <section class="section" aria-labelledby="searches-notes">
          <h2 id="searches-notes">{t.t('ui.gsc.diagnostics')}</h2>
          <DiagnosticList diagnostics={diagnostics} />
        </section>
      )}
    </div>
  );
}

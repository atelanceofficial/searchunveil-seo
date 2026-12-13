import {
  analyzeSearchConsole,
  importSearchConsole,
  MENTION_CERTAINTY,
  MENTION_KINDS,
  percent,
  reviewHtml,
  STATUS_ORDER,
  type FindingStatus,
  type SearchConsoleReport,
} from '@searchunveil/core';
import type { ComponentChildren } from 'preact';
import { useEffect, useMemo, useState } from 'preact/hooks';
import { seriesFor } from '../components/chart-math.ts';
import { FindingCard } from '../components/FindingCard.tsx';
import { Icon, type IconName } from '../components/Icon.tsx';
import { MetricTiles } from '../components/MetricTiles.tsx';
import { Sparkline } from '../components/Sparkline.tsx';
import { StatusBadge } from '../components/StatusBadge.tsx';
import { AgentSetup } from '../components/AgentSetup.tsx';
import { Globe } from '../components/Globe.tsx';
import { Signal } from '../components/Signal.tsx';
import { TrendChart } from '../components/TrendChart.tsx';
import { useI18n, type MessageKey } from '../lib/i18n.tsx';
import { parseInertHtml } from '../lib/inert-html.ts';
import { useReducedMotion, useArtPaused } from '../lib/motion.ts';
import { href, type ROUTES } from '../lib/router.ts';
import { useLocalToday } from '../lib/today.ts';
import { FAQ } from '../seo/faq.ts';
import { SAMPLE_PAGE_HTML, SAMPLE_PAGE_URL } from '../samples/page.ts';
import { sampleSearchConsoleFiles } from '../samples/search-console.ts';

const PRINCIPLES: readonly { readonly icon: IconName; readonly text: MessageKey }[] = [
  { icon: 'lock', text: 'ui.home.principle.local' },
  { icon: 'review', text: 'ui.home.principle.evidence' },
  { icon: 'info', text: 'ui.home.principle.limits' },
];

/**
 * The fictional sample export, analyzed in the browser like any file a person chooses. Its dates
 * end a few days before `today`, as a real export's do, so it is analyzed again whenever the
 * date changes: both periods always lead up to the present.
 */
function useSampleReport(today: string): SearchConsoleReport | null {
  const [report, setReport] = useState<SearchConsoleReport | null>(null);
  useEffect(() => {
    let current = true;
    // The previous day's report stays on screen until the new one is ready.
    void importSearchConsole(sampleSearchConsoleFiles(today)).then((imported) => {
      if (current && imported.ok) setReport(analyzeSearchConsole(imported.value));
    });
    return () => {
      current = false;
    };
  }, [today]);
  return report;
}

/** How the sample page's findings divide between the four statuses. */
function useSampleCounts(): Readonly<Record<FindingStatus, number>> | null {
  return useMemo(() => {
    const result = reviewHtml(SAMPLE_PAGE_HTML, parseInertHtml, { url: SAMPLE_PAGE_URL });
    return result.ok ? result.value.counts : null;
  }, []);
}

function ToolCard(props: {
  readonly route: (typeof ROUTES)[number];
  readonly icon: IconName;
  readonly name: MessageKey;
  readonly title: MessageKey;
  readonly text: MessageKey;
  readonly action: MessageKey;
  readonly children: ComponentChildren;
}) {
  const { t } = useI18n();
  return (
    <li class="tool" data-tool={props.route}>
      <p class="tool__name">
        <span class="tool__icon">
          <Icon name={props.icon} />
        </span>
        {t.t(props.name)}
      </p>
      {/* A glimpse of the tool's real output on sample data; the words beside it explain it. */}
      <div class="tool__preview" aria-hidden="true">
        {props.route === 'mentions' ? null : (
          <span class="tool__sample">{t.t('ui.gsc.sample.badge')}</span>
        )}
        {props.children}
      </div>
      <h2 class="tool__title">{t.t(props.title)}</h2>
      <p class="tool__text">{t.t(props.text)}</p>
      <a class="tool__action" href={href(props.route)}>
        {t.t(props.action)}
      </a>
    </li>
  );
}

/**
 * A title with the word it turns on marked between asterisks, as each language's message marks it:
 * that word is set apart, in brass italics where the script has them.
 */
function emphasized(text: string) {
  return text
    .split(/\*([^*]+)\*/)
    .map((part, index) => (index % 2 === 1 ? <em key={index}>{part}</em> : part));
}

export function Home() {
  const { t } = useI18n();
  const report = useSampleReport(useLocalToday());
  const counts = useSampleCounts();
  const reducedMotion = useReducedMotion();
  const [paused, setPaused] = useArtPaused('globe');
  const [signalPaused, setSignalPaused] = useArtPaused('signal');
  const signalLabel = t.t(signalPaused ? 'ui.home.signal.play' : 'ui.home.signal.pause');
  const impressions = report?.comparison?.impressions ?? null;
  const recentStart =
    report?.comparison === null || report?.comparison === undefined
      ? -1
      : report.series.findIndex((p) => p.date === report.comparison?.current.start);
  const totalFindings =
    counts === null ? 0 : STATUS_ORDER.reduce((sum, status) => sum + counts[status], 0);

  return (
    <>
      <section class="hero tone-dark" aria-labelledby="home-title">
        <div class="hero__inner">
          <div class="hero__copy">
            <p class="hero__label">
              <Icon name="spark" />
              {t.t('ui.home.eyebrow')}
            </p>
            <h1 id="home-title" class="hero__title" tabIndex={-1} data-page-heading>
              {emphasized(t.t('ui.home.title'))}
            </h1>
            <p class="hero__lead">{t.t('ui.home.lead')}</p>
            <div class="actions hero__actions">
              <a class="button button--primary" href={href('page-review')}>
                <Icon name="scan" />
                {t.t('ui.home.audit')}
              </a>
              <a class="button" href={href('sample')}>
                <Icon name="demo" />
                {t.t('ui.home.demo')}
              </a>
            </div>
            <a class="local-note" href={href('privacy')}>
              <Icon name="shield" />
              {t.t('ui.app.local')}
            </a>
          </div>
          <div class="hero__art">
            <div class="hero__globe" aria-hidden="true">
              <Globe mode={reducedMotion ? 'still' : paused ? 'paused' : 'moving'} />
            </div>
            {reducedMotion ? null : (
              <button
                type="button"
                class="motion-toggle"
                aria-label={t.t(paused ? 'ui.home.motion.play' : 'ui.home.motion.pause')}
                title={t.t(paused ? 'ui.home.motion.play' : 'ui.home.motion.pause')}
                onClick={() => {
                  setPaused(!paused);
                }}
              >
                <Icon name={paused ? 'play' : 'pause'} />
              </button>
            )}
          </div>
          <AgentSetup />
        </div>
      </section>

      <div class="tool-shelf tone-dark">
        <ul class="tools" role="list">
          <ToolCard
            route="search-console"
            icon="chart"
            name="ui.nav.search-console"
            title="ui.home.gsc.title"
            text="ui.home.gsc.text"
            action="ui.home.gsc.action"
          >
            {report === null ? null : (
              <div class="preview-trend">
                <Sparkline
                  values={seriesFor(report.series, 'impressions').average}
                  highlightFrom={recentStart > 0 ? recentStart : undefined}
                />
                {impressions?.relativeChange === null || impressions === null ? null : (
                  <p class="preview-trend__readout">
                    <span class="preview-trend__value">
                      {t.value(percent(impressions.relativeChange, true))}
                    </span>
                    <span class="readout">{t.t('metric.impressions')}</span>
                  </p>
                )}
              </div>
            )}
          </ToolCard>
          <ToolCard
            route="page-review"
            icon="page"
            name="ui.nav.page-review"
            title="ui.home.page.title"
            text="ui.home.page.text"
            action="ui.home.page.action"
          >
            {counts === null || totalFindings === 0 ? null : (
              <div class="preview-findings">
                <div class="preview-findings__bar">
                  {STATUS_ORDER.map((status) =>
                    counts[status] === 0 ? null : (
                      <span
                        key={status}
                        class={`preview-findings__part preview-findings__part--${status}`}
                        style={{ flexGrow: counts[status] }}
                      />
                    ),
                  )}
                </div>
                <ul class="preview-findings__legend" role="list">
                  {STATUS_ORDER.map((status) => (
                    <li key={status}>
                      <StatusBadge status={status} />
                      <strong>{t.value(counts[status])}</strong>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </ToolCard>
          <ToolCard
            route="mentions"
            icon="quote"
            name="ui.nav.mentions"
            title="ui.home.mentions.title"
            text="ui.home.mentions.text"
            action="ui.home.mentions.action"
          >
            <div class="preview-log">
              {MENTION_KINDS.map((kind) => (
                <span key={kind} class="tag">
                  {t.t(`mentions.kind.${kind}`)}
                </span>
              ))}
              {MENTION_CERTAINTY.map((certainty) => (
                <span
                  key={certainty}
                  class={certainty === 'uncertain' ? 'tag tag--uncertain' : 'tag'}
                >
                  {t.t(`mentions.certainty.${certainty}`)}
                </span>
              ))}
            </div>
          </ToolCard>
        </ul>
        <section class="ai-check" aria-labelledby="ai-check-title">
          <Icon name="spark" />
          <div>
            <h2 id="ai-check-title">{t.t('ui.nav.visibility')}</h2>
            <p>{t.t('ui.home.visibility')}</p>
          </div>
          <a href={href('visibility')} class="button">
            {t.t('ui.home.plans')}
          </a>
        </section>
      </div>
      {report?.headline === null || report?.headline === undefined ? null : (
        <section class="showcase tone-dark" aria-labelledby="showcase-title">
          <div class="showcase__inner">
            <div class="showcase__intro">
              <div class="showcase__head">
                <p class="hero__label">
                  <Icon name="chart" />
                  {t.t('ui.gsc.sample.badge')}
                </p>
                <h2 id="showcase-title">{emphasized(t.t('ui.home.showcase.title'))}</h2>
                <p class="showcase__text">{t.t('ui.home.showcase.text')}</p>
              </div>
              <div class="showcase__art">
                <Signal mode={reducedMotion ? 'still' : signalPaused ? 'paused' : 'moving'} />
                {reducedMotion ? null : (
                  <button
                    type="button"
                    class="motion-toggle"
                    aria-label={signalLabel}
                    title={signalLabel}
                    onClick={() => {
                      setSignalPaused(!signalPaused);
                    }}
                  >
                    <Icon name={signalPaused ? 'play' : 'pause'} />
                  </button>
                )}
              </div>
            </div>
            <div class="showcase__grid">
              <div class="headline">
                <FindingCard finding={report.headline} />
              </div>
              <MetricTiles report={report} />
            </div>
            {report.series.length > 1 ? (
              <TrendChart points={report.series} comparison={report.comparison} />
            ) : null}
          </div>
        </section>
      )}

      <section class="principles" aria-labelledby="principles-title">
        <h2 id="principles-title">{t.t('ui.home.principles')}</h2>
        <ul class="principles__list" role="list">
          {PRINCIPLES.map((principle) => (
            <li key={principle.text}>
              <span class="principles__icon">
                <Icon name={principle.icon} />
              </span>
              <span>{t.t(principle.text)}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Plain answers to what people ask about SearchUnveil, the same words as the page's
          structured data. */}
      <section class="faq" aria-labelledby="faq-title">
        <h2 id="faq-title">{t.t('ui.faq.title')}</h2>
        <div class="faq__list">
          {FAQ.map(([question, answer]) => (
            <details key={question} class="faq__item">
              <summary>{t.t(question)}</summary>
              <p>{t.t(answer)}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}

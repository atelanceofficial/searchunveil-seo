import { percent, type SearchConsoleReport } from '@searchunveil/core';
import { Fragment, type ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import { href } from '../lib/router.ts';
import { useI18n } from '../lib/i18n.tsx';
import { Icon } from './Icon.tsx';
import { ToolGraphic } from './ToolGraphic.tsx';
import { seriesFor } from './chart-math.ts';
import '../styles/library.css';

const entries = [
  {
    id: 'search-console',
    kind: 'search',
    icon: 'chart',
    title: 'ui.home.gsc.title',
    text: 'ui.home.gsc.text',
    action: 'ui.home.gsc.action',
  },
  {
    id: 'page-review',
    kind: 'review',
    icon: 'scan',
    title: 'ui.home.page.title',
    text: 'ui.home.page.text',
    action: 'ui.home.page.action',
  },
  {
    id: 'visibility',
    kind: 'visibility',
    icon: 'spark',
    title: 'ui.home.visibility.title',
    text: 'ui.home.visibility',
    action: 'ui.home.plans',
  },
  {
    id: 'mentions',
    kind: 'mentions',
    icon: 'quote',
    title: 'ui.home.mentions.title',
    text: 'ui.home.mentions.text',
    action: 'ui.home.mentions.action',
  },
] as const;

/** The chart and the numbers use the same two periods as the sample report below. */
function Performance({ report }: { readonly report: SearchConsoleReport }) {
  const { t } = useI18n();
  const [metric, setMetric] = useState<'impressions' | 'clicks'>('impressions');
  const change = report.comparison?.[metric];
  if (change?.current === null || change?.current === undefined) return null;
  const { daily, average } = seriesFor(report.series, metric);
  const start = report.series.findIndex((p) => p.date === report.comparison?.previous.start);
  const bars = daily.slice(Math.max(0, start));
  const line = average.slice(Math.max(0, start));
  const high = Math.max(1, ...bars.map((n) => n ?? 0)) * 1.07;
  const step = 552 / bars.length;
  const y = (n: number) => 140 - (132 * n) / high;
  const x = (i: number) => 4 + (i + 0.5) * step;
  const d = line
    .map((n, i) =>
      n === null
        ? ''
        : `${i === 0 || line[i - 1] === null ? 'M' : 'L'}${x(i).toFixed(1)} ${y(n).toFixed(1)}`,
    )
    .join(' ');
  const last = line.at(-1) ?? 0;
  return (
    <div class="library-chart">
      <div class="library-chart__controls">
        <span>{t.t('ui.gsc.sample.badge')}</span>
        <div>
          {(['impressions', 'clicks'] as const).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={key === metric}
              onClick={() => {
                setMetric(key);
              }}
            >
              {t.t(`metric.${key}`)}
            </button>
          ))}
        </div>
      </div>
      <div class="library-chart__reading" aria-live="polite">
        <strong>{t.value(change.current)}</strong>
        {change.relativeChange === null ? null : (
          <span data-positive={change.relativeChange >= 0}>
            {t.value(percent(change.relativeChange, true))}
          </span>
        )}
      </div>
      <svg
        key={metric}
        viewBox="0 0 560 145"
        preserveAspectRatio="none"
        class="library-chart__plot"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="plot-bar" x1="0" x2="0" y1="0" y2="1">
            <stop stop-color="#8ed6ff" stop-opacity=".55" />
            <stop offset="1" stop-color="#347cca" stop-opacity=".08" />
          </linearGradient>
          <linearGradient id="plot-fill" x1="0" x2="0" y1="0" y2="1">
            <stop stop-color="#fbc877" stop-opacity=".22" />
            <stop offset="1" stop-color="#e5a956" stop-opacity="0" />
          </linearGradient>
        </defs>
        {[8, 41, 74, 107, 140].map((y) => (
          <path
            key={y}
            d={`M4 ${y} h552`}
            stroke="#b6d4f4"
            stroke-opacity=".14"
            stroke-dasharray="2 5"
          />
        ))}
        {bars.map((n, i) =>
          n === null ? null : (
            <rect
              key={i}
              x={x(i) - step * 0.29}
              width={step * 0.58}
              y={y(n)}
              height={140 - y(n)}
              rx="2"
              fill="url(#plot-bar)"
              opacity={i < bars.length / 2 ? 0.59 : 0.96}
            />
          ),
        )}
        <path d={`${d} L${x(line.length - 1)} 140 H${x(0)}Z`} fill="url(#plot-fill)" />
        <path
          d={d}
          class="library-chart__trace"
          fill="none"
          stroke="#ffd393"
          stroke-width="2.2"
          stroke-linejoin="round"
          stroke-linecap="round"
          pathLength="1"
          vector-effect="non-scaling-stroke"
        />
        <circle cx={x(line.length - 1)} cy={y(last)} r="7" fill="#ffce8226" />
        <circle cx={x(line.length - 1)} cy={y(last)} r="3.4" fill="#ffda9e" />
      </svg>
      <span class="library-chart__legend">
        {t.t('ui.chart.daily')} <span>{t.t('ui.chart.average')}</span>
      </span>
    </div>
  );
}

export function ToolLibrary(props: {
  readonly heading: ComponentChildren;
  readonly report: SearchConsoleReport | null;
}) {
  const { t } = useI18n();
  const [selected, select] = useState<string>('search-console');
  return (
    <section class="tool-shelf tone-dark" aria-labelledby="library-heading">
      <div class="tool-browser">
        <div class="tool-heading">
          <p class="hero__label">
            <Icon name="globe" />
            {t.t('ui.home.tools')}
          </p>
          <h2 id="library-heading" tabIndex={-1}>
            {props.heading}
          </h2>
        </div>
        {entries.map((entry) => {
          const opened = entry.id === selected;
          const name = t.t(`ui.nav.${entry.id}`);
          return (
            <Fragment key={entry.id}>
              <button
                type="button"
                class="tool-option"
                id={`choose-${entry.id}`}
                aria-controls={`preview-${entry.id}`}
                aria-expanded={opened}
                aria-disabled={opened}
                onClick={(event) => {
                  if (opened) return;
                  const source = event.currentTarget;
                  select(entry.id);
                  requestAnimationFrame(() => {
                    const header = document.querySelector('.site-header');
                    if (source.getBoundingClientRect().top < (header?.clientHeight ?? 0))
                      source.scrollIntoView({ block: 'start' });
                  });
                }}
              >
                <Icon name={entry.icon} />
                <span>{name}</span>
                <svg
                  class="tool-option__mark"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  aria-hidden="true"
                >
                  <path d="M4 10h12" />
                  <path d="M10 4v12" />
                </svg>
              </button>
              <div
                class="tool-detail"
                hidden={!opened}
                id={`preview-${entry.id}`}
                role="region"
                aria-labelledby={`choose-${entry.id}`}
              >
                {opened ? (
                  <div class="tool-detail__inside">
                    <div class="tool-detail__figure">
                      {entry.kind === 'search' ? (
                        props.report && <Performance report={props.report} />
                      ) : (
                        <ToolGraphic kind={entry.kind} />
                      )}
                    </div>
                    <div class="tool-detail__content">
                      <h3>{t.t(entry.title)}</h3>
                      <p>{t.t(entry.text)}</p>
                      <a class="button" href={href(entry.id)}>
                        <Icon name={entry.icon} />
                        {t.t(entry.action)}
                      </a>
                    </div>
                  </div>
                ) : null}
              </div>
            </Fragment>
          );
        })}
      </div>
    </section>
  );
}

import {
  clicksAtRate,
  date,
  dateRange,
  siteAddress,
  type ClickDrivers,
  type PeriodComparison,
  type SearchConsoleReport,
} from '@searchunveil/core';
import { useId, useState } from 'preact/hooks';
import { downloadText } from '../lib/download.ts';
import { openQuestion, openPage } from '../lib/handoff.ts';
import { useI18n } from '../lib/i18n.tsx';
import {
  driverExplanation,
  priorityText,
  rateLabel,
  searchInsightText,
  sensitiveDay,
  signedClicks,
} from '../lib/search-insights.ts';
import { Icon } from './Icon.tsx';
import '../styles/insights.css';

function ClickScenario({
  comparison,
  drivers,
}: {
  readonly comparison: PeriodComparison;
  readonly drivers: ClickDrivers;
}) {
  const { t } = useI18n();
  const id = useId();
  const { current, previous } = comparison;
  const [choice, setChoice] = useState<number | null>(null);
  const previousRate = previous.clicks / previous.impressions;
  const baseline = Math.round(previousRate * 10000);
  const value = choice ?? baseline;
  const clicks =
    choice === null ? drivers.atPreviousRate : clicksAtRate(current.impressions, choice, 10000);
  const rate = rateLabel(choice === null ? previousRate : choice / 10000, t);
  // Zoom in around the observed rates for useful thumb control on a small screen.
  const max = Math.min(
    10000,
    Math.max(
      500,
      Math.ceil(Math.max(previousRate, current.clicks / current.impressions) * 160) * 100,
    ),
  );
  return (
    <details class="click-scenario">
      <summary>{t.t('ui.drivers.scenario')}</summary>
      <div>
        <label for={id}>
          {t.t('ui.drivers.assumption')} <strong>{rate}</strong>
        </label>
        <input
          id={id}
          type="range"
          min="0"
          max={max}
          value={value}
          step="1"
          aria-valuetext={rate}
          onInput={(event) => {
            const n = event.currentTarget.valueAsNumber;
            setChoice(n);
          }}
        />
        <p aria-live="polite" aria-atomic="true">
          {t.t('ui.drivers.simulation', {
            impressions: current.impressions,
            clicks,
            delta: signedClicks(clicks - current.clicks, t),
          })}
        </p>
        <button
          type="button"
          class="button button--small"
          onClick={() => {
            setChoice(null);
          }}
        >
          {t.t('ui.drivers.reset')}
        </button>
      </div>
    </details>
  );
}

/** A shared zero and scale make offsets visible even if the net is almost flat.
 * Signed counts above are the canonical accessible version. */
function Contribution({ value, peak }: { readonly value: number; readonly peak: number }) {
  const id = useId();
  const extent = (197 * Math.abs(value)) / Math.max(1, peak);
  const left = value < 0 ? 200 - extent : 200;
  const end = value < 0 ? left : 200 + extent;
  return (
    <svg
      class="driver-balance"
      data-sign={Math.sign(value)}
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 400 10"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id={id} x1={value < 0 ? '100%' : '0%'} x2={value < 0 ? '0%' : '100%'}>
          <stop offset="0" stop-color="currentColor" stop-opacity=".34" />
          <stop offset="1" stop-color="currentColor" />
        </linearGradient>
      </defs>
      <path d="M0 5H400 M200 0V10" stroke="currentColor" stroke-opacity=".24" stroke-width="1" />
      {value !== 0 && (
        <g>
          <rect x={left} y="3.25" width={extent} height="3.5" rx="1.75" fill={`url(#${id})`} />
          <circle cx={end} cy="5" r="2.55" fill="currentColor" />
        </g>
      )}
    </svg>
  );
}

function ClickBridge({
  comparison,
  drivers,
}: {
  readonly comparison: PeriodComparison;
  readonly drivers: ClickDrivers;
}) {
  const { t } = useI18n();
  const { previous, current } = comparison;
  const peak = Math.max(
    Math.abs(drivers.fromImpressions),
    Math.abs(drivers.fromRate),
    Math.abs(drivers.net),
  );
  return (
    <>
      <div class="driver-summary">
        <div>
          <p>{driverExplanation(drivers, comparison, t)}</p>
          <div class="driver-periods">
            {[previous, current].map((period, i) => (
              <div key={period.start}>
                <span>{t.t(i === 0 ? 'evidence.previous-period' : 'evidence.recent-period')}</span>
                <span>{t.value(dateRange(period.start, period.end))}</span>
                <span>{t.t('metric.clicks')}</span> <strong>{t.value(period.clicks)}</strong>
              </div>
            ))}
          </div>
        </div>
        <dl class="driver-ledger">
          {(
            [
              ['volume', drivers.fromImpressions],
              ['rate', drivers.fromRate],
              ['net', drivers.net],
            ] as const
          ).map(([key, amount]) => (
            <div key={key}>
              <dt>{t.t(`ui.drivers.${key}`)}</dt>
              <dd data-sign={Math.sign(amount)}>
                {signedClicks(amount, t)}
                <Contribution value={amount} peak={peak} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <p class="hint">{t.t('ui.drivers.method')}</p>
      {drivers.sensitive && (
        <p class="callout">
          <Icon name="attention" />
          <span>{sensitiveDay(drivers.sensitive, t)}</span>
        </p>
      )}
      <div class="driver-tools">
        {drivers.days.length > 0 && (
          <details class="click-days">
            <summary>{t.t('ui.drivers.days')}</summary>
            <ol role="list">
              {drivers.days.map((day) => (
                <li key={day.current}>
                  <span>
                    {t.value(date(day.previous))} <b>{t.value(day.before)}</b>
                  </span>
                  <Icon name="arrow" />
                  <span>
                    {t.value(date(day.current))} <b>{t.value(day.after)}</b>
                  </span>
                  <strong>{signedClicks(day.difference, t)}</strong>
                </li>
              ))}
            </ol>
          </details>
        )}
        <ClickScenario comparison={comparison} drivers={drivers} />
      </div>
    </>
  );
}

export function ClickAnalysis({
  report,
  sample,
}: {
  readonly report: SearchConsoleReport;
  readonly sample: boolean;
}) {
  const { t } = useI18n();
  const id = useId();
  const { comparison, drivers, priorities } = report;
  if (!drivers && !priorities.length) return null;
  const hasBridge = Boolean(drivers && comparison);
  const Heading = hasBridge ? 'h3' : 'h2';
  return (
    <section class="panel insight click-analysis" aria-labelledby={id}>
      {drivers && comparison && (
        <>
          <h2 id={id}>
            <Icon name="compare" />
            {t.t('ui.drivers.title')}
          </h2>
          <ClickBridge drivers={drivers} comparison={comparison} />
        </>
      )}
      {priorities.length > 0 && (
        <>
          <Heading id={hasBridge ? undefined : id}>{t.t('ui.focus.title')}</Heading>
          <p class="hint">{t.t('ui.focus.scope')}</p>
          <div class="insight-grid">
            {priorities.map((priority) => (
              <div key={priority.kind} class="search-focus">
                <span>{t.t(`table.${priority.kind}`)}</span>
                <strong class={priority.kind === 'page' ? 'page-address' : undefined}>
                  <bdi>
                    {priority.kind === 'page'
                      ? priority.row.key.split('/').map((part, i) => (
                          <>
                            {i > 0 ? (
                              <>
                                /<wbr />
                              </>
                            ) : null}
                            {part}
                          </>
                        ))
                      : priority.row.key}
                  </bdi>
                </strong>
                <div>
                  {t.t('metric.impressions')} <b>{t.value(priority.row.primary.impressions)}</b> ·{' '}
                  {t.t('metric.clicks')} <b>{t.value(priority.row.primary.clicks)}</b>
                </div>
                <p>{priorityText(priority, t)}</p>
                {priority.kind === 'page' && siteAddress(priority.row.key) !== null && (
                  <button
                    class="button button--small"
                    type="button"
                    onClick={() => {
                      openPage(priority.row.key);
                    }}
                  >
                    {t.t('ui.nav.page-review')}
                    <Icon name="arrow" />
                  </button>
                )}
                {priority.kind === 'query' && (
                  <button
                    class="button button--small"
                    type="button"
                    onClick={() => {
                      openQuestion(priority.row.key);
                    }}
                  >
                    {t.t('ui.focus.check')}
                    <Icon name="arrow" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </>
      )}
      <div class="actions">
        <button
          type="button"
          class="button"
          onClick={() => {
            const title = sample ? t.t('ui.gsc.sample.title') : t.t('ui.gsc.report');
            downloadText(
              'SearchUnveil' + (sample ? '-sample' : '') + '.txt',
              `${title}\n\n${searchInsightText(report, t)}\n`,
              'text/plain;charset=utf-8',
            );
          }}
        >
          <Icon name="download" />
          {t.t('ui.focus.download')}
        </button>
      </div>
    </section>
  );
}

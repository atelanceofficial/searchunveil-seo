import { decimal, percent, type SearchConsoleReport } from '@searchunveil/core';
import { useEffect, useId, useMemo, useRef, useState } from 'preact/hooks';
import { useI18n } from '../lib/i18n.tsx';
import { niceTicks, seriesFor } from './chart-math.ts';
import '../styles/library-chart.css';

type Metric = 'impressions' | 'clicks';
const WIDTH = 560;
const HEIGHT = 140;

// Weekly means include the days immediately before the displayed comparison.
function comparisonPlot(report: SearchConsoleReport, metric: Metric) {
  const { comparison, series } = report;
  if (!comparison) return null;
  const start = series.findIndex((day) => day.date === comparison.previous.start);
  const end = series.findIndex((day) => day.date === comparison.current.end);
  if (start < 0 || end <= start) return null;
  const days = series.slice(start, end + 1);
  const daily = days.map((day) => day[metric]);
  const average = seriesFor(series, metric).average.slice(start, end + 1);
  if (!average.every((value) => value !== null)) return null;
  const high = Math.max(1, ...daily, ...average);
  const low = Math.min(...daily, ...average) * 0.75;
  const ticks = niceTicks(low, high).filter((n) => n >= low && n <= high);
  const step = WIDTH / (end - start);
  const y = (value: number) => 12 + ((high - value) / (high - low)) * (HEIGHT - 16);

  // Match the incoming and outgoing tangents at each observation. A turning point
  // stays flat, so the curves never invent a higher peak or a lower trough.
  function trace(values: readonly number[]) {
    const points = values.map(y);
    const slope = points.map((value, i) => {
      const left = value - (points[i - 1] ?? value);
      const right = (points[i + 1] ?? value) - value;
      return left * right > 0 ? (2 * left * right) / (left + right) : 0;
    });
    return points
      .map((v, i) => {
        const prev = points[i - 1];
        if (prev === undefined) return 'M0 ' + v.toFixed(2);
        const x = i * step;
        const curve = [
          x - (2 * step) / 3,
          prev + (slope[i - 1] ?? 0) / 3,
          x - step / 3,
          v - (slope[i] ?? 0) / 3,
          x,
          v,
        ];
        return 'C' + curve.map((n) => n.toFixed(2)).join(' ');
      })
      .join('');
  }
  return {
    days,
    daily,
    average,
    y,
    step,
    ticks,
    dailyPath: trace(daily),
    meanPath: trace(average),
  };
}

export function LibraryChart({ report }: { readonly report: SearchConsoleReport }) {
  const { t, locale } = useI18n();
  const id = useId();
  const [metric, setMetric] = useState<Metric>('impressions');
  const [index, inspect] = useState<number | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const plot = useMemo(() => comparisonPlot(report, metric), [report, metric]);
  const date = useMemo(
    () => new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric', timeZone: 'UTC' }),
    [locale],
  );

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const enter = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          element.dataset['entered'] = '';
          enter.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    enter.observe(element);
    return () => {
      enter.disconnect();
    };
  }, []);

  const { comparison } = report;
  if (!plot || !comparison) return null;
  const { days, daily, average, y, step, ticks, dailyPath, meanPath } = plot;
  const change = comparison[metric].relativeChange;
  const last = days.length - 1;
  const active = index ?? last;
  const day = (i: number) => date.format(Date.parse(days[i]?.date ?? comparison.current.end));
  const current = t.value(daily[active] ?? 0);
  const mean = t.value(decimal(average[active] ?? 0, 1));
  const dailyLabel = t.t(`ui.chart.daily.${metric}`);
  const meanLabel = t.t('ui.chart.average');
  const paint = (name: string) => `url(#${id}-${name})`;
  const pointAt = (element: HTMLElement, clientX: number) => {
    const rect = element.getBoundingClientRect();
    const share = (clientX - rect.left) / rect.width;
    inspect(Math.round(Math.max(0, Math.min(1, share)) * last));
  };

  return (
    <div ref={root} class="library-chart">
      <div class="library-chart__controls">
        <span>{t.t('ui.gsc.sample.badge')}</span>
        <div role="group" aria-label={t.t('ui.chart.metric')}>
          {(['impressions', 'clicks'] as const).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={key === metric}
              onClick={() => {
                inspect(null);
                setMetric(key);
              }}
            >
              {t.t(`metric.${key}`)}
            </button>
          ))}
        </div>
      </div>
      <div class="library-chart__summary" aria-live="polite" aria-atomic="true">
        <div class="library-chart__reading">
          <strong>{t.value(comparison.current[metric])}</strong>
          <span class="visually-hidden">{t.t(`metric.${metric}`)}</span>
          {change === null ? null : (
            <span class="library-chart__change" data-positive={change >= 0}>
              {change !== 0 && (
                <svg
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.7"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path d="M2 12.5 13 2.5M5.5 2.5H13V10" />
                </svg>
              )}
              {t.value(percent(change, true))}
            </span>
          )}
        </div>
        {t.t('ui.chart.comparison', { days: comparison.current.days })}
      </div>
      <div
        class="library-chart__pane"
        dir="ltr"
        onMouseDown={(event) => {
          // Keep the slider focused after the compatibility mouse event on a tap.
          event.preventDefault();
        }}
        onPointerDown={(event) => {
          slider.current?.focus({ preventScroll: true });
          pointAt(event.currentTarget, event.clientX);
        }}
        onPointerMove={(event) => {
          pointAt(event.currentTarget, event.clientX);
        }}
        onPointerCancel={() => {
          inspect(null);
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === 'mouse') inspect(null);
        }}
      >
        <input
          ref={slider}
          type="range"
          min="0"
          max={last}
          value={active}
          aria-label={dailyLabel}
          aria-valuetext={`${day(active)}, ${dailyLabel} ${current}, ${meanLabel} ${mean}`}
          onInput={(event) => {
            inspect(event.currentTarget.valueAsNumber);
          }}
          onFocus={() => {
            inspect(active);
          }}
          onBlur={() => {
            inspect(null);
          }}
          onKeyDown={(event) => {
            if (event.key === 'Escape') inspect(null);
          }}
        />
        {ticks.map((n) => (
          <span
            key={n}
            class="library-chart__tick"
            aria-hidden="true"
            style={{ top: `${(y(n) * 100) / HEIGHT}%` }}
          >
            {t.value(n)}
          </span>
        ))}
        <svg
          class="library-chart__plot"
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={id + '-mist'} x2="0" y2="1">
              <stop stop-color="#7fcaff" stop-opacity=".36" />
              <stop offset=".66" stop-color="#509add" stop-opacity=".12" />
              <stop offset="1" stop-color="#3876b0" stop-opacity="0" />
            </linearGradient>
            <linearGradient id={id + '-gold'} x2="0" y2="1">
              <stop stop-color="#ffce7b" stop-opacity=".24" />
              <stop offset="1" stop-color="#b06f31" stop-opacity="0" />
            </linearGradient>
          </defs>
          {ticks.map((axis) => (
            <path
              key={axis}
              d={`M0 ${y(axis)} H${WIDTH}`}
              stroke="#acd2f84a"
              stroke-dasharray="1.5 5"
            />
          ))}
          <path d={`M${WIDTH / 2} 0V${HEIGHT}`} stroke="#adcbe359" stroke-dasharray="3 5" />
          <g key={metric} class="library-chart__series" fill="none" stroke-linecap="round">
            <path d={`${dailyPath} V${HEIGHT} H0Z`} fill={paint('mist')} />
            <path
              d={dailyPath}
              stroke="#90c6ed"
              stroke-width="1.3"
              vector-effect="non-scaling-stroke"
            />
            <path d={`${meanPath} V${HEIGHT} H0Z`} fill={paint('gold')} />
            <path d={meanPath} stroke="#ffb760" stroke-opacity=".2" stroke-width="6" />
            <path
              d={meanPath}
              stroke="#ffda92"
              stroke-width="2.15"
              vector-effect="non-scaling-stroke"
            />
            <path
              class="library-chart__comet"
              d={meanPath}
              stroke="#fff9da"
              stroke-width="4"
              pathLength="1"
            />
          </g>
          {index !== null && (
            <path
              d={`M${active * step} 0V${HEIGHT}`}
              stroke="#d5eaffab"
              vector-effect="non-scaling-stroke"
            />
          )}
        </svg>
        <span
          class="library-chart__point"
          style={{
            left: `${(100 * active) / last}%`,
            top: `${(y(average[active] ?? 0) * 100) / HEIGHT}%`,
          }}
        />
        {index !== null && (
          <span
            class="library-chart__point library-chart__point--blue"
            style={{
              left: `${(100 * active) / last}%`,
              top: `${(y(daily[active] ?? 0) * 100) / HEIGHT}%`,
            }}
          />
        )}
      </div>
      <div aria-hidden="true" class="library-chart__dates" dir="ltr">
        {index === null ? (
          <>
            <span>{day(0)}</span>
            <span>{day(comparison.previous.days)}</span>
            <span>{day(last)}</span>
          </>
        ) : (
          <>
            <b>{day(active)}</b>
            <b class="library-chart__daily">{current}</b>
            <b class="library-chart__mean">{mean}</b>
          </>
        )}
      </div>
      <div class="library-chart__legend">
        <span class="library-chart__daily">{dailyLabel}</span>
        <span class="library-chart__mean">{meanLabel}</span>
      </div>
    </div>
  );
}

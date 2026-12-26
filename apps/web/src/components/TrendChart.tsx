import { decimal, percent, text, type DailyPoint, type PeriodComparison } from '@searchunveil/core';
import { niceTicks, seriesFor, type ChartMetric } from './chart-math.ts';
import { useCallback, useId, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { useI18n, type MessageKey } from '../lib/i18n.tsx';
import { DataTable } from './DataTable.tsx';

const LABELS: Readonly<Record<ChartMetric, MessageKey>> = {
  clicks: 'metric.clicks',
  impressions: 'metric.impressions',
  ctr: 'metric.ctr',
  position: 'metric.position',
};

const HEIGHT = 246;
const MARGIN = { top: 28, right: 16, bottom: 32, left: 56 } as const;

function path(
  values: readonly (number | null)[],
  x: (i: number) => number,
  y: (v: number) => number,
): string {
  let d = '';
  let drawing = false;
  values.forEach((value, i) => {
    if (value === null) {
      drawing = false;
      return;
    }
    d += `${drawing ? 'L' : 'M'}${x(i).toFixed(1)} ${y(value).toFixed(1)}`;
    drawing = true;
  });
  return d;
}

function useWidth(fallback: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(fallback);
  useLayoutEffect(() => {
    const element = ref.current;
    if (element === null) return undefined;
    const observer = new ResizeObserver(([entry]) => {
      if (entry !== undefined) setWidth(Math.max(160, Math.round(entry.contentRect.width)));
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, []);
  return { ref, width };
}

export function TrendChart(props: {
  readonly points: readonly DailyPoint[];
  readonly metric: ChartMetric;
  readonly help: string;
  readonly comparison: PeriodComparison | null;
}) {
  const { t, locale } = useI18n();
  const id = useId();
  const { metric } = props;
  const [cursor, inspect] = useState<number | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const { ref, width } = useWidth(640);
  const { points, comparison } = props;
  const series = useMemo(() => seriesFor(points, metric), [points, metric]);

  /** Exact values for the table; compact ones (1.2K) only where axis labels need the room. */
  const formatValue = useCallback(
    (value: number) => {
      if (metric === 'ctr') return t.value(percent(value));
      if (metric === 'position') return t.value(decimal(value, 1));
      return t.value(Number.isInteger(value) ? value : decimal(value, 1));
    },
    [metric, t],
  );
  const formatAxis = (value: number) =>
    metric === 'clicks' || metric === 'impressions'
      ? new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 }).format(
          value,
        )
      : formatValue(value);
  const dayFormat = new Intl.DateTimeFormat(locale, {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });

  const plotWidth = width - MARGIN.left - MARGIN.right;
  const plotHeight = HEIGHT - MARGIN.top - MARGIN.bottom;
  const known = [...series.daily, ...series.average].filter((v): v is number => v !== null);
  const inverted = metric === 'position';
  const ticks = niceTicks(
    inverted ? Math.min(...known, 1) : 0,
    Math.max(...known, inverted ? 2 : 1),
  );
  const yMin = ticks[0] ?? 0;
  const yMax = ticks.at(-1) ?? 1;
  const x = (i: number) =>
    MARGIN.left + (points.length <= 1 ? 0 : (i * plotWidth) / (points.length - 1));
  const y = (value: number) => {
    const share = (value - yMin) / (yMax - yMin || 1);
    return inverted ? MARGIN.top + share * plotHeight : MARGIN.top + (1 - share) * plotHeight;
  };
  const traces = useMemo(
    () => ({
      daily: path(series.daily, x, y),
      mean: path(series.average, x, y),
    }),
    [series, width, yMin, yMax, inverted, points.length],
  );
  const halfStep = points.length <= 1 ? 0 : plotWidth / (points.length - 1) / 2;
  const indexOf = (date: string) => points.findIndex((p) => p.date === date);
  const bands =
    comparison === null
      ? []
      : [
          {
            key: 'previous',
            label: t.t('evidence.previous-period'),
            from: indexOf(comparison.previous.start),
            to: indexOf(comparison.previous.end),
          },
          {
            key: 'recent',
            label: t.t('evidence.recent-period'),
            from: indexOf(comparison.current.start),
            to: indexOf(comparison.current.end),
          },
        ].filter((band) => band.from >= 0 && band.to >= band.from);
  // On narrow screens, fewer dates and no labels inside the bands, so nothing overlaps;
  // the legend names the periods instead.
  const compact = width < 510;
  const xTicks = [
    ...new Set(
      (compact ? [0, 0.5, 1] : [0, 0.25, 0.5, 0.75, 1]).map((f) =>
        Math.round(f * (points.length - 1)),
      ),
    ),
  ];
  const first = points[0]?.date ?? '';
  const last = points.at(-1)?.date ?? '';
  const lastAverage = series.average.findLastIndex((value) => value !== null);
  const metricName = t.t(LABELS[metric]);
  const dailyLabel = t.t(`ui.chart.daily.${metric}`);
  const title = t.t('ui.chart.title', {
    metric: text(locale === 'tr' ? metricName.toLocaleLowerCase('tr') : metricName),
  });

  const lastIndex = points.length - 1;
  const selected = Math.max(0, Math.min(cursor ?? lastIndex, lastIndex));
  const date = t.value({ kind: 'date', value: points[selected]?.date ?? last });
  const reading = (value: number | undefined | null) =>
    value === null || value === undefined ? '–' : formatValue(value);
  const daily = series.daily[selected];
  const mean = series.average[selected];
  const meanLabel = t.t('ui.chart.average');
  // Moving the cursor only needs a new reading. Reuse the table and the two SVG paths.
  const table = useMemo(
    () => (
      <DataTable
        caption={title}
        columns={[
          { label: t.t('ui.table.date') },
          { label: dailyLabel, numeric: true },
          { label: meanLabel, numeric: true },
        ]}
        rows={points.map((point, i) => {
          const daily = series.daily[i] ?? null;
          const average = series.average[i] ?? null;
          return [
            t.value({ kind: 'date', value: point.date }),
            daily === null ? '–' : formatValue(daily),
            average === null ? '–' : formatValue(average),
          ];
        })}
      />
    ),
    [title, t, dailyLabel, meanLabel, points, series, formatValue],
  );
  const incomplete = points[selected]?.incomplete ? ', ' + t.t('ui.chart.incomplete') : '';
  const readout = `${date}, ${dailyLabel} ${reading(daily)}, ${meanLabel} ${reading(mean)}${incomplete}`;
  const chooseDay = (clientX: number) => {
    const bounds = input.current?.getBoundingClientRect();
    if (!bounds?.width) return;
    const share = Math.min(1, Math.max(0, (clientX - bounds.left) / bounds.width));
    inspect(Math.round(lastIndex * share));
  };

  return (
    <figure class="chart" aria-labelledby={`${id}-title`}>
      <figcaption id={`${id}-title`} class="chart__title">
        {title}
        {inverted ? <span class="chart__note"> · {t.t('ui.chart.lower-better')}</span> : null}
      </figcaption>
      <p class="chart__help">{props.help}</p>
      <div class="chart__readings">
        <time dateTime={points[selected]?.date}>{date}</time>
        <span>
          <span class="legend legend--daily">{dailyLabel}</span> <bdi>{reading(daily)}</bdi>
        </span>
        <span>
          <span class="legend legend--average">{meanLabel}</span> <bdi>{reading(mean)}</bdi>
        </span>
        {points[selected]?.incomplete ? (
          <span class="legend legend--incomplete">{t.t('ui.chart.incomplete')}</span>
        ) : null}
      </div>
      <div ref={ref} class="chart__canvas">
        <svg
          width={width}
          height={HEIGHT}
          viewBox={`0 0 ${String(width)} ${String(HEIGHT)}`}
          role="img"
          aria-labelledby={`${id}-title ${id}-desc`}
          class="chart__svg"
        >
          <desc id={`${id}-desc`}>
            {t.t('ui.chart.description', {
              metric: text(metricName),
              start: { kind: 'date', value: first },
              end: { kind: 'date', value: last },
            })}
          </desc>
          <defs>
            <pattern
              id={`${id}-hatch`}
              width="6"
              height="6"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <line class="chart__hatch-line" x1="0" y1="0" x2="0" y2="6" />
            </pattern>
          </defs>
          {bands.map((band) => {
            // Each day owns the half-step on either side of its point, so adjacent periods meet.
            const start = Math.max(MARGIN.left, x(band.from) - halfStep);
            const end = Math.min(width - MARGIN.right, x(band.to) + halfStep);
            return (
              <g key={band.key} class={`chart__band chart__band--${band.key}`}>
                <rect
                  class="chart__band-fill"
                  x={start}
                  y={MARGIN.top}
                  width={Math.max(1, end - start)}
                  height={plotHeight}
                />
                {band.key === 'previous' ? (
                  // Hatching marks the earlier period without relying on color.
                  <rect
                    x={start}
                    y={MARGIN.top}
                    width={Math.max(1, end - start)}
                    height={plotHeight}
                    fill={`url(#${id}-hatch)`}
                  />
                ) : null}
                {compact ? null : (
                  <text x={start + 6} y={MARGIN.top - 10}>
                    {band.label}
                  </text>
                )}
              </g>
            );
          })}
          {ticks.map((tick) => (
            <g key={tick} class="chart__grid">
              <line x1={MARGIN.left} x2={width - MARGIN.right} y1={y(tick)} y2={y(tick)} />
              <text x={MARGIN.left - 8} y={y(tick)} dy="0.32em" text-anchor="end">
                {formatAxis(tick)}
              </text>
            </g>
          ))}
          {xTicks.map((i) => (
            <text
              key={i}
              class={
                i === 0 || i === points.length - 1
                  ? 'chart__axis'
                  : 'chart__axis chart__axis--inner'
              }
              x={x(i)}
              y={HEIGHT - 10}
              text-anchor={i === 0 ? 'start' : i === points.length - 1 ? 'end' : 'middle'}
            >
              {dayFormat.format(Date.parse(points[i]?.date ?? first))}
            </text>
          ))}
          <path class="chart__daily" d={traces.daily} />
          <path class="chart__average" d={traces.mean} />
          {lastAverage < 0 || cursor !== null ? null : (
            <g>
              <circle
                class="chart__end"
                cx={x(lastAverage)}
                cy={y(series.average[lastAverage] ?? 0)}
                r={4.5}
              />
            </g>
          )}
          {points.map((point, i) => {
            const value = series.daily[i] ?? null;
            return point.incomplete && value !== null ? (
              <circle key={point.date} class="chart__incomplete" cx={x(i)} cy={y(value)} r={4}>
                <title>{t.t('ui.chart.incomplete')}</title>
              </circle>
            ) : null;
          })}
          {cursor === null ? null : (
            <g aria-hidden="true">
              <line
                class="chart__cursor"
                x1={x(selected)}
                x2={x(selected)}
                y1={MARGIN.top}
                y2={HEIGHT - MARGIN.bottom}
              />
              {[daily, mean].map((v, i) =>
                v === null || v === undefined ? null : (
                  <circle
                    key={i}
                    class={i === 0 ? 'chart__point' : 'chart__end'}
                    cx={x(selected)}
                    cy={y(v)}
                    r="5"
                  />
                ),
              )}
            </g>
          )}
        </svg>
        <input
          type="range"
          min={0}
          max={lastIndex}
          value={selected}
          ref={input}
          aria-label={dailyLabel}
          aria-valuetext={readout}
          style={{ left: MARGIN.left, top: MARGIN.top, width: plotWidth, height: plotHeight }}
          onInput={(event) => {
            inspect(event.currentTarget.valueAsNumber);
          }}
          onMouseDown={(event) => {
            event.preventDefault();
          }}
          onPointerDown={(event) => {
            event.currentTarget.focus({ preventScroll: true });
            chooseDay(event.clientX);
          }}
          onPointerMove={(event) => {
            chooseDay(event.clientX);
          }}
          onPointerCancel={() => {
            inspect(null);
          }}
          onPointerLeave={(event) => {
            if (event.pointerType === 'mouse' && !event.currentTarget.matches(':focus-visible'))
              inspect(null);
          }}
          onFocus={() => {
            inspect(selected);
          }}
          onBlur={() => {
            inspect(null);
          }}
          onKeyDown={(event) => {
            if (event.key === 'Escape') inspect(null);
          }}
        />
      </div>
      <p class="chart__legend">
        {bands.map((band) => (
          <span key={band.key} class={`legend legend--${band.key}`}>
            {band.label}
          </span>
        ))}
        {points.some((p) => p.incomplete) && !points[selected]?.incomplete ? (
          <span class="legend legend--incomplete">{t.t('ui.chart.incomplete')}</span>
        ) : null}
      </p>
      <details class="chart__table">
        <summary>{t.t('ui.chart.table')}</summary>
        {table}
      </details>
    </figure>
  );
}

import type { SearchConsoleExport } from '@searchunveil/core';
import { useMemo } from 'preact/hooks';
import { useI18n } from '../lib/i18n.tsx';
import { impressionAxis, logScale, positionAxis, radiusScale } from '../searches/chart.ts';
import { readSearches } from '../searches/model.ts';
import { StandingMark } from '../searches/Standing.tsx';
import '../styles/searches-preview.css';

const WIDTH = 560;
const HEIGHT = 250;
const FOOT = HEIGHT - 30;

/** The sample's searches in the chart of the tool, without its controls. */
export function SearchesPreview({ data }: { readonly data: SearchConsoleExport }) {
  const { t } = useI18n();
  const searches = useMemo(() => readSearches(data), [data]);
  if (searches === null) return null;
  const { list } = searches;
  const x = positionAxis(list.map((search) => search.position));
  const y = impressionAxis(list.map((search) => search.impressions));
  const xAt = logScale([1, x.end], [22, WIDTH - 18]);
  const yAt = logScale(y.domain, [FOOT - 8, 8]);
  const radius = radiusScale(Math.max(...list.map((search) => search.clicks)), 20);
  return (
    <div class="tool-preview searches-preview">
      <p class="tool-preview__label">{t.t('ui.gsc.sample.badge')}</p>
      <div class="searches-preview__chart" dir="ltr">
        <p dir={t.dir}>{t.t('metric.impressions')}</p>
        <svg viewBox={`0 0 ${String(WIDTH)} ${String(HEIGHT)}`} aria-hidden="true">
          {y.ticks.map((tick) => (
            <line key={tick} x1="0" x2={WIDTH} y1={yAt(tick)} y2={yAt(tick)} />
          ))}
          {x.ticks.map((tick) => (
            <text key={tick} x={xAt(tick)} y={HEIGHT - 4} text-anchor="middle">
              {t.value(tick)}
            </text>
          ))}
          {[...list]
            .sort((a, b) => b.clicks - a.clicks)
            .map((search) => (
              <circle
                key={search.key}
                class="dot"
                data-standing={search.usual?.standing ?? 'usual'}
                cx={xAt(search.position).toFixed(1)}
                cy={yAt(search.impressions).toFixed(1)}
                r={radius(search.clicks).toFixed(1)}
              />
            ))}
        </svg>
        <p dir={t.dir}>{t.t('metric.position')}</p>
      </div>
      <p class="search-legend">
        <StandingMark standing="less" text="ui.searches.fewer" />
        <StandingMark standing="more" text="ui.searches.clicked-more" />
      </p>
    </div>
  );
}

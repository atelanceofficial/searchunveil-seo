import {
  countryOf,
  deviceOf,
  findTable,
  percent,
  type MetricRow,
  type SearchConsoleExport,
} from '@searchunveil/core';
import { useMemo } from 'preact/hooks';
import { DataTable } from '../components/DataTable.tsx';
import { useI18n } from '../lib/i18n.tsx';
import { positionText } from './words.ts';

/** Countries listed before the complete table. */
const FIRST = 8;

/** Where the clicks came from and on which devices, in the reader's own language. */
export function Places({ data }: { readonly data: SearchConsoleExport }) {
  const { t, locale } = useI18n();
  const countries = useMemo(() => byClicks(findTable(data, 'country')?.rows), [data]);
  const devices = useMemo(() => byClicks(findTable(data, 'device')?.rows), [data]);
  const names = useMemo(() => new Intl.DisplayNames([locale], { type: 'region' }), [locale]);
  // Search Console adds "unknown region" and the like: such names stay as they are written.
  const country = (row: MetricRow) => {
    const code = countryOf(row.key);
    return (code === null ? undefined : names.of(code)) ?? row.key;
  };
  const device = (row: MetricRow) => {
    const kind = deviceOf(row.key);
    return kind === null ? row.key : t.t(`ui.searches.${kind}`);
  };
  return (
    <div class="search-places">
      <section class="section" aria-labelledby="searches-countries">
        <h2 id="searches-countries">{t.t('ui.searches.countries')}</h2>
        <Shares rows={countries} limit={FIRST} nameOf={country} />
        {countries.length > FIRST ? (
          <details>
            <summary>{t.t('ui.searches.countries.all', { count: countries.length })}</summary>
            <DataTable
              caption={t.t('ui.searches.countries')}
              captionHidden
              columns={[
                { label: t.t('ui.searches.country') },
                { label: t.t('metric.clicks'), numeric: true },
                { label: t.t('metric.impressions'), numeric: true },
                { label: t.t('metric.ctr'), numeric: true },
                { label: t.t('metric.position'), numeric: true },
              ]}
              rows={countries.map((row) => {
                const { clicks, impressions, ctr, position } = row.primary;
                return [
                  <bdi key="name">{country(row)}</bdi>,
                  t.value(clicks),
                  t.value(impressions),
                  ctr === null ? '–' : t.value(percent(ctr)),
                  position === null ? '–' : t.value(positionText(position)),
                ];
              })}
            />
          </details>
        ) : null}
      </section>
      <section class="section" aria-labelledby="searches-devices">
        <h2 id="searches-devices">{t.t('ui.searches.devices')}</h2>
        <Shares rows={devices} nameOf={device} />
      </section>
    </div>
  );
}

function byClicks(rows: readonly MetricRow[] = []): readonly MetricRow[] {
  return [...rows].sort(
    (a, b) => b.primary.clicks - a.primary.clicks || b.primary.impressions - a.primary.impressions,
  );
}

/** Thin bars on one scale from nothing to all clicks, so both lists can be compared. */
function Shares(props: {
  readonly rows: readonly MetricRow[];
  readonly limit?: number;
  readonly nameOf: (row: MetricRow) => string;
}) {
  const { t } = useI18n();
  const { rows, limit = rows.length } = props;
  if (rows.length === 0) return <p class="muted">{t.t('ui.searches.no-table')}</p>;
  const all = rows.reduce((sum, row) => sum + row.primary.clicks, 0);
  return (
    <>
      <p class="hint">{t.t('ui.searches.share')}</p>
      <ul class="search-shares" role="list">
        {rows.slice(0, limit).map((row) => {
          const share = all === 0 ? 0 : row.primary.clicks / all;
          return (
            <li key={row.key}>
              <bdi>{props.nameOf(row)}</bdi>
              <span class="search-shares__value">{t.value(percent(share))}</span>
              <span class="search-shares__bar" aria-hidden="true">
                <span style={{ inlineSize: `${(share * 100).toFixed(1)}%` }} />
              </span>
            </li>
          );
        })}
      </ul>
    </>
  );
}

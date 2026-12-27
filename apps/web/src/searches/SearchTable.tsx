import { EXPORT_ROW_LIMIT, percent } from '@searchunveil/core';
import { Fragment } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { DataTable } from '../components/DataTable.tsx';
import { useI18n } from '../lib/i18n.tsx';
import type { Searches } from './model.ts';
import { StandingMark } from './Standing.tsx';
import { positionText } from './words.ts';

const FIRST = 20;
const MORE = 50;

/** Every search the filter keeps as a row: the same facts as in the chart, for exact reading. */
export function SearchTable(props: {
  readonly searches: Searches;
  readonly shown: readonly number[];
  readonly chosen: number | null;
  readonly onChoose: (index: number) => void;
}) {
  const { t } = useI18n();
  const [rows, setRows] = useState(FIRST);
  const { searches, shown, chosen } = props;
  const added = useRef<HTMLButtonElement>(null);
  const comparable = searches.gap === null;
  useEffect(() => {
    setRows(FIRST);
  }, [shown]);
  useEffect(() => {
    // Read on where the new rows start: the button has moved away, or is gone after the last ones.
    if (rows > FIRST) added.current?.focus();
  }, [rows]);
  // Nothing matches: the facts beside the chart say so.
  if (shown.length === 0) return null;
  const left = shown.length - rows;
  return (
    <section class="section search-list">
      <h2>{t.t('ui.searches.list')}</h2>
      <DataTable
        caption={t.t('ui.searches.list')}
        captionHidden
        columns={[
          { label: t.t('ui.searches.search') },
          { label: t.t('metric.clicks'), numeric: true },
          { label: t.t('metric.impressions'), numeric: true },
          { label: t.t('metric.ctr'), numeric: true },
          { label: t.t('metric.position'), numeric: true },
          ...(comparable ? [{ label: t.t('ui.searches.versus') }] : []),
        ]}
        rows={shown.slice(0, rows).flatMap((index, i) => {
          const search = searches.list[index];
          if (search === undefined) return [];
          return [
            [
              <Fragment key="name">
                <button
                  ref={i === rows - MORE ? added : null}
                  type="button"
                  class="search-name"
                  aria-current={index === chosen ? 'true' : undefined}
                  onClick={() => {
                    props.onChoose(index);
                  }}
                >
                  <bdi>{search.key}</bdi>
                </button>
                {/* On a phone, this line stands for the columns between the first and the last. */}
                <span class="search-list__facts">
                  {t.t('ui.searches.tip', {
                    impressions: search.impressions,
                    clicks: search.clicks,
                    position: positionText(search.position),
                  })}
                </span>
              </Fragment>,
              t.value(search.clicks),
              t.value(search.impressions),
              t.value(percent(search.rate)),
              t.value(positionText(search.position)),
              ...(comparable
                ? [
                    search.usual === null ? (
                      '–'
                    ) : (
                      <StandingMark key="standing" standing={search.usual.standing} />
                    ),
                  ]
                : []),
            ],
          ];
        })}
      />
      {left > 0 ? (
        <button
          type="button"
          class="button"
          onClick={() => {
            setRows(rows + MORE);
          }}
        >
          {t.t('ui.searches.show-more', { count: Math.min(MORE, left) })}
        </button>
      ) : null}
      <p class="hint">
        {t.t('ui.searches.limits', { limit: EXPORT_ROW_LIMIT })}
        {searches.unplaced === 0
          ? null
          : ` ${t.t('ui.searches.unplaced', { count: searches.unplaced })}`}
      </p>
    </section>
  );
}

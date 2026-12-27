import { percent, type MetricName, type Metrics } from '@searchunveil/core';
import { openQuestion } from '../lib/handoff.ts';
import { useI18n, type AppTranslator } from '../lib/i18n.tsx';
import type { Search, Searches } from './model.ts';
import { comparisonText, nextText, positionText } from './words.ts';

const METRICS: readonly MetricName[] = ['clicks', 'impressions', 'ctr', 'position'];

function valueText(metrics: Metrics, metric: MetricName, t: AppTranslator): string {
  const value = metrics[metric];
  if (value === null) return '–';
  if (metric === 'ctr') return t.value(percent(value));
  return t.value(metric === 'position' ? positionText(value) : value);
}

/** The chosen search: what was counted, how that compares, and what to look at. */
export function SearchFacts(props: {
  readonly searches: Searches;
  readonly search: Search;
  readonly headingRef: { current: HTMLHeadingElement | null };
}) {
  const { t } = useI18n();
  const { search } = props;
  const { clicks, impressions, rate, position, earlier, usual } = search;
  const compared = comparisonText(search, t);
  const next = nextText(search, props.searches, t);
  const now: Metrics = { clicks, impressions, ctr: rate, position };
  return (
    <section class="search-facts" aria-labelledby="search-facts-title">
      <h3 id="search-facts-title" ref={props.headingRef} tabIndex={-1}>
        <bdi>{search.key}</bdi>
      </h3>
      <dl>
        {METRICS.map((metric) => (
          <div key={metric}>
            <dt>{t.t(`metric.${metric}`)}</dt>
            <dd>
              {valueText(now, metric, t)}
              {earlier === null ? null : (
                <span class="search-facts__earlier">
                  {t.t('ui.gsc.previous-value', { value: valueText(earlier, metric, t) })}
                </span>
              )}
            </dd>
          </div>
        ))}
      </dl>
      {compared === null ? null : (
        <p
          class={usual === null ? undefined : 'standing standing--sentence'}
          data-standing={usual?.standing}
        >
          {compared}
        </p>
      )}
      <div class="search-facts__next">
        {next === null ? null : (
          <>
            <h4>{t.t('ui.searches.next')}</h4>
            <p>{next}</p>
          </>
        )}
        <button
          type="button"
          class="text-button"
          onClick={() => {
            openQuestion(search.key);
          }}
        >
          {t.t('ui.focus.check')}
        </button>
      </div>
    </section>
  );
}

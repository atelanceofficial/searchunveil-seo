import { percent } from '@searchunveil/core';
import { useMemo } from 'preact/hooks';
import { useI18n } from '../lib/i18n.tsx';
import { startWith, type Searches } from './model.ts';
import { GAPS } from './words.ts';

/** The few searches that got clearly fewer clicks than others at their position. */
export function StartList(props: {
  readonly searches: Searches;
  readonly chosen: number | null;
  readonly onChoose: (index: number) => void;
}) {
  const { t } = useI18n();
  const { searches } = props;
  const first = useMemo(() => startWith(searches), [searches]);
  return (
    <section class="section" aria-labelledby="searches-start">
      <h2 id="searches-start">{t.t('ui.focus.title')}</h2>
      {first.length === 0 ? (
        <p class="muted">
          {t.t(searches.gap === null ? 'ui.searches.start.none' : GAPS[searches.gap])}
        </p>
      ) : (
        <>
          <ol class="search-start" role="list">
            {first.map(({ index, missing }) => {
              const search = searches.list[index];
              if (search === undefined || search.usual === null) return null;
              return (
                <li key={index}>
                  <button
                    type="button"
                    class="search-name"
                    aria-current={index === props.chosen ? 'true' : undefined}
                    onClick={() => {
                      props.onChoose(index);
                    }}
                  >
                    <bdi>{search.key}</bdi>
                  </button>
                  <p>{t.t('ui.searches.missing', { count: missing })}</p>
                  <p class="search-start__rates">
                    {t.t('ui.searches.rates', {
                      rate: percent(search.rate),
                      usual: percent(search.usual.rate),
                    })}
                  </p>
                </li>
              );
            })}
          </ol>
          <p class="hint">
            {t.t('ui.searches.start.how')}
            {searches.list.some(({ gap }) => gap === 'own')
              ? ` ${t.t('ui.searches.start.own')}`
              : null}
          </p>
        </>
      )}
    </section>
  );
}

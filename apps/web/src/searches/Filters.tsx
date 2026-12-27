import { useId, useRef } from 'preact/hooks';
import { Icon } from '../components/Icon.tsx';
import { useI18n } from '../lib/i18n.tsx';
import type { UiMessageKey } from '../messages/en.ts';
import { CHOICES, NO_FILTER, type Choice, type Filter, type Searches } from './model.ts';
import { topicName } from './words.ts';

const NAMES: Readonly<Record<Choice, UiMessageKey>> = {
  all: 'ui.searches.all',
  'page-one': 'ui.searches.page-one',
  'page-two': 'ui.searches.page-two',
  less: 'ui.searches.fewer',
  questions: 'ui.searches.questions',
};

/** One row that decides which searches the chart and the list show. */
export function Filters(props: {
  readonly searches: Searches;
  readonly filter: Filter;
  readonly shown: number;
  readonly onFilter: (filter: Filter) => void;
}) {
  const { t } = useI18n();
  const id = useId();
  const result = useRef<HTMLParagraphElement>(null);
  const { searches, filter, shown, onFilter } = props;
  const count = searches.list.length;
  const filtered = filter.text !== '' || filter.topic !== null || filter.choice !== 'all';
  return (
    <div class="search-filters" role="search">
      <div class="search-filters__row">
        <label class="search-filters__field">
          <span class="visually-hidden">{t.t('ui.searches.find')}</span>
          <Icon name="review" />
          <input
            type="search"
            placeholder={t.t('ui.searches.find')}
            value={filter.text}
            autocomplete="off"
            spellcheck={false}
            onInput={(event) => {
              onFilter({ ...filter, text: event.currentTarget.value });
            }}
          />
        </label>
        <label class="search-filters__field">
          <span class="visually-hidden">{t.t('ui.searches.topic')}</span>
          <select
            value={filter.topic === null ? '' : String(filter.topic)}
            onChange={(event) => {
              const { value } = event.currentTarget;
              onFilter({ ...filter, topic: value === '' ? null : Number(value) });
            }}
          >
            <option value="">{t.t('ui.searches.topic.all')}</option>
            {searches.topics.map((topic, i) => (
              <option key={i} value={String(i)}>
                {`${topicName(topic, t)} (${t.value(topic.members.length)})`}
              </option>
            ))}
          </select>
        </label>
        <fieldset class="search-filters__choices">
          <legend class="visually-hidden">{t.t('ui.searches.choice')}</legend>
          {CHOICES.filter((choice) => choice !== 'less' || searches.gap === null).map((choice) => (
            <label key={choice}>
              <input
                type="radio"
                name={`${id}-choice`}
                value={choice}
                checked={filter.choice === choice}
                onChange={() => {
                  onFilter({ ...filter, choice });
                }}
              />
              <span>{t.t(NAMES[choice])}</span>
            </label>
          ))}
        </fieldset>
      </div>
      <div class="search-filters__result">
        <p aria-live="polite" ref={result} tabIndex={-1}>
          {t.t('ui.searches.shown', { count, shown })}
        </p>
        {filtered ? (
          <button
            type="button"
            class="text-button"
            onClick={() => {
              onFilter(NO_FILTER);
              // This button goes away; what it changed is where the reader goes on.
              result.current?.focus();
            }}
          >
            {t.t('ui.searches.clear')}
          </button>
        ) : null}
      </div>
    </div>
  );
}

import { HAS_LIVE_SEARCH, LiveSearchLink } from './LiveSearchLink.tsx';
import { useId, useState } from 'preact/hooks';
import { href } from '../lib/router.ts';
import { useI18n } from '../lib/i18n.tsx';
import { sources, type SourceKey } from './AssistantThought.tsx';
import { Icon } from './Icon.tsx';
import { VisibilityMeasures } from './VisibilityMeasures.tsx';
import { ToolGraphic } from './ToolGraphic.tsx';
import '../styles/visibility-example.css';

// Fixed, fictional counts. Visibility includes both links and unlinked mentions.
// This illustration never enters the account, quota or recorded answers.
const answerCount = 10;
const examples = {
  openai: { visible: 8, citations: 5, page: 'guide' },
  claude: { visible: 7, citations: 4, page: 'about' },
  gemini: { visible: 9, citations: 6, page: 'blog' },
  perplexity: { visible: 8, citations: 7, page: 'faq' },
} as const satisfies Record<SourceKey, { visible: number; citations: number; page: string }>;
const series = ['visible', 'citations'] as const;

function ExampleMetrics({ source }: { readonly source: (typeof sources)[number] }) {
  const example = examples[source.key];
  const { t } = useI18n();
  return (
    <>
      <div class="citation-result__title">
        <h2 dir="ltr">{source.name}</h2>
        <span>{t.t('ui.visibility.example.answers', { count: answerCount })}</span>
      </div>
      <VisibilityMeasures
        answers={answerCount}
        visible={example.visible}
        citations={example.citations}
        page={'example.com/' + example.page}
      />
    </>
  );
}

function ExampleComparison() {
  const { t } = useI18n();
  return (
    <details class="citation-compare">
      <summary>
        <Icon name="chart" />
        {t.t('ui.visibility.example.compare')}
        <svg
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="m4 7 6 6 6-6" />
        </svg>
      </summary>
      <table>
        <caption class="visually-hidden">{t.t('ui.visibility.example.compare')}</caption>
        <thead>
          <tr>
            <th scope="col">{t.t('ui.visibility.col.ai')}</th>
            <th scope="col">{t.t('ui.visibility.example.brand')}</th>
            <th scope="col">{t.t('ui.visibility.example.links')}</th>
          </tr>
        </thead>
        <tbody>
          {sources.map(({ key, name }) => (
            <tr key={key}>
              <th scope="row">
                <bdi>{name}</bdi>
              </th>
              {series.map((field) => (
                <td key={field}>
                  <bdi dir="ltr">
                    {t.value(examples[key][field])} / {t.value(answerCount)}
                  </bdi>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}

/** Offline example. The four controls sit directly over their glass mounts.
 * Follow their physical order with the arrow keys, even in RTL interfaces. */
export function VisibilityExample({ plansId }: { readonly plansId: string }) {
  const { t } = useI18n();
  const id = useId();
  const [active, setActive] = useState<SourceKey>(sources[0].key);
  const [intro, accent, tail] = t.t('ui.visibility.example.title').split('*');
  const title = id + '-report';
  const tab = (key: SourceKey) => id + '-select-' + key;
  const panel = (key: SourceKey) => id + '-report-' + key;
  const choose = (index: number) => {
    const source = sources[(index + sources.length) % sources.length];
    if (!source) return;
    setActive(source.key);
    document.getElementById(tab(source.key))?.focus();
  };

  return (
    <>
      <div class="page-heading visibility-intro">
        <h1 tabIndex={-1} data-page-heading>
          {intro}
          <em>{accent}</em>
          {tail}
        </h1>
        <p class="lead">{t.t('ui.visibility.lead')}</p>
        <p class="hint ai-status">
          {t.t(HAS_LIVE_SEARCH ? 'ui.live.intro' : 'ui.visibility.no-server')}
        </p>
        <div class="actions local-choices">
          <LiveSearchLink />
          <a
            class={HAS_LIVE_SEARCH ? 'button trial-start' : 'button button--primary trial-start'}
            href={href('ai-check')}
          >
            <Icon name="demo" />
            {t.t('ui.trial.open')}
          </a>
          <button
            type="button"
            class="button inspect-start"
            onClick={() => {
              const heading = document.getElementById('inspect-replies');
              heading?.focus({ preventScroll: true });
              heading?.scrollIntoView({ block: 'start' });
            }}
          >
            <Icon name="review" />
            {t.t('ui.inspect.start')}
          </button>
          <a class="button" href={href('compare')}>
            <Icon name="routes" />
            {t.t('ui.pair.try')}
          </a>
        </div>
      </div>
      <section class="citation-demo tone-dark" aria-labelledby={title}>
        <div class="citation-demo__stage">
          <div class="citation-demo__top">
            <h2 id={title}>
              <Icon name="assistant" />
              {t.t('ui.visibility.example.demo')}
            </h2>
            <span>{t.t('ui.visibility.example.select')}</span>
          </div>
          <div class="citation-scene">
            <div class="citation-art" aria-hidden="true">
              <ToolGraphic kind="visibility" selected={active} poster />
            </div>
            <div
              class="citation-tabs"
              dir="ltr"
              role="tablist"
              aria-label={t.t('ui.visibility.example.select')}
            >
              {sources.map(({ key, name }, i) => (
                <button
                  key={key}
                  type="button"
                  id={tab(key)}
                  role="tab"
                  aria-controls={panel(key)}
                  aria-selected={key === active}
                  tabIndex={key === active ? 0 : -1}
                  onClick={() => {
                    setActive(key);
                  }}
                  onKeyDown={(event) => {
                    const target = {
                      ArrowRight: i + 1,
                      ArrowLeft: i - 1,
                      Home: 0,
                      End: sources.length - 1,
                    }[event.key];
                    if (target === undefined) return;
                    event.preventDefault();
                    choose(target);
                  }}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
        </div>
        {sources.map((source) => (
          <div
            key={source.key}
            class="citation-result"
            hidden={active !== source.key}
            id={panel(source.key)}
            role="tabpanel"
            tabIndex={0}
            aria-labelledby={tab(source.key)}
          >
            {active === source.key && <ExampleMetrics source={source} />}
          </div>
        ))}
        <ExampleComparison />
        <div class="citation-demo__foot">
          <p>{t.t('ui.visibility.example.simulated')}</p>
          <button
            type="button"
            onClick={() => {
              const plans = document.getElementById(plansId);
              plans?.focus({ preventScroll: true });
              plans?.scrollIntoView({ block: 'start' });
            }}
          >
            {t.t('ui.home.plans')}
            <Icon name="arrow" />
          </button>
        </div>
      </section>
    </>
  );
}

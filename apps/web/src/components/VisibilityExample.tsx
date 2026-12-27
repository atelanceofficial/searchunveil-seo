import { useId } from 'preact/hooks';
import { useI18n } from '../lib/i18n.tsx';
import { href } from '../lib/router.ts';
import { AssistantsExample } from './AssistantsExample.tsx';
import { Icon } from './Icon.tsx';
import { HAS_LIVE_SEARCH, LiveSearchLink } from './LiveSearchLink.tsx';
import '../styles/visibility-example.css';

/** What a check looks like before one is run: made-up answers, and it says so. */
export function VisibilityExample({ plansId }: { readonly plansId: string }) {
  const { t } = useI18n();
  const id = useId();
  const [intro, accent, tail] = t.t('ui.visibility.example.title').split('*');
  const title = id + '-report';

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
            <Icon name="compare" />
            {t.t('ui.pair.try')}
          </a>
        </div>
      </div>
      <section class="citation-demo tone-dark" aria-labelledby={title}>
        <div class="citation-demo__top">
          <h2 id={title}>{t.t('ui.visibility.example.demo')}</h2>
          <p>{t.t('ui.visibility.example.simulated')}</p>
        </div>
        <AssistantsExample pages />
        <button
          type="button"
          class="citation-demo__plans"
          onClick={() => {
            const plans = document.getElementById(plansId);
            plans?.focus({ preventScroll: true });
            plans?.scrollIntoView({ block: 'start' });
          }}
        >
          {t.t('ui.home.plans')}
          <Icon name="arrow" />
        </button>
      </section>
    </>
  );
}

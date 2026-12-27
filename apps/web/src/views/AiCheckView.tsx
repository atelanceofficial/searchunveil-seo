import { HAS_LIVE_SEARCH, LiveSearchLink } from '../components/LiveSearchLink.tsx';
import { inspectAnswer } from '@searchunveil/core';
import { useRef, useState } from 'preact/hooks';
import { AnswerInspector } from '../components/AnswerInspector.tsx';
import { AssistantMark } from '../components/AssistantMark.tsx';
import { ASSISTANTS, type AssistantKey } from '../components/assistants.ts';
import { Icon } from '../components/Icon.tsx';
import { useI18n } from '../lib/i18n.tsx';
import { href } from '../lib/router.ts';
import '../styles/ai-check.css';

const brand = { name: 'Atlas Outdoor', site: 'example.com' };
const links = {
  openai: 'https://example.com/guide',
  claude: '',
  gemini: '',
  perplexity: 'https://shop.example.com/tents',
};

/** The same analyzer as the personal form. Example data never enters a
 * mention draft, a paid request or the saved history. */
export function AiCheckView() {
  const { t } = useI18n();
  const [selected, select] = useState<AssistantKey>('openai');
  const [removed, setRemoved] = useState<Partial<Record<AssistantKey, boolean>>>({});
  const [own, setOwn] = useState(false);
  const intro = useRef<HTMLHeadingElement>(null);
  const results = ASSISTANTS.map((source) => {
    const key = source.key;
    const link = removed[key] ? '' : links[key];
    const text = t.t(`ui.trial.${key}`);
    return { ...source, text, link, ...inspectAnswer(brand, text + ' ' + link) };
  });
  const active = results.find((row) => row.key === selected) ?? results[0];
  const cited = results.filter((row) => row.presence === 'cited').length;
  const named = results.filter((row) => row.presence === 'named').length;
  const change = (show: boolean) => {
    setOwn(show);
    requestAnimationFrame(() => {
      const target = show ? document.getElementById('inspect-replies') : intro.current;
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: 'start' });
    });
  };
  return (
    <section class="ai-check">
      <header class="ai-check__head">
        <span class="local-note">
          <Icon name={own ? 'shield' : 'assistant'} />
          {own ? t.t('ui.app.local') : t.t('ui.visibility.example.simulated')}
        </span>
        <h1 data-page-heading tabIndex={-1} ref={intro}>
          {t.t('ui.trial.title')}
        </h1>
        {!own && <LiveSearchLink from="ai-check" />}
        {own ? (
          <button
            type="button"
            class="button"
            onClick={() => {
              change(false);
            }}
          >
            <Icon name="demo" />
            {t.t('ui.trial.back')}
          </button>
        ) : (
          <button
            type="button"
            class={HAS_LIVE_SEARCH ? 'button' : 'button button--primary'}
            onClick={() => {
              change(true);
            }}
          >
            <Icon name="review" />
            {t.t('ui.inspect.start')}
          </button>
        )}
      </header>
      <div hidden={own}>
        <div class="panel ai-check__demo">
          <div class="ai-check__identity">
            <span>
              <Icon name="compass" />
              <strong dir="ltr">{brand.name}</strong>
            </span>
            <bdi dir="ltr">{brand.site}</bdi>
          </div>
          <h2>{t.t('ui.trial.question')}</h2>
          <div class="ai-check__measures" aria-live="polite" aria-atomic="true">
            <span>
              <strong>
                {t.value(named + cited)} / {t.value(results.length)}
              </strong>
              {t.t('ui.trial.mentioned')}
            </span>
            <span>
              <strong>
                {t.value(cited)} / {t.value(results.length)}
              </strong>
              {t.t('ui.trial.links')}
            </span>
          </div>
          <span class="muted">{t.t('ui.trial.select')}</span>
          <div class="ai-check__rows" role="group" aria-label={t.t('ui.visibility.example.select')}>
            {results.map((row) => (
              <button
                key={row.key}
                type="button"
                aria-pressed={row.key === selected}
                aria-controls="sample-proof"
                onClick={() => {
                  select(row.key);
                }}
              >
                <span>
                  <AssistantMark name={row.name} />
                  <bdi>{row.name}</bdi>
                </span>
                <span class="ai-check__answer" data-state={row.presence}>
                  {t.t(`ui.inspect.${row.presence}`)}
                </span>
              </button>
            ))}
          </div>
          {active && (
            <div class="ai-check__proof" id="sample-proof" aria-live="polite">
              <h3>{t.t('ui.inspect.answer', { name: active.name })}</h3>
              <p>
                {active.text} {active.link && <bdi dir="ltr">{active.link}</bdi>}
              </p>
              {removed[selected] && (
                <span class="ai-check__feedback">
                  <Icon name="chart" />
                  {t.t('ui.trial.links')} ·{' '}
                  <bdi>
                    {t.value(cited)} / {t.value(results.length)}
                  </bdi>
                </span>
              )}
              {links[selected] && (
                <button
                  class="button"
                  type="button"
                  onClick={() => {
                    setRemoved((old) => ({ ...old, [selected]: !old[selected] }));
                  }}
                >
                  <Icon name="link" />
                  {removed[selected] ? t.t('ui.trial.restore') : t.t('ui.trial.remove')}
                </button>
              )}
            </div>
          )}
          <p class="hint">{t.t('ui.trial.note')}</p>
        </div>
      </div>
      <div hidden={!own}>
        <AnswerInspector />
      </div>
      <a class="ai-check__more" href={href('visibility')}>
        {t.t('ui.nav.visibility')}
      </a>
    </section>
  );
}

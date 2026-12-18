import {
  answerPage,
  list,
  QUESTION_LENGTH,
  type PageAnswer,
  type PageReport,
  type Passage,
} from '@searchunveil/core';
import { useEffect, useId, useRef, useState } from 'preact/hooks';
import { canReadOnDevice, checkPassages } from '../lib/device-reader.ts';
import { useI18n } from '../lib/i18n.tsx';
import { Icon } from './Icon.tsx';
import '../styles/insights.css';

type Verification = 'idle' | 'checking' | 'unavailable' | number;

function Quotation({
  passage,
  lang,
  chosen,
}: {
  readonly passage: Passage;
  readonly lang: string | undefined;
  readonly chosen: boolean;
}) {
  const { t } = useI18n();
  return (
    <div class="evidence-quote">
      <div>
        <span>{t.t('ui.ask.block', { number: passage.block })}</span>
        {passage.heading && <bdi lang={lang}>{passage.heading}</bdi>}
      </div>
      <blockquote lang={lang} dir="auto">
        {passage.text}
      </blockquote>
      <p class="hint">
        {t.t('ui.ask.match')} · <bdi lang={lang}>{t.value(list(passage.matches))}</bdi>
      </p>
      {chosen && (
        <p class="device-choice">
          <Icon name="assistant" />
          {t.t('ui.ask.chosen')}
        </p>
      )}
    </div>
  );
}

function EvidenceResult({
  answer,
  lang,
  question,
}: {
  readonly answer: PageAnswer;
  readonly lang: string | undefined;
  readonly question: string;
}) {
  const { t } = useI18n();
  const [available, setAvailable] = useState(false);
  const [vote, setVote] = useState<Verification>('idle');
  const task = useRef<AbortController | null>(null);
  const passages = answer.passages;

  useEffect(() => {
    if (!passages.length) return;
    let gone = false;
    void canReadOnDevice().then((ready) => {
      if (!gone) setAvailable(ready);
    });
    return () => {
      gone = true;
      task.current?.abort();
      task.current = null;
    };
  }, [passages]);

  const verify = async () => {
    const controller = new AbortController();
    task.current = controller;
    setVote('checking');
    const timeout = window.setTimeout(() => {
      controller.abort();
      if (task.current === controller) {
        task.current = null;
        setVote('unavailable');
      }
    }, 15000);
    try {
      const result = await checkPassages(question, passages, controller.signal);
      if (task.current === controller) setVote(result ?? 'unavailable');
    } finally {
      window.clearTimeout(timeout);
      if (task.current === controller) task.current = null;
    }
  };
  const chosen = typeof vote === 'number' && vote > 0;
  const index = chosen ? vote - 1 : 0;
  const first = passages[index];
  return (
    <div class="evidence-result">
      <p role="status" class="evidence-status">
        {!answer.terms.length
          ? t.t('ui.ask.empty')
          : !first
            ? t.t('ui.ask.none')
            : t.t('ui.ask.found')}
      </p>
      {first && <Quotation lang={lang} passage={first} chosen={chosen} />}
      {passages.length > 1 && (
        <details>
          <summary>
            {t.t('ui.ask.more')} ({t.value(passages.length - 1)})
          </summary>
          {passages.map((p, i) =>
            i === index ? null : <Quotation key={i} passage={p} lang={lang} chosen={false} />,
          )}
        </details>
      )}
      {answer.missing.length > 0 && (
        <p class="hint">
          {t.t('ui.ask.missing')} · <bdi lang={lang}>{t.value(list(answer.missing))}</bdi>
        </p>
      )}
      {answer.truncated && <p class="callout">{t.t('ui.ask.cut')}</p>}
      {available && first && (
        <div class="device-verifier">
          {(vote === 'idle' || vote === 'checking') && (
            <button
              type="button"
              class="button button--small"
              disabled={vote === 'checking'}
              onClick={() => {
                void verify();
              }}
            >
              <Icon name="assistant" />
              {t.t('ui.ask.verify')}
            </button>
          )}
          <span role="status" class={chosen ? 'visually-hidden' : undefined}>
            {vote === 'unavailable'
              ? t.t('ui.ask.offline')
              : vote === 'checking'
                ? t.t('ui.ask.verifying')
                : vote === 0
                  ? t.t('ui.ask.declined')
                  : chosen
                    ? t.t('ui.ask.chosen')
                    : ''}
          </span>
        </div>
      )}
    </div>
  );
}

export function PageEvidence({
  report,
  initial,
  lang,
}: {
  readonly report: PageReport;
  readonly initial: string;
  readonly lang: string | undefined;
}) {
  const { t } = useI18n();
  const id = useId();
  const [question, setQuestion] = useState(initial.slice(0, QUESTION_LENGTH));
  const [result, setResult] = useState<PageAnswer | null>(() =>
    question ? answerPage(report, question) : null,
  );
  return (
    <section aria-labelledby={id + '-heading'} class="page-evidence">
      <h4 id={id + '-heading'}>{t.t('ui.ask.title')}</h4>
      <p id={id + '-hint'} class="hint">
        {t.t('ui.ask.hint')}
      </p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!result) setResult(answerPage(report, question));
        }}
      >
        <div class="field">
          <label for={id}>{t.t('ui.ask.label')}</label>
          <input
            id={id}
            type="text"
            dir="auto"
            spellcheck={false}
            autoComplete="off"
            aria-describedby={id + '-hint'}
            maxLength={QUESTION_LENGTH}
            value={question}
            required
            onInput={(event) => {
              setQuestion(event.currentTarget.value);
              setResult(null);
            }}
          />
        </div>
        <button type="submit" class="button">
          <Icon name="review" />
          {t.t('ui.ask.submit')}
        </button>
      </form>
      {result && <EvidenceResult answer={result} lang={lang} question={question} />}
    </section>
  );
}

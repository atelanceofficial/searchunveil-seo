import {
  ANSWER_LIMITS,
  inspectAnswer,
  siteKey,
  VISIBILITY_LIMITS,
  type AnswerInspection,
} from '@searchunveil/core';
import { useId, useRef, useState } from 'preact/hooks';
import { downloadText } from '../lib/download.ts';
import { useI18n } from '../lib/i18n.tsx';
import { openDraft } from '../lib/mention-draft.ts';
import { href } from '../lib/router.ts';
import { suggestedLinks } from '../lib/reply-paste.ts';
import { sources, type SourceKey } from './AssistantThought.tsx';
import { AssistantMark } from './AssistantMark.tsx';
import { AskAssistant } from './AskAssistant.tsx';
import { Icon } from './Icon.tsx';
import '../styles/insights.css';

type Reply = AnswerInspection & { name: string };
type Assistant = (typeof sources)[number];

export function AnswerInspector() {
  const { t } = useI18n();
  const id = useId();
  const [site, setSite] = useState('');
  const [name, setName] = useState('');
  const [selected, select] = useState<Assistant>(sources[0]);
  const [replies, setReplies] = useState<Partial<Record<SourceKey, string>>>({});
  const [suggested, setSuggested] = useState<Partial<Record<SourceKey, string[]>>>({});
  const pasted = useRef<string[]>([]);
  const possible = suggested[selected.key] ?? [];
  const [results, setResults] = useState<Reply[]>([]);
  const [error, setError] = useState<'invalid' | 'empty' | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const textarea = useRef<HTMLTextAreaElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const clearResults = () => {
    setResults([]);
    setError(null);
  };
  const analyze = () => {
    if (!siteKey(site)) {
      setError('invalid');
      input.current?.focus();
      return;
    }
    const entries = sources.flatMap((assistant) => {
      const reply = replies[assistant.key]?.trim();
      return reply
        ? [
            {
              name: assistant.name,
              ...inspectAnswer({ site: site.trim(), name: name.trim() }, reply),
            },
          ]
        : [];
    });
    if (!entries.length) {
      setError('empty');
      textarea.current?.focus();
      return;
    }
    setError(null);
    setResults(entries);
    requestAnimationFrame(() => heading.current?.focus());
  };
  return (
    <section class="panel answer-inspector insight" aria-labelledby="inspect-replies">
      <h2 id="inspect-replies" tabIndex={-1}>
        <Icon name="assistant" />
        {t.t('ui.inspect.title')}
      </h2>
      <p class="muted">{t.t('ui.inspect.intro')}</p>
      <form
        class="form-grid"
        onSubmit={(event) => {
          event.preventDefault();
          analyze();
        }}
        autoComplete="off"
        noValidate
      >
        <div class="field">
          <label for={id + '-site'}>{t.t('ui.visibility.site')}</label>
          <input
            ref={input}
            id={id + '-site'}
            placeholder="example.com"
            type="text"
            inputMode="url"
            autoCapitalize="off"
            spellcheck={false}
            dir="ltr"
            required
            maxLength={ANSWER_LIMITS.sourceLength}
            aria-invalid={error === 'invalid'}
            aria-describedby={error === 'invalid' ? id + '-error' : undefined}
            value={site}
            onInput={(event) => {
              setSite(event.currentTarget.value);
              clearResults();
            }}
          />
        </div>
        <div class="field">
          <label for={id + '-name'}>
            <span>{t.t('ui.visibility.brand')}</span>
            <span class="optional">({t.t('ui.mentions.optional')})</span>
          </label>
          <input
            id={id + '-name'}
            type="text"
            spellcheck={false}
            dir="auto"
            maxLength={VISIBILITY_LIMITS.nameLength}
            value={name}
            onInput={(event) => {
              setName(event.currentTarget.value);
              clearResults();
            }}
          />
        </div>
        <div class="field field--wide">
          <div class="mention-choices" role="group" aria-label={t.t('ui.mentions.assistant')}>
            {sources.map((assistant) => (
              <button
                type="button"
                key={assistant.key}
                aria-pressed={assistant === selected}
                aria-controls={id + '-answer'}
                onClick={() => {
                  select(assistant);
                }}
              >
                <AssistantMark name={assistant.name} />
                <bdi>{assistant.name}</bdi>
                {replies[assistant.key]?.trim() && (
                  <span class="reply-ready" title={t.t('ui.inspect.ready')}>
                    <span class="visually-hidden">{t.t('ui.inspect.ready')}</span>
                  </span>
                )}
              </button>
            ))}
          </div>
          <AskAssistant selected={selected} />
          <label for={id + '-answer'}>{t.t('ui.inspect.answer', { name: selected.name })}</label>
          <textarea
            id={id + '-answer'}
            ref={textarea}
            key={selected.key}
            rows={5}
            spellcheck={false}
            maxLength={ANSWER_LIMITS.textLength + 1}
            aria-invalid={error === 'empty'}
            aria-describedby={error === 'empty' ? id + '-error' : undefined}
            dir="auto"
            value={replies[selected.key] ?? ''}
            onPaste={(event) => {
              const input = event.currentTarget;
              // Offer hidden destinations only for a whole reply. A partial
              // edit should never attach a link to different text.
              pasted.current =
                input.selectionStart === 0 && input.selectionEnd === input.value.length
                  ? suggestedLinks(event.clipboardData)
                  : [];
            }}
            onInput={(event) => {
              setReplies({ ...replies, [selected.key]: event.currentTarget.value });
              setSuggested({ ...suggested, [selected.key]: pasted.current });
              pasted.current = [];
              clearResults();
            }}
          />
          {possible.length > 0 && (
            <div class="source-suggestions">
              <details>
                <summary>
                  {t.t('ui.inspect.linked')} ({t.value(possible.length)})
                </summary>
                <ul class="reply-links">
                  {possible.map((link) => (
                    <li key={link}>
                      <bdi dir="ltr">{link}</bdi>
                    </li>
                  ))}
                </ul>
              </details>
              <button
                type="button"
                class="button button--small"
                onClick={() => {
                  setReplies({
                    ...replies,
                    [selected.key]: [replies[selected.key], ...possible].join('\n'),
                  });
                  setSuggested({ ...suggested, [selected.key]: [] });
                  clearResults();
                  textarea.current?.focus();
                }}
              >
                <Icon name="routes" />
                {t.t('ui.inspect.add-links')}
              </button>
            </div>
          )}
        </div>
        {error && (
          <p role="alert" id={id + '-error'} class="field-error field--wide">
            {t.t(`ui.inspect.${error}`)}
          </p>
        )}
        <div class="actions field--wide">
          <button type="submit" class="button button--primary">
            <Icon name="review" />
            {t.t('ui.inspect.run')}
          </button>
          {Object.values(replies).some(Boolean) && (
            <button
              type="button"
              class="button"
              onClick={() => {
                setReplies({});
                setSuggested({});
                pasted.current = [];
                clearResults();
                textarea.current?.focus();
              }}
            >
              {t.t('ui.inspect.clear')}
            </button>
          )}
        </div>
      </form>
      {results.length > 0 && (
        <div class="reply-results">
          <h3 tabIndex={-1} ref={heading}>
            {t.t('ui.inspect.results')}
          </h3>
          <div class="insight-grid">
            {results.map((result) => (
              <div class="reply-card" key={result.name}>
                <strong dir="ltr">
                  <AssistantMark name={result.name} />
                  {result.name}
                </strong>
                <span
                  class={
                    'badge badge--' +
                    ({ cited: 'good', named: 'review', absent: 'muted' } as const)[result.presence]
                  }
                >
                  {t.t(`ui.inspect.${result.presence}`)}
                </span>
                {result.ownLinks.length > 0 && (
                  <ul class="reply-links" role="list">
                    {result.ownLinks.map((link) => (
                      <li key={link}>
                        <bdi dir="ltr">{link}</bdi>
                      </li>
                    ))}
                  </ul>
                )}
                {result.otherSites.length > 0 && (
                  <details>
                    <summary>
                      <span>
                        {t.t('ui.inspect.others')} ({t.value(result.otherSites.length)})
                      </span>
                    </summary>
                    <ul class="reply-links" role="list">
                      {result.otherSites.map((host) => (
                        <li key={host}>
                          <bdi dir="ltr">{host}</bdi>
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
                {result.truncated && <p class="hint">{t.t('ui.inspect.limit')}</p>}
                {result.presence !== 'absent' && (
                  <button
                    type="button"
                    class="button button--small"
                    onClick={() => {
                      openDraft(result.name, result.ownLinks[0]);
                    }}
                  >
                    {t.t('ui.inspect.draft')}
                    <Icon name="arrow" />
                  </button>
                )}
              </div>
            ))}
          </div>
          <p class="hint">{t.t('ui.inspect.note')}</p>
          <div class="actions">
            <button
              type="button"
              class="button"
              onClick={() => {
                const lines = [t.t('ui.inspect.results'), siteKey(site) ?? '', name.trim()];
                for (const result of results) {
                  lines.push(
                    '',
                    result.name,
                    t.t(`ui.inspect.${result.presence}`),
                    ...result.ownLinks,
                  );
                  if (result.otherSites.length)
                    lines.push(t.t('ui.inspect.others'), ...result.otherSites);
                  if (result.truncated) lines.push(t.t('ui.inspect.limit'));
                }
                lines.push('', t.t('ui.inspect.note'), '');
                downloadText('SearchUnveil-AI.txt', lines.join('\n'), 'text/plain;charset=utf-8');
              }}
            >
              <Icon name="download" />
              {t.t('ui.inspect.export')}
            </button>
          </div>
          {results.some((result) => result.presence !== 'cited') && (
            <p>
              {t.t('ui.inspect.next')} <a href={href('page-review')}>{t.t('ui.nav.page-review')}</a>
            </p>
          )}
        </div>
      )}
    </section>
  );
}

import { siteKey, type Locale } from '@searchunveil/core';
import { useEffect, useRef, useState } from 'preact/hooks';
import { Wordmark } from '../components/BrandMark.tsx';
import { Icon } from '../components/Icon.tsx';
import { readTheme, saveTheme } from '../lib/theme.ts';
import { languageFolder } from '../seo/site.ts';
import { makeReport } from './answer.ts';
import { QUESTION_LIMIT, searchWeb, SearchFailure, type FailureReason } from './search.ts';
import { Results, type SearchResult } from './Results.tsx';
import { SearchLens } from './SearchLens.tsx';
import type { LiveText } from './text.ts';

interface Props {
  readonly locale: Locale;
  readonly copy: LiveText;
}

export function LiveSearch({ locale, copy }: Props) {
  const [theme, setTheme] = useState(readTheme);
  const [question, setQuestion] = useState('');
  const [website, setWebsite] = useState('');
  const [brand, setBrand] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<FailureReason | null>(null);
  const [result, setResult] = useState<SearchResult | null>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const active = useRef<AbortController | null>(null);
  const output = useRef<HTMLElement>(null);
  const home =
    import.meta.env.DEV || locale === 'en' ? `../?lang=${locale}` : `../${languageFolder(locale)}`;
  // Keep a fixed list of internal return routes. No external redirect parameters.
  const origin = window.location.hash;
  const back = ['#home', '#ai-check', '#setup', '#tools/visibility'].includes(origin)
    ? origin
    : '#visibility';
  const invalid = website.trim() !== '' && siteKey(website) === null;
  const themeAction = theme === 'dark' ? copy.day : copy.night;
  const cancel = () => {
    active.current?.abort();
    active.current = null;
    setBusy(false);
  };
  useEffect(() => {
    window.addEventListener('pagehide', cancel);
    return () => {
      window.removeEventListener('pagehide', cancel);
      active.current?.abort();
      active.current = null;
    };
  }, []);
  useEffect(() => {
    if (result) output.current?.focus();
  }, [result]);

  const edit = (value: string) => {
    setQuestion(value);
    setProblem(null);
    setResult(null);
  };

  const search = async (value: string) => {
    if (active.current) return;
    const query = value.trim();
    edit(value);
    if (!query) {
      setProblem('input');
      input.current?.focus();
      return;
    }
    const request = new AbortController();
    active.current = request;
    setBusy(true);
    try {
      const sources = await searchWeb(query, locale, request.signal);
      if (active.current === request)
        setResult({
          question: query,
          report: makeReport(query, sources, locale),
          time: new Date(),
        });
    } catch (error) {
      if (!request.signal.aborted)
        setProblem(error instanceof SearchFailure ? error.reason : 'service');
    } finally {
      if (active.current === request) {
        active.current = null;
        setBusy(false);
      }
    }
  };
  return (
    <div class="live-shell" data-busy={busy}>
      <header class="live-top tone-dark">
        <div class="live-bar">
          <a href={home} class="brand" dir="ltr" title={copy.home}>
            <span class="brand__lockup">
              <Wordmark />
              <span class="brand__byline" lang="en">
                Built by Atelance
              </span>
            </span>
          </a>
          <div class="live-actions">
            <button
              class="live-theme"
              type="button"
              title={themeAction}
              aria-label={themeAction}
              onClick={() => {
                const next = theme === 'dark' ? 'light' : 'dark';
                saveTheme(next);
                setTheme(next);
              }}
            >
              <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
            </button>
            <a href={home + back} class="live-back">
              <Icon name="arrow" />
              {copy.back}
            </a>
          </div>
        </div>
      </header>
      <main class="live-main">
        <div class="live-heading">
          <SearchLens theme={theme} />
          <h1>
            {copy.title}
            {locale === 'zh-CN' ? '' : ' '}
            <em>{copy.accent}</em>
          </h1>
          <p>{copy.lead}</p>
        </div>
        <div class="live-form">
          <form
            class="live-query"
            autoComplete="off"
            role="search"
            aria-label={copy.question}
            onSubmit={(event) => {
              event.preventDefault();
              void search(question);
            }}
            onKeyDown={(event) => {
              if (event.key === 'Escape' && busy) cancel();
            }}
          >
            <label for="question">
              <Icon name="review" />
              {copy.question}
            </label>
            <textarea
              ref={input}
              id="question"
              value={question}
              maxLength={QUESTION_LIMIT}
              dir="auto"
              spellcheck={false}
              rows={2}
              readOnly={busy}
              placeholder={copy.placeholder}
              enterkeyhint="search"
              aria-describedby="live-privacy"
              onInput={(event) => {
                edit(event.currentTarget.value);
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
                  event.preventDefault();
                  void search(question);
                }
              }}
            />
            <div class="live-submit">
              <span class="live-provider" dir="ltr">
                <span aria-hidden="true" />
                Exa
              </span>
              {busy ? (
                <button
                  key="cancel"
                  type="button"
                  class="button"
                  onClick={(event) => {
                    // A cancel click must never become a submit when busy resets.
                    event.preventDefault();
                    cancel();
                    input.current?.focus();
                  }}
                >
                  <Icon name="close" />
                  {copy.cancel}
                </button>
              ) : (
                <button key="submit" class="button button--primary" type="submit">
                  {copy.search}
                  <Icon name="arrow" class="icon--directional" />
                </button>
              )}
            </div>
          </form>
          {/* Local filters are deliberately outside the form. Enter here must
              not repeat a search or use the visitor's free quota. */}
          <details class="live-options">
            <summary>
              <Icon name="globe" />
              {copy.inspect}
              <span class="live-chevron" aria-hidden="true" />
            </summary>
            <div class="live-fields">
              <label>
                {copy.website}
                <input
                  type="text"
                  autoComplete="off"
                  enterkeyhint="done"
                  inputmode="url"
                  autocapitalize="off"
                  spellcheck={false}
                  dir="ltr"
                  placeholder="example.com"
                  value={website}
                  maxLength={256}
                  aria-invalid={invalid}
                  aria-describedby={invalid ? 'site-hint' : 'local-hint'}
                  onInput={(event) => {
                    setWebsite(event.currentTarget.value);
                  }}
                />
              </label>
              <label>
                {copy.brand}
                <input
                  type="text"
                  autoComplete="off"
                  enterkeyhint="done"
                  value={brand}
                  placeholder={copy.optional}
                  maxLength={80}
                  dir="auto"
                  spellcheck={false}
                  onInput={(event) => {
                    setBrand(event.currentTarget.value);
                  }}
                />
              </label>
            </div>
            {invalid && (
              <p id="site-hint" class="live-warning">
                {copy.invalid}
              </p>
            )}
            <p id="local-hint">{copy.local}</p>
          </details>
        </div>
        <p class="live-privacy" id="live-privacy">
          <Icon name="shield" />
          {copy.privacy}
        </p>
        <div class="live-notice" role="status" aria-live="polite">
          {busy && <span class="live-wait">{copy.searching}</span>}
        </div>
        {problem && (
          <p class="live-problem" role="alert">
            <Icon name="info" />
            {copy[problem]}
          </p>
        )}
        {!busy && !result && !question.trim() && (
          <button
            type="button"
            class="live-example"
            onClick={() => {
              void search(copy.query);
            }}
          >
            <span>{copy.example}</span>
            <span>{copy.query}</span>
            <Icon name="arrow" class="icon--directional" />
          </button>
        )}
        {result && (
          <section
            ref={output}
            class="live-output"
            tabIndex={-1}
            aria-labelledby="live-answer-title"
          >
            <Results
              result={result}
              copy={copy}
              locale={locale}
              website={website}
              brand={brand}
              reset={() => {
                edit('');
                input.current?.focus();
              }}
            />
          </section>
        )}
        <p class="live-scope">{copy.scope}</p>
      </main>
    </div>
  );
}

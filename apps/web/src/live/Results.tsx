import type { Locale } from '@searchunveil/core';
import { useState } from 'preact/hooks';
import { Icon } from '../components/Icon.tsx';
import { checkPresence, type LiveReport } from './answer.ts';
import type { LiveText } from './text.ts';

export interface SearchResult {
  readonly question: string;
  readonly time: Date;
  readonly report: LiveReport;
}

interface Props {
  readonly result: SearchResult;
  readonly copy: LiveText;
  readonly locale: Locale;
  readonly website: string;
  readonly brand: string;
  readonly reset: () => void;
}

export function Results({ result, copy, locale, website, brand, reset }: Props) {
  const [notice, setNotice] = useState('');
  const { report, time, question } = result;
  const { answer, sources } = report;
  const evidence = answer ? sources[answer.source] : null;
  const check = checkPresence(report, website, brand);
  const stamp = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(
    time,
  );
  const number = new Intl.NumberFormat(locale);
  const count = (value: number) => `${number.format(value)} / ${number.format(sources.length)}`;
  const copySources = async () => {
    const text = [
      question,
      answer && evidence
        ? `${answer.quotes.join('\n')}\n${copy.quote} [${answer.source + 1}] ${evidence.host}`
        : copy.noQuote,
      sources.map((source, index) => `[${index + 1}] ${source.title}\n${source.url}`).join('\n'),
      `SearchUnveil · Exa · ${stamp}`,
    ].join('\n\n');
    try {
      await navigator.clipboard.writeText(text);
      setNotice(copy.copied);
    } catch {
      setNotice(copy.copyFailed);
    }
  };

  return (
    <>
      <div class="live-answer">
        <div class="live-byline">
          <h2 id="live-answer-title">
            <Icon name="quote" />
            {copy.answer}
          </h2>
          <time dateTime={time.toISOString()} aria-label={`${copy.checked} ${stamp}`}>
            {stamp}
          </time>
        </div>
        {answer && evidence ? (
          <>
            <blockquote cite={evidence.url}>
              {answer.quotes.map((quote) => (
                <p key={quote} dir="auto">
                  {quote}
                </p>
              ))}
            </blockquote>
            <a class="live-citation" href={evidence.url} target="_blank" rel="noopener noreferrer">
              <span>
                {copy.quote} {number.format(answer.source + 1)}
              </span>
              <bdi dir="ltr">{evidence.host}</bdi>
              <Icon name="external" />
            </a>
          </>
        ) : (
          <p>{copy.noQuote}</p>
        )}
        {(check.site !== null || check.name !== '') && (
          <dl class="live-stats" aria-live="polite">
            {check.site && (
              <div>
                <dt>
                  {copy.siteMatches}
                  <bdi dir="ltr">{check.site}</bdi>
                </dt>
                <dd dir="ltr">{count(check.sites)}</dd>
              </div>
            )}
            {check.name && (
              <div>
                <dt>
                  {copy.mentions}
                  <bdi>{check.name}</bdi>
                </dt>
                <dd dir="ltr">{count(check.mentions)}</dd>
              </div>
            )}
          </dl>
        )}
      </div>
      <h2 class="live-list-title">
        {copy.sources}
        <span>{number.format(sources.length)}</span>
      </h2>
      <ol class="live-sources" role="list">
        {sources.map((source, index) => {
          const match = check.rows[index];
          return (
            <li key={source.url}>
              <a href={source.url} target="_blank" rel="noopener noreferrer">
                <span class="live-rank">{number.format(index + 1)}</span>
                <div class="live-source">
                  <div class="live-domain">
                    <bdi dir="ltr">{source.host}</bdi>
                    {match?.site && <span>{copy.own}</span>}
                    {match?.brand && <span>{copy.named}</span>}
                  </div>
                  <h3 dir="auto">{source.title}</h3>
                  {source.excerpt && index !== answer?.source && <p dir="auto">{source.excerpt}</p>}
                </div>
                <Icon name="external" />
              </a>
            </li>
          );
        })}
      </ol>
      <div class="live-tools">
        <button
          type="button"
          class="button"
          onClick={() => {
            void copySources();
          }}
        >
          <Icon name="page" />
          {copy.copy}
        </button>
        <button type="button" class="button" onClick={reset}>
          <Icon name="review" />
          {copy.newSearch}
        </button>
      </div>
      <p class="live-notice" role="status">
        {notice}
      </p>
    </>
  );
}

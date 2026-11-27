import { describe, expect, it } from 'vitest';
import { answered, TEST_ENGINES, testProvider } from '../test-support/visibility-fixtures.ts';
import {
  ANSWER_CACHE_TTL_MS,
  answerCacheKey,
  cachingProvider,
  normalizeQuestion,
  type AnswerCache,
  type CachedAnswer,
} from './cache.ts';
import type { AnswerRequest } from './plan.ts';

/** A cache in a map that honours the time to live, as every real one must. */
function memoryCache(): AnswerCache & { readonly entries: Map<string, CachedAnswer> } {
  const entries = new Map<string, CachedAnswer>();
  return {
    entries,
    get(key, now) {
      const entry = entries.get(key);
      const fresh =
        entry !== undefined && now.getTime() - Date.parse(entry.storedAt) < ANSWER_CACHE_TTL_MS;
      return Promise.resolve(fresh ? entry : null);
    },
    set(key, answer, now) {
      entries.set(key, { answer, storedAt: now.toISOString() });
      return Promise.resolve();
    },
  };
}

const REQUEST: AnswerRequest = {
  engine: 'pplx',
  question: 'En iyi koşu ayakkabısı?',
  country: 'TR',
  language: 'tr',
  attempt: 1,
};
const KEY = { ...REQUEST, model: 'sonar', level: 'full' } as const;

describe('normalizeQuestion', () => {
  it('ignores case, accents, punctuation and spacing', () => {
    expect(normalizeQuestion('  Best   Running-Shoes? ')).toBe('best running shoes');
    expect(normalizeQuestion('EN İYİ KOŞU AYAKKABISI')).toBe(
      normalizeQuestion('en iyi koşu ayakkabısı'),
    );
  });
});

describe('answerCacheKey', () => {
  it('is one key for one question, whoever asks and however it is written', () => {
    expect(
      answerCacheKey({ ...KEY, question: 'en iyi kosu ayakkabisi', country: 'tr', language: 'TR' }),
    ).toBe(answerCacheKey(KEY));
  });

  it('differs by AI, model, country, language, level and attempt', () => {
    const keys = [
      answerCacheKey(KEY),
      answerCacheKey({ ...KEY, engine: 'aio' }),
      answerCacheKey({ ...KEY, model: 'sonar-pro' }),
      answerCacheKey({ ...KEY, model: undefined }),
      answerCacheKey({ ...KEY, country: 'DE' }),
      answerCacheKey({ ...KEY, language: 'de' }),
      answerCacheKey({ ...KEY, level: 'basic' }),
      answerCacheKey({ ...KEY, attempt: 2 }),
    ];
    expect(new Set(keys).size).toBe(keys.length);
  });
});

describe('cachingProvider', () => {
  it('asks once, then answers from the cache for a day', async () => {
    let time = Date.parse('2026-11-27T10:00:00Z');
    const now = () => new Date(time);
    const cache = memoryCache();
    const provider = testProvider(() => ({
      ...answered('Örnek Spor', ['https://a.com']),
      cost: 0.006,
    }));
    const cached = cachingProvider(provider, cache, { level: 'full', now });
    const signal = new AbortController().signal;

    expect(await cached.ask(REQUEST, signal)).toEqual({
      ok: true,
      text: 'Örnek Spor',
      sources: ['https://a.com'],
      cost: 0.006,
    });
    time += 60_000;
    expect(await cached.ask({ ...REQUEST, question: 'en iyi kosu ayakkabisi' }, signal)).toEqual({
      ok: true,
      text: 'Örnek Spor',
      sources: ['https://a.com'],
      cachedAt: '2026-11-27T10:00:00.000Z',
    });
    expect(provider.requests).toHaveLength(1);

    await cached.ask({ ...REQUEST, attempt: 2 }, signal);
    expect(provider.requests).toHaveLength(2);

    time += ANSWER_CACHE_TTL_MS;
    await cached.ask(REQUEST, signal);
    expect(provider.requests).toHaveLength(3);
    expect(cached.engines).toBe(TEST_ENGINES);
  });

  it('never keeps a failed call', async () => {
    const cache = memoryCache();
    const provider = testProvider(() => ({ ok: false, failure: 'timeout' }));
    const cached = cachingProvider(provider, cache, { level: 'full' });
    const signal = new AbortController().signal;
    await cached.ask(REQUEST, signal);
    await cached.ask(REQUEST, signal);
    expect(provider.requests).toHaveLength(2);
    expect(cache.entries.size).toBe(0);
  });
});

import { fold } from '../text/fold.ts';
import type { Answer, AnswerProvider } from './plan.ts';
import type { CheckLevel } from './quota.ts';

/**
 * Answers worth keeping for a day. An answer depends on the question, the AI and its model, the
 * country and the language, and not on whose site is checked against it: the same answer can
 * serve everyone who asks the same thing, while each person's site and brand are matched
 * separately, on their own copy.
 */

export const ANSWER_CACHE_TTL_MS = 24 * 60 * 60 * 1000;

/** Bumped when the key changes shape, so old entries are never misread. */
export const ANSWER_CACHE_VERSION = 1;

/**
 * A question as the cache compares it: case, accents, punctuation and spacing ignored, so
 * "Best running shoes?" and "best  running shoes" are one question.
 */
export function normalizeQuestion(question: string): string {
  return fold(question).replace(/\s+/g, ' ').trim();
}

export interface AnswerCacheKey {
  readonly question: string;
  readonly engine: string;
  readonly model: string | undefined;
  readonly country: string;
  readonly language: string;
  readonly level: CheckLevel;
  /**
   * Which time the question is asked in a check. Repeats exist because answers vary, so the
   * second asking reuses an earlier second asking, never the first.
   */
  readonly attempt: number;
}

export function answerCacheKey(parts: AnswerCacheKey): string {
  return JSON.stringify([
    ANSWER_CACHE_VERSION,
    normalizeQuestion(parts.question),
    parts.engine,
    parts.model ?? '',
    parts.country.trim().toUpperCase(),
    parts.language.trim().toLowerCase(),
    parts.level,
    parts.attempt,
  ]);
}

/** A successful answer and when it was received. */
export interface CachedAnswer {
  readonly answer: Extract<Answer, { ok: true }>;
  /** When the answer was received, as an ISO 8601 timestamp. */
  readonly storedAt: string;
}

/**
 * Where answers are kept: in memory, or in a shared store. `get` returns nothing for an answer
 * older than `ANSWER_CACHE_TTL_MS`.
 */
export interface AnswerCache {
  get(key: string, now: Date): Promise<CachedAnswer | null>;
  set(key: string, answer: Extract<Answer, { ok: true }>, now: Date): Promise<void>;
}

/** The answer as it is kept: what the AI said, without what one asking of it cost. */
function kept(answer: Extract<Answer, { ok: true }>): Extract<Answer, { ok: true }> {
  return { ok: true, text: answer.text, sources: answer.sources };
}

/**
 * A provider that answers from the cache when an answer from the last 24 hours exists, and
 * keeps every new successful answer for the next asker. A reused answer carries `cachedAt` and
 * no cost; failed calls are never kept.
 */
export function cachingProvider(
  provider: AnswerProvider,
  cache: AnswerCache,
  options: { readonly level: CheckLevel; readonly now?: () => Date },
): AnswerProvider {
  const now = options.now ?? (() => new Date());
  const models = new Map(provider.engines.map((engine) => [engine.id, engine.model]));
  return {
    id: provider.id,
    label: provider.label,
    currency: provider.currency,
    engines: provider.engines,
    chargesFailedCalls: provider.chargesFailedCalls,
    async ask(request, signal) {
      const key = answerCacheKey({
        ...request,
        model: models.get(request.engine),
        level: options.level,
      });
      const hit = await cache.get(key, now());
      if (hit !== null) return { ...kept(hit.answer), cachedAt: hit.storedAt };
      const answer = await provider.ask(request, signal);
      if (answer.ok) await cache.set(key, kept(answer), now());
      return answer;
    },
  };
}

import { createHash } from 'node:crypto';
import {
  ANSWER_CACHE_TTL_MS,
  type Answer,
  type AnswerCache,
  type CachedAnswer,
} from '@searchunveil/core';

/**
 * Answers from the last 24 hours, in memory. Keys are kept only as SHA-256 hashes, so the cache
 * can find an answer for a question without holding a list of the questions asked. The oldest
 * entries go first when it is full; everything goes when the server restarts.
 */
export class MemoryAnswerCache implements AnswerCache {
  readonly #entries = new Map<string, { value: CachedAnswer; expires: number }>();
  #timer: NodeJS.Timeout | null = null;
  readonly #maxEntries: number;
  readonly #ttlMs: number;

  constructor(options: { readonly maxEntries?: number; readonly ttlMs?: number } = {}) {
    this.#maxEntries = options.maxEntries ?? 20_000;
    this.#ttlMs = options.ttlMs ?? ANSWER_CACHE_TTL_MS;
  }

  get size(): number {
    return this.#entries.size;
  }

  get(key: string, now: Date): Promise<CachedAnswer | null> {
    const id = hash(key);
    const entry = this.#entries.get(id);
    if (entry === undefined) return Promise.resolve(null);
    if (
      performance.now() >= entry.expires ||
      now.getTime() - Date.parse(entry.value.storedAt) >= this.#ttlMs
    ) {
      this.#entries.delete(id);
      return Promise.resolve(null);
    }
    return Promise.resolve(entry.value);
  }

  set(key: string, answer: Extract<Answer, { ok: true }>, now: Date): Promise<void> {
    const id = hash(key);
    this.#entries.delete(id);
    this.#entries.set(id, {
      value: { answer, storedAt: now.toISOString() },
      expires: performance.now() + this.#ttlMs,
    });
    for (const oldest of this.#entries.keys()) {
      if (this.#entries.size <= this.#maxEntries) break;
      this.#entries.delete(oldest);
    }
    if (this.#timer === null) this.#scheduleExpiry();
    return Promise.resolve();
  }

  // All entries have the same TTL and updates move to the end. One unreferenced
  // timer releases expired answers even when nobody asks the same question again.
  #scheduleExpiry(): void {
    const now = performance.now();
    for (const [id, entry] of this.#entries) {
      const delay = entry.expires - now;
      if (delay <= 0) {
        this.#entries.delete(id);
        continue;
      }
      this.#timer = setTimeout(() => {
        this.#timer = null;
        this.#scheduleExpiry();
      }, Math.ceil(delay)).unref();
      break;
    }
  }
}

function hash(key: string): string {
  return createHash('sha256').update(key, 'utf8').digest('hex');
}

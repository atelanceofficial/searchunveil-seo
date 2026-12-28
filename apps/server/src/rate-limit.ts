/**
 * Allows `limit` uses per key within a sliding `windowMs`. In memory: limits reset when the
 * server restarts, which is enough to stop one visitor from monopolizing a small server.
 *
 * It keeps at most `maxKeys` keys. Beyond that, the key used least recently is forgotten, so a
 * flood of new keys can neither fill the memory nor slow every request down.
 */
export class RateLimiter {
  readonly #limit: number;
  readonly #windowMs: number;
  readonly #now: () => number;
  readonly #maxKeys: number;
  /** Each key's recent uses, the key used least recently first. */
  readonly #uses = new Map<string, number[]>();

  constructor(
    limit: number,
    windowMs: number,
    now: () => number = Date.now,
    maxKeys: number = 10_000,
  ) {
    this.#limit = limit;
    this.#windowMs = windowMs;
    this.#now = now;
    this.#maxKeys = maxKeys;
  }

  get size(): number {
    return this.#uses.size;
  }

  /** Records a use and returns `true`, or returns `false` when the key has used its share. */
  take(key: string): boolean {
    const now = this.#now();
    const recent = (this.#uses.get(key) ?? []).filter((time) => now - time < this.#windowMs);
    const allowed = recent.length < this.#limit;
    if (allowed) recent.push(now);
    // Put back at the end: the map then stays in order of use, the quietest key first.
    this.#uses.delete(key);
    this.#uses.set(key, recent);
    for (const [other, times] of this.#uses) {
      const quiet = now - (times.at(-1) ?? -Infinity) >= this.#windowMs;
      if (!quiet && this.#uses.size <= this.#maxKeys) break;
      this.#uses.delete(other);
    }
    return allowed;
  }
}

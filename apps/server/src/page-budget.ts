/**
 * Keeps page fetches within what a small server can hold. A few kilobytes sent compressed can
 * open into a page of 15 MB, and each such page takes several times its size in memory until its
 * answer is delivered. Without a shared budget, a handful of them at once would end the server
 * for everyone.
 *
 * Bytes are counted as pages arrive and given back when the visitor has the answer. Most pages
 * are far under a megabyte, so many fit at once; the budget is felt only when several very large
 * ones come together.
 */
export interface PageBudgetLimits {
  /** Pages one visitor may have open at once. */
  readonly pagesPerVisitor: number;
  /** Pages open at once for everyone. */
  readonly pages: number;
  /** Bytes of HTML held at once for everyone, after decompression. */
  readonly bytes: number;
  /** Bytes one visitor may hold, so that nobody can keep the whole budget to themselves. */
  readonly bytesPerVisitor: number;
}

export const DEFAULT_PAGE_BUDGET: PageBudgetLimits = Object.freeze({
  pagesPerVisitor: 4,
  pages: 64,
  bytes: 36 * 1024 * 1024,
  bytesPerVisitor: 16 * 1024 * 1024,
});

/** One page's place in the budget. */
export interface PageSlot {
  /** Counts `bytes` more for this page; `false` when they don't fit. */
  readonly hold: (bytes: number) => boolean;
  /** Gives everything back. Calling it again does nothing. */
  readonly release: () => void;
}

export class PageBudget {
  readonly #limits: PageBudgetLimits;
  readonly #visitors = new Map<string, { pages: number; bytes: number }>();
  #pages = 0;
  #bytes = 0;

  constructor(limits: PageBudgetLimits = DEFAULT_PAGE_BUDGET) {
    this.#limits = limits;
  }

  /** What is in use now. */
  get used(): { readonly pages: number; readonly bytes: number; readonly visitors: number } {
    return { pages: this.#pages, bytes: this.#bytes, visitors: this.#visitors.size };
  }

  /** A place for one more page, or `null` when the visitor or the server has too many open. */
  open(visitor: string): PageSlot | null {
    const limits = this.#limits;
    const own = this.#visitors.get(visitor) ?? { pages: 0, bytes: 0 };
    if (own.pages >= limits.pagesPerVisitor || this.#pages >= limits.pages) return null;
    this.#visitors.set(visitor, own);
    own.pages += 1;
    this.#pages += 1;
    let held = 0;
    let released = false;
    return {
      hold: (bytes) => {
        if (released || this.#bytes + bytes > limits.bytes) return false;
        if (own.bytes + bytes > limits.bytesPerVisitor) return false;
        held += bytes;
        own.bytes += bytes;
        this.#bytes += bytes;
        return true;
      },
      release: () => {
        if (released) return;
        released = true;
        this.#bytes -= held;
        this.#pages -= 1;
        own.bytes -= held;
        own.pages -= 1;
        if (own.pages === 0) this.#visitors.delete(visitor);
      },
    };
  }
}

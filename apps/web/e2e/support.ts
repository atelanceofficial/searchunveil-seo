import AxeBuilder from '@axe-core/playwright';
import { expect, test as base, type Page } from '@playwright/test';

export { expect };

// Every test fails if the page logs an error, unless the test expects that exact message.
const watched = new WeakMap<Page, { problems: string[]; allowed: RegExp[] }>();

export function allowConsole(page: Page, pattern: RegExp): void {
  watched.get(page)?.allowed.push(pattern);
}

/** The options a page gives when it asks for a canvas to draw on. */
type Open = (this: HTMLCanvasElement, kind: string, options?: object) => unknown;

export const test = base.extend<{ graphics: boolean }>({
  /**
   * Whether the browser can draw the live Earth. Most tests go without it, as on a device without
   * WebGL 2: the still picture stands in, and the pages are quick and always the same. With it,
   * the Earth is drawn in software and its last frame stays readable.
   */
  graphics: [false, { option: true }],
  page: async ({ page, graphics }, use) => {
    const state = { problems: [] as string[], allowed: [] as RegExp[] };
    watched.set(page, state);
    page.on('console', (message) => {
      if (message.type() === 'error') state.problems.push(message.text());
    });
    page.on('pageerror', (error) => state.problems.push(error.message));
    await page.addInitScript((drawn) => {
      const canvas = HTMLCanvasElement.prototype;
      const open = Object.getOwnPropertyDescriptor(canvas, 'getContext')?.value as Open;
      const value: Open = function (kind, options) {
        if (kind !== 'webgl2') return open.call(this, kind, options);
        const software = { failIfMajorPerformanceCaveat: false, preserveDrawingBuffer: true };
        return drawn ? open.call(this, kind, { ...options, ...software }) : null;
      };
      Object.defineProperty(canvas, 'getContext', { configurable: true, value });
    }, graphics);
    await use(page);
    const unexpected = state.problems.filter(
      (problem) => !state.allowed.some((pattern) => pattern.test(problem)),
    );
    expect(unexpected).toEqual([]);
  },
});

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

/**
 * Fails on any WCAG A/AA violation, listing each rule and the elements involved. The page is
 * checked from its top: the header stays on top as the page scrolls, so at another position
 * whatever passed beneath it at that moment would count as covered. That the focus never rests
 * beneath it is checked on its own ('the header' in app.spec.ts).
 */
export async function expectAccessible(page: Page): Promise<void> {
  await page.evaluate(() => {
    window.scrollTo(0, 0);
  });
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  const summary = results.violations.map(
    (v) =>
      `${v.id} (${v.impact ?? 'unknown'}): ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`,
  );
  expect(summary).toEqual([]);
}

// A real, deferred request also exercises the browser cache and native lazy loading.
export async function holdAsset(page: Page, pattern: string | RegExp) {
  let release: () => void = () => undefined;
  const wait = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(pattern, async (route) => {
    await wait;
    await route.fallback();
  });
  return release;
}

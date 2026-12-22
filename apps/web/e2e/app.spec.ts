import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import {
  createVisibilityRecord,
  readZip,
  type RecordedAnswer,
  type VisibilityPlan,
} from '../../../packages/core/src/index.ts';
import { createZip } from '../../../packages/core/src/test-support/zip-writer.ts';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

/**
 * Fails on any WCAG A/AA violation, listing each rule and the elements involved. The page is
 * checked from its top: the header stays on top as the page scrolls, so at another position
 * whatever passed beneath it at that moment would count as covered. That the focus never rests
 * beneath it is checked on its own ('the header' below).
 */
async function expectAccessible(page: Page): Promise<void> {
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

/** On narrow screens the language choice sits behind the Menu button. */
async function chooseLanguage(page: Page, locale: string): Promise<void> {
  const menu = page.getByRole('button', { name: 'Menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByLabel('Language').selectOption(locale);
}

// Every test fails if the page logs an error, unless the test expects that exact message.
const watched = new WeakMap<Page, { problems: string[]; allowed: RegExp[] }>();

function allowConsole(page: Page, pattern: RegExp): void {
  watched.get(page)?.allowed.push(pattern);
}

test.beforeEach(({ page }) => {
  const state = { problems: [] as string[], allowed: [] as RegExp[] };
  watched.set(page, state);
  page.on('console', (message) => {
    if (message.type() === 'error') state.problems.push(message.text());
  });
  page.on('pageerror', (error) => state.problems.push(error.message));
});

test.afterEach(({ page }) => {
  const state = watched.get(page);
  const unexpected = (state?.problems ?? []).filter(
    (problem) => !(state?.allowed ?? []).some((pattern) => pattern.test(problem)),
  );
  expect(unexpected).toEqual([]);
});

test.describe('overview', () => {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`stays dark and accessible under the ${colorScheme} system setting`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.goto('/');
      await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark');
      await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(6, 11, 19)');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(
        'See how your website gets found',
      );
      await expectAccessible(page);
    });
  }

  test('lets keyboard users skip straight to the content', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Keyboard navigation is a desktop concern.');
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to main content' });
    await expect(skip).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('main')).toBeFocused();
  });

  test('moves focus to the new page heading after navigating', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Analyze an export' }).click();
    await expect(
      page.getByRole('heading', { level: 1, name: 'Open your Search Console data' }),
    ).toBeFocused();
    await expect(page).toHaveTitle('Search Console · SearchUnveil');
  });

  test('opens the galaxy, sample overview and tools directly and returns to the cover', async ({
    page,
  }) => {
    await page.goto('/#galaxy');
    await expect(page.locator('#principles-title')).toBeFocused();
    await expect(page.locator('.galaxy img')).toBeInViewport();
    await page.goto('/#showcase');
    await expect(page.locator('#showcase-title')).toBeFocused();
    await expect(page.locator('.showcase canvas.signal')).toBeInViewport();
    await page.goto('/#tools');
    await expect(page.locator('#library-heading')).toBeFocused();
    await expect(page.locator('.tool-option').first()).toBeInViewport();
    await page.locator('header a.brand').click();
    await expect(page.locator('#home-title')).toBeInViewport();
  });

  test('switches the preview and action together when choosing a tool', async ({ page }) => {
    await page.goto('/');
    const shelf = page.locator('.tool-shelf');
    const search = shelf.getByRole('button', { name: 'Search Console', exact: true });
    const review = shelf.getByRole('button', { name: 'Page review', exact: true });
    const analyze = shelf.locator('a[href="#search-console"]');
    const audit = shelf.locator('a[href="#page-review"]');

    await expect(search).toHaveAttribute('aria-expanded', 'true');
    await expect(analyze).toBeVisible();
    await expect(audit).toBeHidden();
    await review.click();
    await expect(review).toHaveAttribute('aria-expanded', 'true');
    await expect(search).toHaveAttribute('aria-expanded', 'false');
    await expect(audit).toBeVisible();
    await expect(analyze).toBeHidden();
    await expectAccessible(page);

    await search.press('Enter');
    await expect(search).toHaveAttribute('aria-expanded', 'true');
    await expect(review).toHaveAttribute('aria-expanded', 'false');
    await expect(analyze).toBeVisible();
    await expect(audit).toBeHidden();
  });

  test('closes and reopens every tool from its minus and plus signs', async ({
    page,
    isMobile,
  }) => {
    await page.goto('/tr/#tools');
    await expect(page.locator('#library-heading')).toBeFocused();
    const visible = page.locator('.tool-detail:visible');
    for (const id of ['search-console', 'page-review', 'visibility', 'mentions']) {
      const button = page.locator('#choose-' + id);
      const mark = button.locator('.tool-option__mark');
      const activate = () => (isMobile ? mark.tap() : mark.click());
      if (id !== 'search-console') await button.click();
      await expect(button).toBeEnabled();
      await expect(button).toHaveAttribute('aria-expanded', 'true');
      await expect(visible).toHaveId('preview-' + id);
      await activate();
      await expect(button).toHaveAttribute('aria-expanded', 'false');
      await expect(visible).toHaveCount(0);
      await expect(page.locator('.tool-detail__inside')).toHaveCount(0);
      await expect(button).toBeInViewport();
      await activate();
      await expect(visible).toHaveId('preview-' + id);
      await expect(button).toHaveAttribute('aria-expanded', 'true');
    }
  });

  test('can close a linked tool and reopen it from the keyboard', async ({ page }) => {
    await page.goto('/#tools/mentions');
    const panel = page.locator('#preview-mentions');
    const button = page.locator('#choose-mentions');
    await expect(panel).toBeFocused();
    await button.press('Space');
    await expect(panel).toBeHidden();
    await expect(button).toBeFocused();
    await expect(page.locator('.tool-option[aria-expanded="false"]')).toHaveCount(4);
    await expectAccessible(page);
    await button.press('Enter');
    await expect(panel).toBeVisible();
    await expect(button).toBeFocused();
  });
});

// A real, deferred request also exercises the browser cache and native lazy loading.
async function holdAsset(page: Page, pattern: string) {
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

test.describe('first visit performance', () => {
  test('paints dark before the app downloads even with a legacy light preference', async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.addInitScript(() => {
      localStorage.setItem('searchunveil:v1:theme', 'light');
    });
    const release = await holdAsset(page, '**/assets/overview-*.js');
    try {
      await page.goto('/tr/', { waitUntil: 'commit' });
      await expect(page.locator('.hero__title')).toBeVisible();
      await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark');
      await expect(page.locator('.signal-readings')).toHaveCount(0);
    } finally {
      release();
    }
    await expect(page.locator('.signal-readings')).toBeAttached();
    await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark');
  });

  test('shows the first frame and usable controls before the live map arrives', async ({
    page,
    isMobile,
  }) => {
    const requests: string[] = [];
    page.on('request', (request) => {
      requests.push(new URL(request.url()).pathname);
    });
    const release = await holdAsset(page, '**/assets/blue-marble-*.webp');
    const poster = page.locator('.globe-poster');
    const live = page.locator('canvas.globe');
    try {
      await page.goto('/tr/');
      await expect(page.locator('.signal-readings')).toBeAttached();
      await expect
        .poll(() => poster.evaluate((img: HTMLImageElement) => img.naturalWidth))
        .toBeGreaterThan(500);
      await expect(poster).toHaveCSS('opacity', '1');
      expect(requests.filter((url) => url.includes('/first-frame-'))).toHaveLength(1);
      await expect.poll(() => requests.some((url) => url.includes('blue-marble-'))).toBe(true);
      const early = requests.filter((url) =>
        /\/(?:ngc1300|saturn|hubble-saturn|page-inspection|assistant-sources|mention-cards|PageReviewView|VisibilityView|MentionsView)-/.test(
          url,
        ),
      );
      expect(early).toEqual([]);
      expect(requests.some((url) => url.includes('blue-marble-small-'))).toBe(isMobile);
      if (isMobile) {
        const menu = page.locator('.menu-button');
        await menu.click();
        await expect(page.locator('.site-nav')).toBeVisible();
        await menu.click();
      }
      await expect(page.locator('.hero__actions a').first()).toBeVisible();
      expect(await poster.boundingBox()).toEqual(await live.boundingBox());
    } finally {
      release();
    }
    await expect(live).toHaveAttribute('data-ready', 'true');
    await expect(poster).toHaveCSS('opacity', '0');
  });

  test('does not fetch the globe maps or other tools on a direct log link', async ({ page }) => {
    const requests: string[] = [];
    page.on('request', (request) => {
      requests.push(new URL(request.url()).pathname);
    });
    await page.goto('/tr/#mentions');
    await page.getByLabel('Yanıt tarihi').fill('2025-12-18');
    await page.getByLabel('Yanıt tarihi').blur();
    await expect(page.locator('.mention-date time')).toHaveText('18 Ara 2025');
    expect(
      requests.filter((url) =>
        /\/(?:blue-marble|black-marble|clouds|PageReviewView|VisibilityView|SearchConsoleView)-/.test(
          url,
        ),
      ),
    ).toEqual([]);
  });

  test('can leave a slow tool without a late response replacing the overview', async ({ page }) => {
    const release = await holdAsset(page, '**/assets/PageReviewView-*.js');
    try {
      await page.goto('/tr/#page-review');
      await expect(page.getByText('SearchUnveil yükleniyor…', { exact: true })).toBeVisible();
      await page.locator('.site-header .brand').click();
      await expect(page.locator('.hero__title')).toBeVisible();
    } finally {
      release();
    }
    await page.locator('.hero__actions a[href="#page-review"]').click();
    await expect(page.locator('main h1')).toBeVisible();
    await expect(page.locator('.hero')).toHaveCount(0);
  });

  test('loads a shared galaxy link first and turns the Earth on when returning to it', async ({
    page,
  }) => {
    const requests: string[] = [];
    page.on('request', (request) => {
      requests.push(request.url());
    });
    await page.goto('/#galaxy');
    await expect(page.locator('.galaxy')).toBeInViewport();
    await expect(page.locator('.galaxy')).toHaveAttribute('data-art', 'ready');
    expect(requests.some((url) => url.includes('blue-marble-'))).toBe(false);
    await page.locator('.site-header .brand').click();
    await expect(page.locator('.globe')).toHaveAttribute('data-ready', 'true');
  });
});

test.describe('tool previews', () => {
  test('reveals the sample citation and its light together after a slow download', async ({
    page,
  }) => {
    const release = await holdAsset(page, '**/assets/mention-cards-*.webp');
    const panel = page.locator('#preview-mentions');
    const art = panel.locator('.tool-graphic');
    const size = () => art.evaluate((el) => [el.clientWidth, el.clientHeight]);
    let reserved;
    try {
      await page.goto('/tr/#tools/mentions', { waitUntil: 'domcontentloaded' });
      await expect(panel).toBeFocused();
      await expect(art.locator('image')).toHaveCount(1);
      await expect(art).toHaveAttribute('data-art', 'waiting');
      await expect(art).toHaveCSS('opacity', '0');
      await expect(panel.locator('.motion-toggle')).toHaveCount(0);
      reserved = await size();
    } finally {
      release();
    }
    await expect(art).toHaveAttribute('data-art', 'ready');
    await expect(art).toHaveCSS('opacity', '1');
    await expect(art.locator('image')).toBeVisible();
    await expect(art).toHaveAccessibleName(
      'Örnek kayıt · ChatGPT · Marka SearchUnveil · Kaynak github.com',
    );
    await expect(art.locator('[data-penlight]')).toHaveAttribute('transform', /^translate/);
    expect(await size()).toEqual(reserved);
    await panel.locator('a').click();
    await expect(page.locator('.page-heading [data-art="ready"] image')).toBeVisible();
  });

  test('switches tools while a previous scene is still decoding', async ({ page }) => {
    const release = await holdAsset(page, '**/assets/assistant-sources-*.webp');
    const art = page.locator('.tool-shelf .tool-graphic');
    try {
      await page.goto('/#tools/visibility', { waitUntil: 'domcontentloaded' });
      await expect(art).toHaveAttribute('data-art', 'waiting');
      await page.locator('#choose-page-review').click();
      await expect(art).toHaveAttribute('data-kind', 'review');
      await expect(art).toHaveAttribute('data-art', 'ready');
    } finally {
      release();
    }
    await expect(art.locator('[data-beam]')).toBeVisible();
    await page.locator('#choose-visibility').click();
    await expect(art).toHaveAttribute('data-art', 'ready');
    await expect(art.locator('[data-assistant]')).toHaveCount(4);
    await expect(art.locator('[data-beam]')).toHaveCount(0);
  });

  test('keeps the tool action available if the illustration cannot be decoded', async ({
    page,
  }) => {
    await page.route('**/assets/page-inspection-*.webp', (route) =>
      route.fulfill({ contentType: 'image/webp', body: 'incomplete image' }),
    );
    await page.goto('/#tools/page-review');
    const panel = page.locator('#preview-page-review');
    await expect(panel.locator('[data-art="fallback"] .icon')).toBeVisible();
    await expect(panel.locator('[data-beam], .motion-toggle')).toHaveCount(0);
    await expect(panel.locator('a')).toHaveAttribute('href', '#page-review');
  });

  test('opens the four connected assistants directly and keeps Search Console as the default', async ({
    page,
  }) => {
    await page.goto('/tr/#tools/visibility');
    const preview = page.locator('#preview-visibility');
    const art = preview.getByRole('img', { name: 'ChatGPT, Claude, Gemini, Perplexity' });
    await expect(preview).toBeFocused();
    await expect(page.locator('#choose-visibility')).toBeInViewport();
    await expect(art).toBeInViewport();
    for (const mark of ['openai', 'claude', 'gemini', 'perplexity']) {
      const source = art.locator(`[data-source="${mark}"]`);
      await expect(source.locator('[data-assistant] path')).toBeVisible();
      await expect(source.locator('[data-link]')).toBeVisible();
    }
    await expect(art.locator('[data-thought-dot]')).toHaveCount(3);
    await expect(preview.locator('a[href="#visibility"]')).toBeVisible();
    await expect(preview.locator('.live-link')).toHaveAttribute(
      'href',
      '../live/?lang=tr#tools/visibility',
    );
    await page.goto('/tr/#tools');
    await expect(page.locator('#choose-search-console')).toHaveAttribute('aria-expanded', 'true');
  });

  test('loads the page and assistant artwork from the site, including inside tool pages', async ({
    page,
  }) => {
    const illustration = async () => {
      const asset = page.locator('.tool-graphic image');
      await expect(asset).toBeVisible();
      const dimensions = await asset.evaluate(async (element: SVGImageElement) => {
        const url = new URL(element.href.baseVal, document.baseURI);
        const image = new Image();
        image.src = url.href;
        await image.decode();
        return {
          local: url.origin === location.origin,
          width: image.naturalWidth,
          height: image.naturalHeight,
        };
      });
      expect(dimensions.local).toBe(true);
      expect(dimensions.width).toBeGreaterThanOrEqual(1200);
      expect(dimensions.height * 2).toBe(dimensions.width);
    };
    await page.goto('/tr/#tools');
    await page.locator('#choose-page-review').click();
    await illustration();
    await expect(page.locator('.tool-graphic [data-field]')).toHaveCount(3);
    await page.locator('#preview-page-review a').click();
    await expect(page.locator('.page-heading')).toBeVisible();
    await illustration();
    await page.goto('/tr/#tools/visibility');
    await expect(page.locator('#preview-visibility')).toBeVisible();
    await illustration();
    await page.locator('#preview-visibility a[href="#visibility"]').click();
    await expect(page.locator('.citation-demo')).toBeVisible();
    await illustration();
  });

  test('names each daily series and lets readers inspect the day and rolling mean', async ({
    page,
    isMobile,
  }) => {
    await page.goto('/tr/#tools');
    const chart = page.locator('.library-chart');
    const legend = chart.locator('.library-chart__legend');
    await expect(legend).toContainText('Günlük gösterim sayısı');
    await expect(legend).toContainText('7 günlük ortalama');
    await expect(chart.locator('.library-chart__summary')).toContainText('28 gün');
    const plot = chart.locator('.library-chart__pane');
    const slider = chart.getByRole('slider');
    await expect(slider).toHaveAttribute('max', '55');
    if (isMobile) await plot.tap();
    else await plot.click();
    const readings = chart.locator('.library-chart__dates b');
    await expect(readings).toHaveCount(3);
    await expect(slider).toHaveAttribute(
      'aria-valuetext',
      /Günlük gösterim sayısı.+7 günlük ortalama/,
    );
    await slider.press('Home');
    await expect(slider).toHaveValue('0');
    const first = await readings.first().innerText();
    await slider.press('ArrowRight');
    await expect(readings.first()).not.toHaveText(first);
    await slider.press('End');
    await expect(slider).toHaveValue('55');
    await slider.press('Escape');
    await expect(readings).toHaveCount(0);
    await chart.getByRole('button', { name: 'Tıklamalar' }).click();
    await expect(legend).toContainText('Günlük tıklama sayısı');
    await expect(slider).toHaveAccessibleName('Günlük tıklama sayısı');
    await expect(page.locator('.showcase .legend--daily')).toHaveText('Günlük tıklama sayısı');
  });

  test('animates each drawing only in view and preserves the pause choice across tools', async ({
    page,
  }) => {
    await page.goto('/#tools');
    const shelf = page.locator('.tool-shelf');
    const pause = shelf.getByRole('button', { name: 'Pause tool animation' });
    const play = shelf.getByRole('button', { name: 'Play tool animation' });
    const part = (selector: string) => shelf.locator(selector).first().getAttribute('transform');
    for (const [name, selector] of [
      ['page-review', '[data-beam]'],
      ['visibility', '[data-thought-dot]'],
      ['mentions', '[data-penlight]'],
    ] as const) {
      await page.locator('#choose-' + name).click();
      await shelf.locator('.tool-graphic').scrollIntoViewIfNeeded();
      if (name !== 'page-review') await play.click();
      const first = await part(selector);
      await expect.poll(() => part(selector)).not.toBe(first);
      await pause.click();
      await expect(play).toBeVisible();
      const frozen = await part(selector);
      await page.waitForTimeout(160);
      expect(await part(selector)).toBe(frozen);
    }
    await play.click();
    await page.evaluate(() => {
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
    });
    await expect(shelf.locator('.tool-graphic')).not.toBeInViewport();
    await page.waitForTimeout(120);
    const hidden = await part('[data-penlight]');
    await page.waitForTimeout(180);
    expect(await part('[data-penlight]')).toBe(hidden);
  });

  test('keeps illustrations static and chart controls usable with reduced motion', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/#tools');
    const chart = page.locator('.library-chart');
    await chart.getByRole('button', { name: 'Clicks', exact: true }).click();
    await expect(chart.locator('.library-chart__series')).toHaveCSS('animation-name', 'none');
    await page.locator('#choose-visibility').click();
    await expect(page.locator('.tool-graphic')).toBeVisible();
    await expect(page.locator('.tool-shelf .motion-toggle')).toHaveCount(0);
    const dot = page.locator('.tool-graphic [data-thought-dot]').first();
    const fixed = await dot.getAttribute('transform');
    await page.waitForTimeout(180);
    expect(await dot.getAttribute('transform')).toBe(fixed);
  });
});

test.describe('sample export on the overview', () => {
  test.use({ timezoneId: 'UTC' });

  test('keeps both periods current while the page stays open', async ({ page }) => {
    await page.clock.install({ time: new Date('2026-11-30T23:59:00Z') });
    await page.goto('/');
    const period = (label: string) =>
      page.locator('.showcase .evidence__item', { hasText: label }).locator('dd');
    // Like Search Console's own data, the sample ends three days before today.
    await expect(period('Recent period')).toHaveText('Oct 31 – Nov 27, 2026');
    await expect(period('Previous period')).toHaveText('Oct 3 – 30, 2026');

    // Midnight passes with the page open.
    await page.clock.fastForward('02:00');
    await expect(period('Recent period')).toHaveText('Nov 1 – 28, 2026');
    await expect(period('Previous period')).toHaveText('Oct 4 – 31, 2026');

    // A device that slept for days, when timers don't run: the date is read again on waking.
    await page.clock.setSystemTime(new Date('2026-12-05T09:00:00Z'));
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await expect(period('Recent period')).toHaveText('Nov 5 – Dec 2, 2026');
    await expect(period('Previous period')).toHaveText('Oct 8 – Nov 4, 2026');
  });
});

test.describe('the cover’s globe', () => {
  /** How much of the cover's canvas is lit, and a fingerprint of what it shows. */
  const picture = (page: Page) =>
    page.locator('.hero canvas.globe').evaluate((canvas: HTMLCanvasElement) => {
      const data = canvas.getContext('2d')?.getImageData(0, 0, canvas.width, canvas.height).data;
      let lit = 0;
      let print = 0;
      for (let i = 3; i < (data?.length ?? 0); i += 4) {
        const alpha = data?.[i] ?? 0;
        if (alpha > 0) lit++;
        print = (print * 31 + alpha + (data?.[i - 1] ?? 0)) % 1_000_000_007;
      }
      return { lit, print };
    });

  test('appears, moves slowly and stops at a press', async ({ page }) => {
    await page.clock.install();
    await page.goto('/');
    await expect(page.locator('.hero canvas.globe')).toBeVisible();
    await page.clock.runFor(4000);
    await expect.poll(async () => (await picture(page)).lit).toBeGreaterThan(10_000);
    const drawn = await picture(page);
    await page.clock.runFor(1500);
    expect((await picture(page)).print).not.toBe(drawn.print);

    await page.getByRole('button', { name: 'Pause globe animation' }).click();
    const play = page.getByRole('button', { name: 'Play globe animation' });
    await expect(play).toBeVisible();
    await page.clock.runFor(100);
    const paused = await picture(page);
    await page.clock.runFor(3000);
    expect((await picture(page)).print).toBe(paused.print);
    await expectAccessible(page);

    await play.click();
    await expect(page.getByRole('button', { name: 'Pause globe animation' })).toBeVisible();
    await page.clock.runFor(1000);
    expect((await picture(page)).print).not.toBe(paused.print);
  });

  test('stay still, with nothing to pause, for anyone who asks for less motion', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.clock.install();
    await page.goto('/');
    await expect(page.locator('.hero canvas.globe')).toBeVisible();
    await expect.poll(async () => (await picture(page)).lit).toBeGreaterThan(10_000);
    const still = await picture(page);
    await page.clock.runFor(3000);
    expect((await picture(page)).print).toBe(still.print);
    await expect(page.getByRole('button', { name: /globe animation/ })).toHaveCount(0);
  });

  test('can hide just the illustrative routes on a still Earth', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('.globe[data-ready=true]')).toBeVisible();
    const toggle = page.getByRole('button', { name: 'Illustrative routes on Earth' });
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    const mapped = await picture(page);
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await expect.poll(async () => (await picture(page)).print).not.toBe(mapped.print);
    await toggle.press('Space');
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(async () => (await picture(page)).print).toBe(mapped.print);
    await expect(page.getByRole('button', { name: /globe animation/ })).toHaveCount(0);
  });

  test('turns the globe and updates its slider on horizontal drag', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('.globe[data-ready=true]')).toBeVisible();
    const surface = page.locator('.globe-drag');
    await surface.scrollIntoViewIfNeeded();
    const bounds = await surface.boundingBox();
    if (!bounds) throw new Error('Missing globe drag surface');
    const slider = page.locator('.globe-turn');
    await expect(slider).toHaveValue('0');
    const start = await picture(page);
    const x = bounds.x + bounds.width / 2;
    const y = bounds.y + bounds.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + bounds.width / 4, y, { steps: 6 });
    await page.mouse.up();
    expect(Number(await slider.inputValue())).toBeGreaterThan(0);
    await expect.poll(async () => (await picture(page)).print).not.toBe(start.print);
  });

  test('turns by keyboard without starting motion when less motion is requested', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.clock.install();
    await page.goto('/');
    await expect(page.locator('.hero canvas.globe')).toHaveAttribute('data-ready', 'true');
    const turn = page.getByRole('slider', { name: 'Rotate Earth', exact: true });
    await expect(turn).toHaveValue('0');
    const start = await picture(page);
    await turn.press('ArrowRight');
    await expect(turn).not.toHaveValue('0');
    await expect.poll(async () => (await picture(page)).print).not.toBe(start.print);
    const turned = await picture(page);
    await page.clock.runFor(1000);
    expect(await picture(page)).toEqual(turned);

    await turn.press('ArrowLeft');
    await expect(turn).toHaveValue('0');
    await expect.poll(() => picture(page)).toEqual(start);
  });
});

// Read a thumbnail, so checking for movement stays cheap on high-density screens.
const canvasFingerprint = (page: Page, selector: string) =>
  page.locator(selector).evaluate((canvas: HTMLCanvasElement) => {
    const thumbnail = document.createElement('canvas');
    thumbnail.width = 96;
    thumbnail.height = 40;
    const context = thumbnail.getContext('2d');
    if (!context || !canvas.width || !canvas.height) return 0;
    context.drawImage(canvas, 0, 0, thumbnail.width, thumbnail.height);
    const pixels = context.getImageData(0, 0, thumbnail.width, thumbnail.height).data;
    let hash = 0;
    for (const channel of pixels) hash = (Math.imul(hash, 31) + channel) >>> 0;
    return hash;
  });

test.describe('the sample report’s comparison', () => {
  const fingerprint = (page: Page) => canvasFingerprint(page, '.showcase canvas.signal');

  async function viewComparison(page: Page) {
    await page.clock.install();
    await page.goto('/');
    const comparison = page.locator('.showcase canvas.signal');
    await comparison.evaluate((el) => {
      el.scrollIntoView({ block: 'center', behavior: 'instant' });
    });
    await expect(comparison).toBeInViewport();
    await expect.poll(() => fingerprint(page)).not.toBe(0);
  }

  test('presents the same changes as the sample report in text', async ({ page }) => {
    await page.goto('/tr/#showcase');
    const summary = page.locator('.signal-readings');
    await expect(summary.locator('dt')).toHaveText(['Gösterimler', 'Tıklamalar']);
    for (const item of await summary.locator('div').all()) {
      const label = await item.locator('dt').innerText();
      const tile = page.locator('.showcase .tile').filter({ hasText: label });
      const number = await item.locator('dd').innerText();
      await expect(tile.locator('.tile__change')).toContainText(number);
    }
  });

  test('moves in view and responds to its own pause and play controls', async ({ page }) => {
    await viewComparison(page);
    const sample = page.locator('.showcase');
    const drawn = await fingerprint(page);
    await expect.poll(() => fingerprint(page)).not.toBe(drawn);
    await sample.getByRole('button', { name: 'Pause comparison animation' }).click();
    const play = sample.getByRole('button', { name: 'Play comparison animation' });
    await expect(play).toBeVisible();
    await page.clock.runFor(100);
    const paused = await fingerprint(page);
    expect(paused).not.toBe(0);
    await page.clock.runFor(500);
    expect(await fingerprint(page)).toBe(paused);
    await play.click();
    await expect.poll(() => fingerprint(page)).not.toBe(paused);
    await page.evaluate(() => {
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
    });
    await expect(sample.locator('canvas.signal')).not.toBeInViewport();
    await page.clock.runFor(100);
    const hidden = await fingerprint(page);
    await page.clock.runFor(500);
    expect(await fingerprint(page)).toBe(hidden);
  });

  test('stays visible and still when less motion is requested', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await viewComparison(page);
    await expect(page.locator('.showcase .motion-toggle')).toHaveCount(0);
    const still = await fingerprint(page);
    await page.clock.runFor(500);
    expect(await fingerprint(page)).toBe(still);
  });
});

test.describe('the galaxy background', () => {
  async function viewGalaxy(page: Page) {
    await page.goto('/');
    await expect(page.locator('.showcase')).toBeVisible();
    const image = page.locator('.galaxy img');
    await image.scrollIntoViewIfNeeded();
    await expect(image).toBeInViewport();
    await expect
      .poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth))
      .toBeGreaterThan(100);
  }

  test('keeps foreground stars with the galaxy until the image is ready', async ({ page }) => {
    const release = await holdAsset(page, '**/assets/ngc1300-*.webp');
    const art = page.locator('.galaxy');
    try {
      await page.goto('/#galaxy', { waitUntil: 'domcontentloaded' });
      await expect(art).toBeInViewport();
      await expect(art).toHaveAttribute('data-art', 'waiting');
      await expect(art.locator('.galaxy__field')).toHaveCSS('opacity', '0');
      await expect(art.locator('.motion-toggle')).toHaveCount(0);
    } finally {
      release();
    }
    await expect(art).toHaveAttribute('data-art', 'ready');
    await expect(art.locator('.galaxy__field')).toHaveCSS('opacity', '1');
    await expect(art.locator('.motion-toggle')).toBeVisible();
  });

  test('loads the telescope image and responds to pause and play', async ({ page }) => {
    await viewGalaxy(page);
    const scene = page.locator('.galaxy__scene');
    await expect(scene).not.toHaveCSS('animation-name', 'none');
    await expect(scene).toHaveCSS('animation-play-state', 'running');
    await page.getByRole('button', { name: 'Pause galaxy animation' }).click();
    await expect(scene).toHaveCSS('animation-play-state', 'paused');
    await page.getByRole('button', { name: 'Play galaxy animation' }).click();
    await expect(scene).toHaveCSS('animation-play-state', 'running');
  });

  test('keeps the photograph without motion controls when less motion is requested', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await viewGalaxy(page);
    await expect(page.getByRole('button', { name: /galaxy animation/ })).toHaveCount(0);
  });
});

test.describe('the Saturn footer', () => {
  test('opens at the full rings, highlights the Sun once and keeps the privacy link usable', async ({
    page,
  }) => {
    await page.goto('/tr/#saturn');
    const art = page.locator('.saturn');
    await expect(page.locator('footer')).toBeFocused();
    await expect(art).toBeInViewport({ ratio: 0.99 });
    await expect(art).toHaveAttribute('aria-hidden', 'true');
    await expect(art).toHaveAttribute('data-exposure', 'day');
    const backlight = art.locator('.saturn__rings');
    const clouds = art.locator('.saturn__globe img');
    await expect(backlight).toHaveAttribute('loading', 'lazy');
    await expect(clouds).toHaveAttribute('loading', 'lazy');
    await expect(backlight).toHaveJSProperty('naturalWidth', 2766);
    await expect(clouds).toHaveJSProperty('naturalWidth', 2560);
    // Only the daylight photograph should fade. Masking the whole disc exposes
    // a second, brighter outline from the backlit photograph underneath.
    const globe = art.locator('.saturn__globe');
    await expect(globe).toHaveCSS('mask-image', 'none');
    await expect(globe).toHaveCSS('clip-path', /^ellipse\(/);
    const glintRadius = await globe.evaluate((node) => {
      const glint = node.parentElement?.querySelector('.saturn__sun');
      if (!glint) throw new Error('Missing Saturn glint');
      const disc = getComputedStyle(node);
      const sun = getComputedStyle(glint);
      const dx = Number.parseFloat(sun.left) - Number.parseFloat(disc.left);
      const dy = Number.parseFloat(sun.top) - Number.parseFloat(disc.top);
      return Math.hypot(
        (2 * dx) / Number.parseFloat(disc.width),
        (2 * dy) / Number.parseFloat(disc.height),
      );
    });
    expect(Math.abs(glintRadius - 1)).toBeLessThan(0.01);
    const sun = art.locator('.saturn__sun');
    await expect(sun).toHaveCSS('animation-name', 'saturn-light');
    await expect(sun).toHaveCSS('animation-iteration-count', '1');
    await page.locator('.site-footer__privacy').click();
    await expect(page).toHaveURL(/#privacy$/);
    await expect(page.locator('main h1')).toBeFocused();
  });

  test('moves the clouds and rings without a footer control and suspends them off screen', async ({
    page,
  }) => {
    await page.clock.install();
    await page.goto('/#saturn');
    const art = page.locator('.saturn');
    const controls = page.locator('footer .motion-toggle');
    const clouds = () => canvasFingerprint(page, '.saturn__atmosphere');
    const ice = () => canvasFingerprint(page, '.saturn__ice');
    await expect(art).toHaveAttribute('data-moving', 'yes');
    await expect.poll(clouds).not.toBe(0);
    await expect.poll(ice).not.toBe(0);
    const sky = await clouds(),
      band = await ice();
    await expect.poll(clouds).not.toBe(sky);
    await expect.poll(ice).not.toBe(band);
    await expect(controls).toHaveCount(0);
    await page.evaluate(() => {
      window.scrollTo({ top: 0, behavior: 'instant' });
    });
    await expect(art).not.toBeInViewport();
    await expect(art).toHaveAttribute('data-moving', 'no');
    await page.clock.runFor(150);
    const stillSky = await clouds(),
      stillBand = await ice();
    await page.clock.runFor(750);
    expect(await clouds()).toBe(stillSky);
    expect(await ice()).toBe(stillBand);
    await art.scrollIntoViewIfNeeded();
    await expect(art).toHaveAttribute('data-moving', 'yes');
    await expect.poll(clouds).not.toBe(stillSky);
    await expect.poll(ice).not.toBe(stillBand);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(art).toHaveAttribute('data-moving', 'no');
    await expect(art.locator('canvas:visible')).toHaveCount(0);
    await expect(controls).toHaveCount(0);
  });

  test('reserves the final frame while the cloud photo is still loading', async ({ page }) => {
    const release = await holdAsset(page, '**/assets/hubble-saturn-*.jpg');
    const art = page.locator('.saturn');
    try {
      await page.goto('/#saturn', { waitUntil: 'domcontentloaded' });
      await expect(art).toBeInViewport();
      await expect(art.locator('.saturn__rings')).toHaveJSProperty('naturalWidth', 2766);
      await expect(art).toHaveAttribute('data-exposure', 'waiting');
      await expect(art).toHaveCSS('opacity', '0');
      await expect(art).toHaveAttribute('data-moving', 'no');
    } finally {
      release();
    }
    await expect(art).toHaveAttribute('data-exposure', 'day');
    await expect(art).toHaveCSS('opacity', '1');
    await expect(art.locator('.saturn__globe img')).toHaveJSProperty('naturalWidth', 2560);
  });

  test('retains the original Cassini scene if the daylight image cannot be decoded', async ({
    page,
  }) => {
    await page.route('**/assets/hubble-saturn-*.jpg', (route) =>
      route.fulfill({ contentType: 'image/jpeg', body: 'incomplete image' }),
    );
    await page.goto('/#saturn');
    const art = page.locator('.saturn');
    await expect(art).toHaveAttribute('data-exposure', 'night');
    await expect(art.locator('.saturn__rings')).toHaveJSProperty('naturalWidth', 2766);
    await expect(art.locator('.saturn__globe')).toBeHidden();
    await expect(page.locator('footer .motion-toggle')).toHaveCount(0);
    await expect(art.locator('.saturn__portrait')).toHaveCSS('opacity', '1');
  });

  test('fits below the header in landscape and stays still with reduced motion', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 844, height: 390 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/#saturn');
    const art = page.locator('.saturn');
    await expect(page.locator('footer')).toBeFocused();
    await expect(art).toBeInViewport({ ratio: 0.99 });
    await expect(art).toHaveAttribute('data-exposure', 'day');
    await expect(art.locator('.saturn__globe img')).toBeVisible();
    // Check the built CSS. A missing horizontal translation shifts the arc by half its width.
    const offset = await art.locator('.saturn__portrait').evaluate((portrait) => {
      const ring = getComputedStyle(portrait, '::before');
      const center =
        Number.parseFloat(ring.left) +
        Number.parseFloat(ring.width) / 2 +
        new DOMMatrixReadOnly(ring.transform).e;
      const globe = portrait.querySelector('.saturn__globe');
      if (!globe) throw new Error('Missing Saturn globe');
      return Math.abs(center - Number.parseFloat(getComputedStyle(globe).left));
    });
    expect(offset).toBeLessThan(1);
    expect(await art.evaluate((node) => node.getAnimations({ subtree: true }).length)).toBe(0);
    const headerBottom = await page
      .locator('.site-header')
      .evaluate((el) => el.getBoundingClientRect().bottom);
    const wordmarkTop = await page
      .locator('.site-footer__wordmark')
      .evaluate((el) => el.getBoundingClientRect().top);
    expect(wordmarkTop).toBeGreaterThan(headerBottom);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(844);
  });
});

test.describe('Search Console export', () => {
  test('links the daily chart to the selected metric, table and real file import', async ({
    page,
    isMobile,
  }) => {
    await page.goto('/#sample');
    await expect(page.getByRole('heading', { name: 'Sample Search Console report' })).toBeVisible();
    const chart = page.locator('.results .chart');
    const slider = chart.getByRole('slider');
    const day = chart.locator('time');
    await expect(slider).toHaveAccessibleName('Daily clicks');
    await expect(slider).toHaveValue('89');
    const last = await day.innerText();
    if (isMobile) await slider.tap();
    else await slider.click();
    await expect(day).not.toHaveText(last);
    await slider.press('Home');
    await expect(slider).toHaveValue('0');
    const first = await day.innerText();
    await slider.press('ArrowRight');
    await expect(slider).toHaveValue('1');
    await expect(day).not.toHaveText(first);
    await slider.press('End');
    await expect(day).toHaveText(last);
    const impressions = page.getByRole('radio', { name: 'Impressions' });
    await impressions.check();
    await expect(impressions).toBeChecked();
    await expect(slider).toHaveAccessibleName('Daily impressions');
    await expect(slider).toHaveAttribute('aria-valuetext', /Daily impressions.+7-day average/);
    await slider.press('End');
    const values = await chart.locator('.chart__readings bdi').allInnerTexts();
    await chart.locator('summary').click();
    const rows = chart.locator('tbody tr');
    await expect(rows).toHaveCount(90);
    await expect(rows.last().locator('td')).toHaveText([last, ...values]);
    await page.getByRole('button', { name: 'Open my own files' }).click();
    await expect(page).toHaveURL(/#search-console$/);
    await expect(page.locator('.import-panel')).toBeVisible();
    await expect(chart).toHaveCount(0);
  });

  test('says what to do, in order, before anything is chosen', async ({ page }) => {
    await page.goto('/#/search-console');
    const steps = page.locator('.steps > li');
    await expect(steps).toHaveCount(3);
    // The first step opens Search Console's report itself, in a new tab, sending no referrer.
    const report = steps.first().getByRole('link', {
      name: 'Open the Performance report in Google Search Console. (opens in a new tab)',
    });
    await expect(report).toHaveAttribute(
      'href',
      'https://search.google.com/search-console/performance/search-analytics',
    );
    await expect(report).toHaveAttribute('target', '_blank');
    await expect(report).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(steps.nth(2)).toHaveText('Open that ZIP file here.');
    await expect(page.locator('input[type=file]')).toHaveAccessibleName('Choose the file');
    await expectAccessible(page);
  });

  test('tells the sample export’s story and stays accessible', async ({ page }) => {
    await page.goto('/#/search-console');
    await page.getByRole('button', { name: 'Try sample data' }).click();
    const results = page.getByRole('heading', { name: 'What happened' });
    await expect(results).toBeFocused();
    await expect(page.locator('.headline')).toContainText(
      'Your pages appeared in search more often, but clicks stayed about the same.',
    );
    await expect(page.getByRole('figure')).toContainText('Clicks per day');
    await page.getByRole('radio', { name: 'Impressions' }).check();
    await expect(page.getByRole('figure')).toContainText('Impressions per day');
    await expectAccessible(page);
  });

  test('reads a CSV file the person chooses', async ({ page }) => {
    await page.goto('/#/search-console');
    const csv = [
      'Top queries,Clicks,Impressions,CTR,Position',
      'trail running shoes,120,2400,5%,3.2',
      'hiking boots,15,900,1.67%,12.4',
    ].join('\n');
    await page.locator('input[type=file]').setInputFiles({
      name: 'Queries.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from(csv),
    });
    await expect(page.getByRole('heading', { name: 'Top searches (queries)' })).toBeVisible();
    await expect(page.getByRole('table', { name: 'Top searches (queries)' })).toContainText(
      'trail running shoes',
    );
    await expect(
      page.getByText('This export has no daily data, so trends can’t be shown.'),
    ).toBeVisible();
  });

  test('explains files it cannot read', async ({ page }) => {
    await page.goto('/#/search-console');
    await page.locator('input[type=file]').setInputFiles({
      name: 'products.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from('sku,price\nA1,9.99\n'),
    });
    await expect(page.getByRole('heading', { name: 'We couldn’t read these files' })).toBeFocused();
    await expect(
      page.getByText('This file doesn’t look like a Search Console performance export.'),
    ).toBeVisible();
  });
});

test.describe('page review', () => {
  test('reviews pasted HTML without running it', async ({ page }) => {
    // The parsed copy is inert, and the security policy refuses its inline handler outright;
    // the browser reports that refusal, which is exactly what should happen.
    allowConsole(page, /inline event handler violates the following Content Security Policy/);
    await page.goto('/#/page-review');
    await page.getByRole('radio', { name: 'Pasted code (HTML)' }).check();
    await page
      .getByLabel('The page’s code (HTML)')
      .fill(
        '<html><head><title>Hi</title><script>window.ran = true</script></head><body><img src="x.png" onerror="window.ran = true"></body></html>',
      );
    await page.getByRole('button', { name: 'Review page' }).click();
    await expect(page.getByRole('heading', { name: 'Results', exact: true })).toBeFocused();
    await expect(page.getByText('The page doesn’t say what language it is in')).toBeVisible();
    // The pasted page's scripts and event handlers never ran.
    expect(await page.evaluate(() => (window as Window & { ran?: boolean }).ran)).toBeUndefined();
    await expectAccessible(page);
  });

  test('explains how to review by address when there is no server', async ({ page }) => {
    await page.goto('/#/page-review');
    await page.getByLabel('Website address').fill('not an address');
    await page.getByRole('button', { name: 'Review page' }).click();
    await expect(page.getByText('Enter a website address, such as example.com.')).toBeVisible();
    await expect(page.getByLabel('Website address')).toHaveAttribute('aria-invalid', 'true');

    await page.getByLabel('Website address').fill('example.com/shop');
    await page.getByRole('button', { name: 'Review page' }).click();
    await expect(page.getByText('This copy can’t download pages')).toBeVisible();
    await page.getByRole('button', { name: 'Paste the HTML instead' }).click();
    await expect(page.getByLabel('The page’s code (HTML)')).toBeFocused();
    await expect(page.getByLabel(/^Page address/)).toHaveValue('https://example.com/shop');
    await expectAccessible(page);
  });

  test('shows what search engines see, and the built-in expert analysis', async ({ page }) => {
    await page.goto('/#/page-review');
    await page.getByRole('button', { name: 'Try a sample page' }).click();
    await expect(page.getByRole('heading', { name: 'What search engines see' })).toBeVisible();
    await expect(page.locator('.serp__title')).not.toBeEmpty();
    // SearchUnveil Analyst writes its plan at once, on the device, with no server or account.
    await expect(page.getByRole('heading', { name: 'Expert analysis' })).toBeVisible();
    await expect(page.locator('.analysis').first().locator('.priority').first()).toBeVisible();
    await expect(page.locator('.analysis__footer').first()).toContainText('SearchUnveil Analyst');
    // The analyst is the only one: no outside model, no key, no account.
    await expect(page.getByText(/Fable|Claude|API key/)).toHaveCount(0);
    await expectAccessible(page);
  });
});

const FETCHED_PAGE =
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Shoes</title>' +
  '<meta name="viewport" content="width=device-width"></head><body><h1>Shoes</h1></body></html>';

test.describe('server version', () => {
  test.use({ baseURL: 'http://localhost:4174' });

  test.beforeEach(async ({ page }) => {
    await page.route('**/api/health', (route) => route.fulfill({ json: { fetch: true } }));
  });

  test('keeps a URL with an access token out of page review requests', async ({ page }) => {
    let sent = 0;
    await page.route('**/api/page', async (route) => {
      sent++;
      await route.abort();
    });
    await page.goto('/#/page-review');
    const address = page.getByLabel('Website address');
    await address.fill('https://example.com/?token=example');
    await page.getByRole('button', { name: 'Review page' }).click();
    await expect(address).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('.field-error')).toContainText('Nothing was sent');
    expect(sent).toBe(0);
  });

  test('reviews a site by its address and writes the plan, with no API key', async ({ page }) => {
    const requests: unknown[] = [];
    await page.route('**/api/page', async (route) => {
      requests.push(route.request().postDataJSON());
      await route.fulfill({
        json: {
          html: FETCHED_PAGE,
          http: {
            requestedUrl: 'https://example.com/',
            finalUrl: 'https://www.example.com/',
            status: 200,
            redirects: [{ url: 'https://example.com/', status: 301 }],
            elapsedMs: 420,
            bytes: 2048,
            contentType: 'text/html; charset=utf-8',
            contentEncoding: 'br',
            xRobotsTag: 'noindex',
            hsts: true,
            robotsTxt: { found: true, allowsPage: true, rule: null, sitemaps: [] },
          },
        },
      });
    });
    await page.goto('/#/page-review');
    await page.getByLabel('Website address').fill('example.com');
    await page.getByRole('button', { name: 'Review page' }).click();
    await expect(page.getByRole('heading', { name: 'Results', exact: true })).toBeFocused();
    expect(requests[0]).toEqual({ address: 'https://example.com/' });
    // Inserted values sit inside direction isolates, so compare the text they contain.
    await expect(page.locator('#page-results + p')).toContainText('https://www.example.com/');
    await expect(
      page.getByText('The server tells search engines not to show the page in results'),
    ).toBeVisible();
    await expect(page.getByRole('heading', { name: 'The server', exact: true })).toBeVisible();

    // The analyst's plan puts the header that hides the page first.
    const plan = page.locator('.analysis').first();
    await expect(plan.locator('.priority__title').first()).toHaveText(
      'Stop the server from hiding the page from search',
    );
    await expect(page.getByText(/Fable|Claude|API key/)).toHaveCount(0);
    expect(requests).toHaveLength(1);
    await expectAccessible(page);
  });

  test('reviews the address a link brings from a copy without a server', async ({ page }) => {
    const requests: unknown[] = [];
    await page.route('**/api/page', async (route) => {
      requests.push(route.request().postDataJSON());
      await route.fulfill({
        json: {
          html: FETCHED_PAGE,
          http: {
            requestedUrl: 'https://example.com/shop',
            finalUrl: 'https://example.com/shop',
            status: 200,
            redirects: [],
            elapsedMs: 120,
            bytes: 1024,
            contentType: 'text/html; charset=utf-8',
            contentEncoding: null,
            xRobotsTag: null,
            hsts: true,
            robotsTxt: { found: true, allowsPage: true, rule: null, sitemaps: [] },
          },
        },
      });
    });
    await page.goto(`/?address=${encodeURIComponent('https://example.com/shop')}#/page-review`);
    await expect(page.getByRole('heading', { name: 'Results', exact: true })).toBeFocused();
    expect(requests).toEqual([{ address: 'https://example.com/shop' }]);
    await expect(page.getByLabel('Website address')).toHaveValue('https://example.com/shop');
    // Taken once: reloading the page doesn't review it again.
    expect(new URL(page.url()).searchParams.has('address')).toBe(false);
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(requests).toHaveLength(1);
  });

  test('says why a page could not be fetched', async ({ page }) => {
    // The browser reports the failed request itself; that report is expected here.
    allowConsole(page, /status of 502/);
    await page.route('**/api/page', (route) =>
      route.fulfill({ status: 502, json: { error: 'unreachable' } }),
    );
    await page.goto('/#/page-review');
    await page.getByLabel('Website address').fill('example.com');
    await page.getByRole('button', { name: 'Review page' }).click();
    await expect(page.getByRole('main').getByText('The website didn’t answer.')).toBeVisible();
  });

  test('connects only to its own server', async ({ page }) => {
    await page.goto('/#/privacy');
    await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveAttribute(
      'content',
      /connect-src 'self'/,
    );
    await expect(page.getByText('lets it connect only to its own server')).toBeVisible();
  });
});

const LICENSE_KEY = 'su_test_0123456789abcdef';

/** An engine as the server lists it: the AI, its model, the levels it answers at. */
const engine = (
  id: string,
  label: string,
  model: string,
  levels: readonly string[],
  standard: boolean,
) => ({
  id,
  label,
  family: label.toLowerCase(),
  model,
  pricePerCall: null,
  levels,
  default: standard,
});

const VISIBILITY_ENGINES = [
  engine('perplexity-sonar', 'Perplexity', 'perplexity/sonar', ['full'], true),
  engine('perplexity-sonar-pro', 'Perplexity', 'perplexity/sonar-pro', ['full'], false),
  engine('claude-haiku-5.5', 'Claude', 'anthropic/claude-haiku-5.5', ['basic', 'full'], true),
  engine('claude-sonnet-5.5', 'Claude', 'anthropic/claude-sonnet-5.5', ['basic', 'full'], false),
];

const STARTER_QUOTA = {
  subscription: { kind: 'plan', plan: 'starter' },
  paused: false,
  full: {
    limit: 25,
    used: 0,
    remaining: 25,
    today: { limit: 10, used: 0, remaining: 10 },
    included: true,
    open: true,
    trialEnds: null,
  },
  basic: {
    limit: 25,
    used: 0,
    remaining: 25,
    today: { limit: 10, used: 0, remaining: 10 },
    included: true,
    open: true,
    trialEnds: null,
  },
};

const TRIAL_ENDS = '2026-12-12T10:00:00.000Z';
const TRIAL_QUOTA = {
  subscription: { kind: 'trial', startedAt: '2026-11-28T10:00:00.000Z' },
  paused: false,
  full: {
    limit: 1,
    used: 0,
    remaining: 1,
    today: null,
    included: true,
    open: true,
    trialEnds: TRIAL_ENDS,
  },
  basic: {
    limit: 0,
    used: 0,
    remaining: 0,
    today: null,
    included: false,
    open: true,
    trialEnds: TRIAL_ENDS,
  },
};

const VISIBILITY_PLAN: VisibilityPlan = {
  brand: { site: 'ornekspor.com', name: 'Örnek Spor' },
  competitors: [],
  questions: ['best running shoes', 'running shoes for beginners'],
  engines: ['perplexity-sonar', 'claude-haiku-5.5'],
  repeats: 1,
  country: 'US',
  language: 'en',
};

/** Perplexity cites the site and Claude names the brand for the first question; then nothing. */
function visibilityRecord(
  options: { readonly stoppedAfter?: number; readonly startedAt?: string } = {},
) {
  const { stoppedAfter, startedAt = '2026-11-28T10:00:00.000Z' } = options;
  const answered: RecordedAnswer[] = [
    {
      question: 0,
      engine: 'perplexity-sonar',
      attempt: 1,
      answer: { ok: true, text: 'Try these.', sources: ['https://www.ornekspor.com/shoes'] },
    },
    {
      question: 0,
      engine: 'claude-haiku-5.5',
      attempt: 1,
      answer: { ok: true, text: 'Örnek Spor is popular.', sources: [] },
    },
    {
      question: 1,
      engine: 'perplexity-sonar',
      attempt: 1,
      answer: { ok: true, text: 'See a store.', sources: ['https://shop.example/'] },
    },
    {
      question: 1,
      engine: 'claude-haiku-5.5',
      attempt: 1,
      answer: { ok: true, text: 'Several brands.', sources: [] },
    },
  ];
  const answers = answered.map((entry, index): RecordedAnswer =>
    stoppedAfter !== undefined && index >= stoppedAfter
      ? { ...entry, answer: { ok: false, failure: 'stopped' } }
      : entry,
  );
  return createVisibilityRecord({
    plan: VISIBILITY_PLAN,
    provider: {
      id: 'searchunveil',
      label: 'SearchUnveil',
      currency: 'USD',
      chargesFailedCalls: false,
    },
    engines: VISIBILITY_ENGINES.filter((engine) => VISIBILITY_PLAN.engines.includes(engine.id)),
    answers,
    startedAt,
    finishedAt: startedAt.replace(':00:00.000Z', ':01:00.000Z'),
  });
}

const ESTIMATE = {
  estimate: { counted: 2, enough: true },
  notice: [
    { key: 'visibility.quota.uses', params: { questions: 2 } },
    { key: 'visibility.quota.remaining', params: { remaining: 25 } },
  ],
  paused: false,
  dailyLimit: null,
};

interface VisibilityApi {
  /** Each request to the API: its endpoint, its key and its body. */
  readonly calls: { path: string; authorization: string | null; body: unknown }[];
}

/** Stands in for the server's AI visibility API; nothing reaches an AI. */
async function visibilityApi(
  page: Page,
  options: {
    readonly quota?: unknown;
    readonly status?: number;
    /** The check's reply, or a promise of it, such as one that waits for a stop. */
    readonly check?: () => unknown;
  } = {},
): Promise<VisibilityApi> {
  const api: VisibilityApi = { calls: [] };
  await page.route('**/api/visibility/*', async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname.replace('/api/visibility/', '');
    api.calls.push({
      path,
      authorization: (await request.headerValue('authorization')) ?? null,
      body: request.postData() === null ? null : (request.postDataJSON() as unknown),
    });
    if (options.status !== undefined) {
      await route.fulfill({ status: options.status, json: { error: 'unauthorized' } });
      return;
    }
    const replies: Record<string, () => unknown> = {
      quota: () => options.quota ?? STARTER_QUOTA,
      engines: () => ({ engines: VISIBILITY_ENGINES }),
      estimate: () => ESTIMATE,
      check: options.check ?? (() => ({ record: visibilityRecord(), counted: 2, remaining: 23 })),
      stop: () => ({ stopped: 1 }),
    };
    const reply = replies[path];
    await route.fulfill(
      reply === undefined ? { status: 404, json: { error: 'not-found' } } : { json: await reply() },
    );
  });
  return api;
}

async function enterLicenseKey(page: Page, remember = false): Promise<void> {
  await page.goto('/#/visibility');
  const rememberKey = page.getByLabel('Remember it on this device');
  await expect(rememberKey).not.toBeChecked();
  if (remember) await rememberKey.check();
  await page.getByLabel('License key').fill(LICENSE_KEY);
  await page.getByRole('button', { name: 'Use this key' }).click();
}

async function askTwoQuestions(page: Page): Promise<void> {
  await page.getByLabel('Your site').fill('ornekspor.com');
  await page.getByLabel(/Your brand’s name/).fill('Örnek Spor');
  await page
    .getByLabel('Questions', { exact: true })
    .fill('best running shoes\nrunning shoes for beginners');
  await page.getByRole('button', { name: 'See how many questions it uses' }).click();
}

test.describe('AI visibility', () => {
  test('switches assistants and compares the example without sending any questions', async ({
    page,
  }) => {
    const api: string[] = [];
    page.on('request', (request) => {
      if (request.url().includes('/api/visibility/')) api.push(request.url());
    });
    await page.goto('/tr/#visibility');
    const demo = page.locator('.citation-demo');
    const tab = (name: string) => demo.getByRole('tab', { name, exact: true });
    const panel = demo.getByRole('tabpanel');
    await expect(tab('ChatGPT')).toHaveAttribute('aria-selected', 'true');
    await expect(panel).toHaveAccessibleName('ChatGPT');
    await expect(panel.locator('[data-metric="visible"] .is-filled')).toHaveCount(8);
    await expect(panel.locator('[data-metric="citations"] .is-filled')).toHaveCount(5);
    await tab('Claude').click();
    await expect(panel).toContainText('example.com/about');
    await tab('Claude').press('ArrowRight');
    await expect(tab('Gemini')).toBeFocused();
    await expect(panel).toContainText('example.com/blog');
    await tab('Gemini').press('End');
    await expect(panel).toHaveAccessibleName('Perplexity');
    await expect(panel.locator('[data-metric="citations"] .is-filled')).toHaveCount(7);
    await tab('Perplexity').press('ArrowRight');
    await expect(tab('ChatGPT')).toBeFocused();
    await demo.locator('summary').click();
    await expect(demo.getByRole('table').locator('tbody tr')).toHaveCount(4);
    await expect(demo).toContainText('Veriler temsilidir');
    await expectAccessible(page);
    await demo.getByRole('button', { name: 'Planları incele' }).click();
    await expect(page.locator('.visibility-plans h2')).toBeFocused();
    expect(api).toEqual([]);
  });

  test('offers live search and a local check alongside the plans', async ({ page }) => {
    await page.goto('/#/visibility');
    await expect(page.getByRole('heading', { level: 1, name: 'AI visibility' })).toBeVisible();
    await expect(page.locator('.visibility-intro .ai-status')).toContainText(
      'Search the web with Exa',
    );
    await expect(page.getByRole('link', { name: 'Live AI search' })).toHaveAttribute(
      'href',
      './live/?lang=en',
    );
    await expect(page.getByRole('link', { name: 'Try the AI answer check' })).toHaveAttribute(
      'href',
      /#ai-check$/,
    );
    await expect(page.getByLabel('License key')).toHaveCount(0);
    const plans = page.getByRole('table', { name: 'Plans' });
    await expect(plans.getByRole('columnheader', { name: 'Unlimited' })).toBeVisible();
    await expect(plans.getByRole('cell', { name: 'No limit' }).first()).toBeVisible();
    await expectAccessible(page);
  });
});

test.describe('live AI search', () => {
  const endpoint = 'https://mcp.exa.ai/mcp';
  // No external network in CI. Exercise the same SSE frame and CORS policy as the live tool.
  const headers = { 'Access-Control-Allow-Origin': '*' };
  const answer = 'Örnek Spor mağazası kamp çadırı satıyor.';
  const message = JSON.stringify({
    jsonrpc: '2.0',
    id: 1,
    result: {
      content: [
        {
          type: 'text',
          text: `Title: Çadır seçimi\nURL: https://shop.example.com/guide?utm_source=test\nHighlights:\n${answer}\n\nTitle: <img src=x onerror=alert(1)>\nURL: https://another.example/post\nHighlights:\nKamp çadırı seçerken mevsimi dikkate alın.`,
        },
      ],
    },
  });
  const response = {
    status: 200,
    headers,
    contentType: 'text/event-stream',
    body: `event: message\ndata: ${message}\n\n`,
  };
  test('opens with a text heading and stays dark when the system colors change', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 394, height: 659 });
    await page.emulateMedia({ colorScheme: 'light' });
    await page.addInitScript(() => {
      localStorage.setItem('searchunveil:v1:theme', 'light');
    });
    const images: string[] = [];
    page.on('request', (request) => {
      if (request.resourceType() === 'image' && !request.url().endsWith('/favicon.svg')) {
        images.push(request.url());
      }
    });
    await page.goto('/live/?lang=tr');
    const question = page.locator('#question');
    await question.fill('Satürn');
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    const before = await question.boundingBox();
    await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark');
    await expect(page.locator('.live-heading > h1:first-child')).toBeVisible();
    await expect(
      page.locator('.live-heading img, .live-heading svg, .live-heading canvas'),
    ).toHaveCount(0);
    await expect(page.locator('.live-submit button')).toBeInViewport({ ratio: 1 });
    await expect(page.locator('.live-theme')).toHaveCount(0);
    await page.emulateMedia({ colorScheme: 'dark' });
    await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark');
    await expect(question).toHaveValue('Satürn');
    expect(await question.boundingBox()).toEqual(before);
    expect(images).toEqual([]);
    await expectAccessible(page);
  });

  test('explains the transfer before submit and keeps apparent personal data local', async ({
    page,
  }) => {
    let sent = 0;
    await page.route(endpoint, async (route) => {
      sent++;
      await route.fulfill(response);
    });
    await page.goto('/live/?lang=tr');
    const privacy = page.locator('.live-privacy');
    await expect(privacy).toContainText('IP');
    await expect(privacy).toContainText('eğitim');
    await expect(privacy.locator('a')).toHaveAttribute('href', '../tr/#privacy');
    const question = page.locator('#question');
    await expect(question).toHaveAttribute('aria-describedby', 'live-privacy');
    await question.fill('demo@example.org');
    await question.press('Enter');
    await expect(page.locator('#live-error')).toContainText('Gönderilmedi');
    await expect(question).toHaveValue('demo@example.org');
    await expect(question).toHaveAttribute('aria-invalid', 'true');
    await expect(question).toBeFocused();
    await expect(page.locator('.live-submit button')).toBeEnabled();
    await expectAccessible(page);
    expect(sent).toBe(0);
    await question.fill('Kamp için çadır seçimi');
    await expect(page.locator('#live-error')).toHaveCount(0);
    await page.locator('.live-submit button').click();
    await expect(page.locator('.live-output')).toBeVisible();
    expect(sent).toBe(1);
  });

  test('returns to the cover and accepts an immediate navigation before hydration', async ({
    page,
  }) => {
    await page.goto('/tr/');
    const link = page.locator('.cover-search');
    await expect(link).toHaveAttribute('href', '../live/?lang=tr#home');
    await link.click();
    await expect(page).toHaveURL(/\/live\/\?lang=tr#home$/);
    await page.locator('.live-back').click();
    await expect(link).toBeVisible();
    await expect(page).toHaveURL(/\/tr\/#home$/);
    await page.goto('/tr/#visibility');
    await expect(page.locator('.visibility-intro .live-link')).toBeVisible();
  });

  test('opens from quick start, searches once and checks the brand locally', async ({ page }) => {
    const calls: string[] = [];
    const foreign: string[] = [];
    await page.route(endpoint, async (route) => {
      calls.push(route.request().postData() ?? '');
      await route.fulfill(response);
    });
    page.on('request', (r) => {
      if (
        r.url() !== endpoint &&
        new URL(r.url()).origin !== new URL(page.url()).origin &&
        r.resourceType() !== 'document'
      )
        foreign.push(r.url());
    });
    await page.goto('/tr/#setup');
    const button = page.getByRole('dialog').getByRole('link', { name: 'Canlı yapay zekâ araması' });
    await expect(button).toHaveAttribute('href', '../live/?lang=tr#setup');
    await button.click();
    await expect(page).toHaveURL(/\/live\/\?lang=tr#setup$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'tr');
    await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveAttribute(
      'content',
      /connect-src https:\/\/mcp\.exa\.ai\/mcp;/,
    );
    await expect(
      page.locator('input[type=password],.site-main,script[src*="overview-"]'),
    ).toHaveCount(0);
    const q = page.locator('#question');
    await page.locator('.live-options summary').click();
    const fields = page.locator('.live-fields input');
    await fields.first().fill('example.com');
    await fields.last().fill('Örnek Spor');
    await q.fill('Kamp çadırı nereden alınır?');
    expect(calls).toEqual([]);
    await q.press('Enter');
    await expect(page.locator('.live-output')).toBeFocused();
    await expect(page.locator('.live-answer blockquote')).toHaveText(answer);
    await expect(page.locator('.live-citation')).toHaveAttribute(
      'href',
      'https://shop.example.com/guide',
    );
    await expect(page.locator('.live-citation')).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(page.locator('.live-stats dd')).toHaveText(['1 / 2', '1 / 2']);
    await expect(page.locator('.live-sources li')).toHaveCount(2);
    await expect(page.locator('.live-sources img')).toHaveCount(0);
    await expect(page.locator('.live-source h3').last()).toHaveText('<img src=x onerror=alert(1)>');
    await expectAccessible(page);
    await fields.first().fill('no-match.example');
    await fields.first().press('Enter');
    await fields.last().fill('Local value');
    await fields.last().press('Enter');
    await expect(page.locator('.live-shell')).toHaveAttribute('data-busy', 'false');
    await expect(page.locator('.live-stats dd')).toHaveText(['0 / 2', '0 / 2']);
    expect(calls).toHaveLength(1);
    expect(calls[0]).toContain('Kamp çadırı nereden alınır?');
    expect(calls[0]).not.toMatch(/Örnek Spor|example\.com|Local value/);
    expect(foreign).toEqual([]);
    await q.fill('Başka bir soru');
    await expect(page.locator('.live-output')).toHaveCount(0);
    await page.reload();
    await expect(q).toHaveValue('');
    await expect(fields.first()).toHaveValue('');
    expect(calls).toHaveLength(1);
  });
  test('offers a one-tap search, handles rate limits honestly and lets people retry', async ({
    page,
  }) => {
    allowConsole(page, /status of 429/);
    let count = 0;
    await page.route(endpoint, async (route) => {
      count++;
      await route.fulfill(
        count === 1 ? { status: 429, headers, body: 'Too many requests' } : response,
      );
    });
    await page.goto('/live/?lang=tr');
    await page.locator('.live-example').click();
    await expect(page.getByRole('alert')).toContainText('ücretsiz arama sınırına');
    await expect(page.locator('.live-sources')).toHaveCount(0);
    expect(count).toBe(1);
    await page.locator('.live-submit button').click();
    await expect(page.locator('.live-sources li')).toHaveCount(2);
    await expect(page.getByRole('alert')).toHaveCount(0);
    expect(count).toBe(2);
    await page.locator('.live-tools button').last().click();
    await expect(page.locator('#question')).toBeFocused();
    await expect(page.locator('.live-output')).toHaveCount(0);
    await page.locator('.live-back').click();
    await expect(page).toHaveURL(/\/tr\/#visibility$/);
  });
  test('cancels a pending request and keeps RTL controls usable at 320px', async ({ page }) => {
    let release: () => void = () => undefined;
    const pending = new Promise<void>((resolve) => {
      release = resolve;
    });
    let submits = 0;
    await page.route(endpoint, async (route) => {
      submits++;
      await pending;
      await route.fulfill(response);
    });
    await page.setViewportSize({ width: 320, height: 760 });
    await page.goto('/live/?lang=ar');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.locator('.live-theme')).toHaveCount(0);
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.locator('.live-example').click();
    await expect(page.locator('.live-shell')).toHaveAttribute('data-busy', 'true');
    await expect.poll(() => submits).toBe(1);
    await page.locator('.live-submit button').click();
    release();
    await expect(page.locator('.live-shell')).toHaveAttribute('data-busy', 'false');
    await page.locator('.live-options summary').click();
    await expect(page.locator('.live-output,[role="alert"]')).toHaveCount(0);
    expect(submits).toBe(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      320,
    );
    await expectAccessible(page);
  });
});

test.describe('AI visibility on the server', () => {
  test.use({ baseURL: 'http://localhost:4174' });

  test.beforeEach(async ({ page }) => {
    await page.route('**/api/health', (route) =>
      route.fulfill({ json: { fetch: true, visibility: true } }),
    );
  });

  test('offers local answers without a key when automatic search is unconfigured, and can retry', async ({
    page,
  }) => {
    const calls: string[] = [];
    let available = false;
    page.on('request', (request) => {
      if (request.url().includes('/api/visibility/')) calls.push(request.url());
    });
    await page.route('**/api/health', (route) =>
      route.fulfill({ json: { fetch: true, visibility: available } }),
    );
    await page.goto('/#visibility');
    await expect(page.locator('.ai-connection')).toContainText(
      'The four-assistant comparison is unavailable here',
    );
    await expect(page.getByLabel('License key')).toHaveCount(0);
    await expect(page.locator('.answer-inspector')).toBeVisible();
    await expect(page.locator('.ai-connection a[href="#ai-check"]')).toBeVisible();
    await expect(page.locator('.ai-connection .live-link')).toHaveAttribute(
      'href',
      './live/?lang=en',
    );
    await expectAccessible(page);
    const localAnswer = page.locator('.answer-inspector textarea').last();
    await localAnswer.fill('An unfinished answer');
    available = true;
    await page.getByRole('button', { name: 'Check connection' }).click();
    await expect(page.getByLabel('License key')).toBeVisible();
    await expect(localAnswer).toBeVisible();
    await expect(localAnswer).toHaveValue('An unfinished answer');
    expect(calls).toEqual([]);
  });

  test('asks the AIs only after showing what a check uses, then keeps it', async ({ page }) => {
    const api = await visibilityApi(page);
    await enterLicenseKey(page, true);
    // Inserted values sit inside direction isolates, so compare the text they contain.
    const plan = page.locator('.visibility-account__facts li').first();
    await expect(plan).toContainText('Your plan:');
    await expect(plan).toContainText('Starter');
    await expect(page.getByText('You have 25 questions left this month.')).toBeVisible();
    // Starter's day holds one check of 10 questions, fewer than the month: both are said.
    await expect(
      page.getByText('You can ask 10 more questions today, out of 10 questions a day.'),
    ).toBeVisible();
    // Each AI starts with its standard model, and a plan can choose another.
    await expect(page.getByRole('combobox', { name: /Model for .?Claude/ })).toHaveValue(
      'claude-haiku-5.5',
    );
    await askTwoQuestions(page);
    await expect(page.getByText('This check will use 2 questions.')).toBeVisible();
    expect(api.calls.map((call) => call.path)).not.toContain('check');

    await page.getByRole('button', { name: 'Run the check' }).click();
    await expect(page.getByRole('heading', { name: 'Results', exact: true })).toBeFocused();
    await expect(page.locator('.visibility-headline')).toContainText(
      'appeared in 50% of the answers.',
    );
    const summary = page.locator('.visibility-report .citation-summary');
    await expect(summary.locator('[data-metric="visible"] .is-filled')).toHaveCount(2);
    await expect(summary.locator('[data-metric="citations"] .is-filled')).toHaveCount(1);
    await expect(summary.locator('.citation-result__page bdi')).toHaveText('ornekspor.com/shoes');
    await expect(page.locator('.citation-demo')).toHaveCount(0);
    await expect(page.getByText(/Results are approximate/)).toBeVisible();
    const check = api.calls.find((call) => call.path === 'check');
    expect(check?.authorization).toBe(`Bearer ${LICENSE_KEY}`);
    expect(check?.body).toEqual({
      plan: { ...VISIBILITY_PLAN, engines: ['perplexity-sonar', 'claude-haiku-5.5'] },
      level: 'full',
      agreedQuestions: 2,
    });
    // Starter downloads the check, not the reports of the plans above it.
    await expect(page.getByRole('button', { name: 'Download the check (JSON)' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Download the answers (CSV)' })).toHaveCount(0);
    expect(
      await page.evaluate(() => localStorage.getItem('searchunveil:v1:visibility-records')),
    ).toBeNull();
    await page.getByRole('button', { name: 'Save in this browser' }).click();
    await expect(page.getByText('Saved in this browser.')).toBeVisible();

    await expect(
      page.getByRole('heading', { name: 'Earlier checks on this device' }),
    ).toBeVisible();
    await expectAccessible(page);

    await page.setViewportSize({ width: 320, height: 800 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
    ).toBeLessThanOrEqual(0);

    // The key and the check stay on this device for the next visit.
    await page.reload();
    await expect(plan).toContainText('Starter');
    await expect(page.getByRole('button', { name: 'Show' })).toHaveCount(1);
  });

  test('gives a Pro plan its reports, and follows changes from check to check', async ({
    page,
  }) => {
    const days = ['2026-11-21T10:00:00.000Z', '2026-11-28T10:00:00.000Z'];
    await visibilityApi(page, {
      quota: { ...STARTER_QUOTA, subscription: { kind: 'plan', plan: 'pro' } },
      check: () => ({
        record: visibilityRecord({ startedAt: days.shift() ?? '2026-11-29T10:00:00.000Z' }),
        counted: 2,
        remaining: 73,
      }),
    });
    await enterLicenseKey(page);
    for (let check = 0; check < 2; check++) {
      await askTwoQuestions(page);
      await page.getByRole('button', { name: 'Run the check' }).click();
      await expect(page.getByRole('heading', { name: 'Results', exact: true })).toBeFocused();
      await page.getByRole('button', { name: 'Save in this browser' }).click();
    }
    expect(
      await page.evaluate(() => localStorage.getItem('searchunveil:v1:visibility-key')),
    ).toBeNull();

    const trend = page.getByRole('table', { name: 'Change over time' });
    await expect(trend.getByRole('columnheader')).toHaveText([
      'Brand',
      'Nov 21, 2026',
      'Nov 28, 2026',
    ]);
    await expect(trend.getByRole('row').nth(1)).toContainText('50%');
    await expect(
      page.getByText(/We compare only what every check has in common: 2 questions and/),
    ).toBeVisible();

    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: 'Download the answers (CSV)' }).click(),
    ]);
    expect(download.suggestedFilename()).toBe(
      'searchunveil-visibility-ornekspor.com-2026-11-28.csv',
    );
    const csv = await readFile(await download.path(), 'utf8');
    // The byte order mark, so that spreadsheets read the file as UTF-8.
    expect(
      csv.startsWith('\uFEFFquestion,ai,model,attempt,answered,failure,Örnek Spor,place,sources'),
    ).toBe(true);
    await expect(page.getByRole('button', { name: 'Save as PDF or print' })).toBeVisible();

    // Printed, the page is the report alone: the way to save it as a PDF.
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('.visibility-report')).toBeVisible();
    await expect(page.locator('.visibility-form')).toBeHidden();
    await expect(page.getByRole('button', { name: 'Save as PDF or print' })).toBeHidden();
    await expectAccessible(page);
  });

  test('mentions today’s limit only when it, not the month, stops a check', async ({ page }) => {
    await visibilityApi(page, {
      quota: {
        ...STARTER_QUOTA,
        subscription: { kind: 'plan', plan: 'agency' },
        full: {
          ...STARTER_QUOTA.full,
          limit: 200,
          used: 120,
          remaining: 80,
          today: { limit: 100, used: 95, remaining: 5 },
        },
      },
    });
    await enterLicenseKey(page);
    await expect(page.getByText('You have 80 questions left this month.')).toBeVisible();
    await expect(
      page.getByText('You can ask 5 more questions today, out of 100 questions a day.'),
    ).toBeVisible();
  });

  test('tells a free trial that models can’t be chosen, and basic checks need a plan', async ({
    page,
  }) => {
    await visibilityApi(page, { quota: TRIAL_QUOTA });
    await enterLicenseKey(page);
    await expect(page.locator('.visibility-account__facts li').first()).toContainText('Free trial');
    await expect(page.getByText('You have 1 question left in your free trial.')).toBeVisible();
    await expect(
      page.getByText(/On the free trial, each AI answers with its standard model/),
    ).toBeVisible();
    await expect(page.getByLabel(/^Model for/)).toHaveCount(0);
    await expect(page.getByRole('radio', { name: /Basic check/ })).toBeDisabled();
    await expect(page.getByText('Basic checks aren’t part of the free trial.')).toBeVisible();
    await expectAccessible(page);
  });

  test('stops a check and still shows the answers received', async ({ page }) => {
    const gate: { open: () => void } = { open: () => undefined };
    const stop = new Promise<void>((resolve) => {
      gate.open = resolve;
    });
    const api = await visibilityApi(page, {
      check: async () => {
        await stop;
        return { record: visibilityRecord({ stoppedAfter: 2 }), counted: 1, remaining: 24 };
      },
    });
    await page.route('**/api/visibility/stop', async (route) => {
      gate.open();
      await route.fulfill({ json: { stopped: 1 } });
    });
    await enterLicenseKey(page);
    await askTwoQuestions(page);
    await page.getByRole('button', { name: 'Run the check' }).click();
    await expect(page.getByText('Asking the AIs.')).toBeVisible();
    await page.getByRole('button', { name: 'Stop' }).click();
    await expect(page.getByRole('heading', { name: 'Results', exact: true })).toBeFocused();
    await expect(
      page.getByText('You stopped the check, so these results cover only the answers received'),
    ).toBeVisible();
    expect(api.calls.filter((call) => call.path === 'check')).toHaveLength(1);
  });

  test('blocks personal details before estimating a licensed check', async ({ page }) => {
    const api = await visibilityApi(page);
    await enterLicenseKey(page);
    await page.getByLabel('Your site').fill('example.org');
    await page.getByLabel(/Your brand’s name/).fill('Example');
    const questions = page.getByLabel('Questions', { exact: true });
    await questions.fill('Email demo@example.org');
    await page.getByRole('button', { name: 'See how many questions it uses' }).click();
    await expect(questions).toHaveAttribute('aria-invalid', 'true');
    await expect(questions).toBeFocused();
    expect(api.calls.map((call) => call.path)).not.toContain('estimate');
    expect(
      await page.evaluate(() => localStorage.getItem('searchunveil:v1:visibility-key')),
    ).toBeNull();
  });

  test('points to what makes a check unusable, without asking the server', async ({ page }) => {
    const api = await visibilityApi(page);
    await enterLicenseKey(page);
    await page.getByLabel('Questions', { exact: true }).fill('best running shoes');
    for (const box of await page
      .getByRole('group', { name: 'AIs to ask' })
      .getByRole('checkbox')
      .all()) {
      await box.uncheck();
    }
    await page.getByRole('button', { name: 'See how many questions it uses' }).click();
    const alert = page.getByRole('alert');
    await expect(alert).toContainText('Your site: write its address, such as example.com.');
    await expect(alert).toContainText('AIs to ask: choose at least one.');
    await expect(page.getByLabel('Your site')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByLabel('Your site')).toBeFocused();
    expect(api.calls.map((call) => call.path)).not.toContain('estimate');
    await expectAccessible(page);
  });

  test('says when a free trial has ended, rather than what is left', async ({ page }) => {
    await visibilityApi(page, {
      quota: {
        ...TRIAL_QUOTA,
        full: { ...TRIAL_QUOTA.full, open: false, trialEnds: '2026-11-20T10:00:00.000Z' },
      },
    });
    await enterLicenseKey(page);
    const facts = page.locator('.visibility-account__facts li');
    await expect(facts.nth(1)).toContainText('Your free trial ended on');
    await expect(page.getByText(/left in your free trial/)).toHaveCount(0);
  });

  test('says when a license key isn’t valid, and asks for it again', async ({ page }) => {
    // The browser reports the refused requests itself; that report is expected here.
    allowConsole(page, /status of 401/);
    await visibilityApi(page, { status: 401 });
    await enterLicenseKey(page);
    await expect(
      page.getByText('This license key isn’t valid. Check it, or ask for a new one.'),
    ).toBeVisible();
    await expect(page.getByLabel('License key')).toBeVisible();
  });
});

test.describe('AI mention log', () => {
  test('keeps the date picker inside its row when the label wraps or shares the row', async ({
    page,
  }) => {
    await page.goto('/tr/#mentions');
    const input = page.getByLabel('Yanıt tarihi');
    await input.fill('2025-12-18');
    await page.evaluate(() => document.fonts.ready.then(() => undefined));

    for (const width of [320, 394, 768, 1280]) {
      await page.setViewportSize({ width, height: width === 768 ? 390 : 852 });
      // At larger text sizes the date wraps below the title even in landscape.
      await page.evaluate((largeText) => {
        document.documentElement.style.fontSize = largeText ? '125%' : '';
      }, width === 768);
      await input.blur();
      const restingWidth = await input.evaluate((el) => el.getBoundingClientRect().width);
      // Exercise native controls that add their padding outside the declared width.
      for (const sizing of ['', 'content-box']) {
        await input.evaluate((el, value) => {
          el.style.boxSizing = value;
        }, sizing);
        for (const editing of [false, true]) {
          if (editing) await input.focus();
          else await input.blur();
          const edges = await input.evaluate((el, initialWidth) => {
            const field = el.getBoundingClientRect();
            const slot = el.closest('.mention-date')?.getBoundingClientRect();
            const row = el.closest('.mention-form__heading')?.getBoundingClientRect();
            if (!slot || !row) throw new Error('Missing date row');
            return [
              field.left - slot.left,
              field.right - slot.right,
              field.right - row.right,
              field.width - initialWidth,
            ];
          }, restingWidth);
          for (const offset of edges) expect(Math.abs(offset)).toBeLessThan(1);
        }
      }
    }
  });

  test('keeps the Turkish example separate from a saved answer and its two links', async ({
    page,
  }) => {
    await page.goto('/tr/#mentions');
    await expect(page.locator('.mention-list .mention')).toHaveCount(0);
    await expect(page.getByText('Henüz bir yanıt kaydetmediniz.')).toBeVisible();
    const date = page.getByLabel('Yanıt tarihi');
    await date.fill('2025-12-18');
    await date.blur();
    await expect(page.locator('.mention-date time')).toHaveText('18 Ara 2025');
    await page.locator('.mention-choices').getByRole('button', { name: 'Claude' }).click();
    const source = 'https://example.com/kamp';
    const conversation = 'https://example.org/sohbet';
    await page.getByLabel('Kaynak gösterilen sayfanın adresi').fill(source);
    await page.getByLabel('Sohbetin paylaşım bağlantısı').fill(conversation);
    await page.getByRole('button', { name: 'Kaydet', exact: true }).click();
    const entry = page.locator('.mention-list .mention');
    await expect(entry).toHaveCount(1);
    await expect(entry.locator('time')).toHaveAttribute('datetime', '2025-12-18');
    await expect(entry.locator('strong')).toHaveText('Claude');
    await expect(entry.getByRole('link', { name: source })).toHaveAttribute('href', source);
    await expect(entry.getByRole('link', { name: conversation })).toHaveAttribute(
      'href',
      conversation,
    );
    await expect(entry).not.toContainText('ChatGPT');
  });

  test('selects an assistant in one tap and keeps custom names editable', async ({ page }) => {
    await page.goto('/#mentions');
    const assistant = page.getByLabel('AI assistant');
    const shortcuts = page.locator('.mention-choices');
    for (const name of ['ChatGPT', 'Claude', 'Gemini', 'Perplexity']) {
      const button = shortcuts.getByRole('button', { name, exact: true });
      await button.click();
      await expect(button).toHaveAttribute('aria-pressed', 'true');
      await expect(shortcuts.locator('[aria-pressed="true"]')).toHaveCount(1);
      await expect(assistant).toHaveValue(name);
    }
    await assistant.fill('Other source');
    await expect(shortcuts.locator('[aria-pressed="true"]')).toHaveCount(0);
    await expect(assistant).toHaveValue('Other source');
  });

  test('validates, saves, exports and deletes a mention', async ({ page }) => {
    await page.goto('/#/mentions');
    await page.getByRole('button', { name: 'Save mention' }).click();
    await expect(page.getByLabel('AI assistant')).toBeFocused();
    await expect(page.getByText('This is required.').first()).toBeVisible();

    await page.getByLabel('AI assistant').fill('Perplexity');
    await page.getByLabel('Cited page on your site').fill('https://example.com/shoes');
    await page.getByLabel('What the answer said').fill('Example’s guide compares trail shoes.');
    await page.getByRole('button', { name: 'Save mention' }).click();
    await expect(page.getByRole('list').filter({ hasText: 'Perplexity' })).toBeVisible();
    await expectAccessible(page);

    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download log (JSON)' }).click();
    expect((await download).suggestedFilename()).toMatch(
      /^searchunveil-ai-mentions-\d{4}-\d{2}-\d{2}\.json$/,
    );

    await page.reload();
    await expect(page.getByText('Example’s guide compares trail shoes.')).toBeVisible();

    await page.getByRole('button', { name: 'Delete', exact: true }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Delete' }).click();
    await expect(page.getByText('No mentions recorded yet.')).toBeVisible();
  });
});

test.describe('languages', () => {
  test('switches to Arabic with a right-to-left layout', async ({ page }) => {
    await page.goto('/#/search-console');
    await chooseLanguage(page, 'ar');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
    await page.locator('.panel__aside button').click();
    await expect(page.locator('.headline')).toContainText('ظهرت صفحاتك في البحث أكثر من قبل');
    await expectAccessible(page);
  });

  test('honours a language link, and moves to that language’s address', async ({ page }) => {
    await page.goto('/?lang=tr#/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Web sitenizin nasıl bulunduğunu görün',
    );
    await expect(page).toHaveURL(/\/tr\/#\/$/);
  });

  test('gives each language its own address, and opens the root in the one chosen', async ({
    page,
  }) => {
    await page.goto('/#mentions');
    await chooseLanguage(page, 'de');
    await expect(page).toHaveURL(/\/de\/#mentions$/);
    await expect(page.locator('html')).toHaveAttribute('data-page-locale', 'de');

    await page.goto('/');
    await expect(page).toHaveURL(/\/de\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Sehen Sie, wie Ihre Website gefunden wird',
    );
  });

  test.describe('on a first visit', () => {
    test.use({ locale: 'tr-TR' });

    test('opens the browser’s language, keeping the page asked for', async ({ page }) => {
      await page.goto('/#search-console');
      await expect(page).toHaveURL(/\/tr\/#search-console$/);
      await expect(page.locator('html')).toHaveAttribute('lang', 'tr');
    });
  });
});

test.describe('search engines and AI assistants', () => {
  test('read each language’s overview, and what describes it, before any script runs', async ({
    request,
  }) => {
    const response = await request.get('/tr/');
    expect(response.status()).toBe(200);
    const html = await response.text();
    expect(html).toContain('<html lang="tr" dir="ltr" data-page-locale="tr">');
    expect(html).toContain(
      '<title>SearchUnveil: Siteniz aramada ve yapay zekâda nasıl bulunuyor</title>',
    );
    expect(html).toContain(
      '<link rel="canonical" href="https://searchunveil-seo.onrender.com/tr/" />',
    );
    expect(html).toContain(
      '<link rel="alternate" hreflang="x-default" href="https://searchunveil-seo.onrender.com/" />',
    );
    expect(html).toMatch(/<h1 [^>]*>Web sitenizin nasıl <em>bulunduğunu<\/em> görün<\/h1>/);
    expect(html).toContain('<summary>SearchUnveil nedir?</summary>');
    expect(html).toContain('class="saturn" data-exposure="waiting"');
    expect(html).toContain('class="galaxy" data-art="waiting"');
    expect(html).not.toContain('language.js');

    const json = /<script type="application\/ld\+json">(.*?)<\/script>/s.exec(html)?.[1];
    const data = JSON.parse(json ?? '{}') as { '@graph'?: { '@type': string }[] };
    expect(data['@graph']?.map((node) => node['@type'])).toEqual([
      'Organization',
      'WebSite',
      'WebApplication',
      'WebPage',
      'FAQPage',
    ]);
  });

  test('find robots.txt, the sitemap, llms.txt and each language’s picture', async ({
    request,
  }) => {
    const robots = await (await request.get('/robots.txt')).text();
    expect(robots).toContain('User-agent: *\nAllow: /\nDisallow: /api/');
    expect(robots).toContain('Sitemap: https://searchunveil-seo.onrender.com/sitemap.xml');
    const sitemap = await (await request.get('/sitemap.xml')).text();
    expect(sitemap.match(/<loc>/g)).toHaveLength(7);
    const llms = await (await request.get('/llms.txt')).text();
    expect(llms).toMatch(/^# SearchUnveil\n\n> /);
    for (const locale of ['en', 'es', 'de', 'fr', 'tr', 'zh-CN', 'ar']) {
      const picture = await request.get(`/social/searchunveil-${locale}.jpg`);
      expect(picture.status(), locale).toBe(200);
      expect((await picture.body()).subarray(0, 2)).toEqual(Buffer.from([0xff, 0xd8]));
    }
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('people still read the overview and its answers, in their language', async ({ page }) => {
      await page.goto('/ar/');
      await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(
        'اكتشف كيف يعثر الناس على موقعك',
      );
      await page.locator('.faq summary').first().click();
      await expect(page.locator('.faq__item').first().locator('p')).toBeVisible();
      await expect(page.locator('.noscript')).toBeVisible();
      const galaxy = page.locator('.galaxy img');
      await expect(galaxy).toHaveAttribute('src', /^\.\.\/assets\/ngc1300-[\w-]+\.webp$/);
      await galaxy.scrollIntoViewIfNeeded();
      await expect
        .poll(() => galaxy.evaluate((img: HTMLImageElement) => img.naturalWidth))
        .toBe(2260);
      const saturn = page.locator('.saturn__rings');
      await expect(saturn).toHaveAttribute('src', /^\.\.\/assets\/saturn-[\w-]+\.jpg$/);
      await saturn.scrollIntoViewIfNeeded();
      await expect(saturn).toHaveJSProperty('naturalWidth', 2766);
      const clouds = page.locator('.saturn__globe img');
      await expect(clouds).toHaveAttribute('src', /^\.\.\/assets\/hubble-saturn-[\w-]+\.jpg$/);
      await expect(clouds).toHaveJSProperty('naturalWidth', 2560);
    });
  });

  test('find the overview accessible as it arrives, before the app takes over', async ({
    page,
  }) => {
    // The app's script never loads, so the page stays as it was written at build time.
    allowConsole(page, /Failed to load resource/);
    await page.route('**/assets/index-*.js', (route) => route.abort());
    await page.goto('/ar/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'اكتشف كيف يعثر الناس على موقعك',
    );
    await page.locator('.faq summary').first().click();
    await expectAccessible(page);
  });
});

test.describe('the header', () => {
  test('stays at the top as the page scrolls, and lifts from what passes beneath it', async ({
    page,
  }) => {
    await page.goto('/');
    const header = page.locator('.site-header');
    await expect(header).toHaveAttribute('data-scrolled', 'false');
    await page.evaluate(() => {
      window.scrollTo(0, 1200);
    });
    await expect(header).toHaveAttribute('data-scrolled', 'true');
    expect((await header.boundingBox())?.y).toBe(0);
    // Whatever the page scrolls to, or moves the focus to, comes to rest below it.
    const padding = await page.evaluate(() =>
      Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop),
    );
    expect(padding).toBeGreaterThan((await header.boundingBox())?.height ?? Infinity);
    await page.evaluate(() => {
      window.scrollTo(0, 0);
    });
    await expect(header).toHaveAttribute('data-scrolled', 'false');
  });

  test('never hides the element in focus beneath it', async ({ page }) => {
    await page.goto('/#search-console');
    await page.evaluate(() => {
      window.scrollTo(0, document.body.scrollHeight);
    });
    // Moving the focus back up the page scrolls each element into view: below the header. (The
    // skip link, when it has the focus, shows over the header; past it, the focus leaves the page.)
    for (let step = 0; step < 10; step++) {
      await page.keyboard.press('Shift+Tab');
      const place = await page.evaluate(() => {
        const focused = document.activeElement;
        const header = document.querySelector('.site-header')?.getBoundingClientRect();
        if (
          focused === null ||
          focused === document.body ||
          header === undefined ||
          focused.closest('.site-header, .skip-link') !== null
        ) {
          return null;
        }
        return { top: focused.getBoundingClientRect().top, below: header.bottom };
      });
      if (place !== null)
        expect(place.top, `step ${String(step)}`).toBeGreaterThanOrEqual(place.below);
    }
  });
});

test.describe('the mark', () => {
  test('uses one gold S, gold Search and solid white Unveil at every size', async ({ page }) => {
    await page.goto('/');
    const brand = page.locator('.site-header .brand');
    await expect(brand).toHaveAccessibleName('SearchUnveil Built by Atelance');
    for (const host of ['.site-header', '.principles', '.site-footer__wordmark']) {
      const name = page.locator(host).locator('.brand__name');
      // The footer repeats the attribution immediately above it and is decorative.
      if (host === '.site-footer__wordmark') await expect(name).toHaveAccessibleName('');
      else await expect(name).toHaveAccessibleName('SearchUnveil');
      await expect(name.locator('svg.brand-mark')).toHaveCount(1);
      await expect(name.locator('.brand-mark__threads')).toHaveCSS('stroke', 'rgb(243, 211, 154)');
      await expect(name).toHaveCSS('color', 'rgb(243, 211, 154)');
      const unveil = name.locator('.brand__accent');
      await expect(unveil).toHaveCSS('color', 'rgb(255, 255, 255)');
      await expect(unveil).toHaveCSS('background-image', 'none');
      await expect(unveil).toHaveCSS('-webkit-text-fill-color', 'rgb(255, 255, 255)');
      await expect(name.locator('.visually-hidden')).toHaveCSS('clip-path', 'inset(50%)');
    }
  });

  test('keeps Unveil solid white when higher contrast is requested', async ({ page }) => {
    await page.emulateMedia({ contrast: 'more' });
    await page.goto('/');
    const word = page.locator('.site-header .brand__accent');
    await expect(word).toHaveCSS('background-image', 'none');
    await expect(word).toHaveCSS('-webkit-text-fill-color', 'rgb(255, 255, 255)');
  });

  test('plays when the pointer comes to it, and comes back to rest', async ({ page }) => {
    await page.clock.install();
    await page.goto('/#privacy');
    const brand = page.locator('.site-header .brand');
    const thread = brand.locator('[data-thread]').first();
    // The first play, as the page opens.
    await page.clock.runFor(3000);
    const rest = await thread.getAttribute('d');
    await expect(brand).not.toHaveAttribute('data-playing');

    await brand.hover();
    await page.clock.runFor(900);
    expect(await thread.getAttribute('d')).toBe(rest);
    const light = brand.locator('[data-light]');
    await expect(light).toHaveAttribute('opacity', '1.000');
    const before = await light.getAttribute('cx');
    await page.clock.runFor(160);
    expect(await light.getAttribute('cx')).not.toBe(before);
    await expect(brand).toHaveAttribute('data-playing', '');
    await page.clock.runFor(1500);
    await expect(light).toHaveAttribute('opacity', '0');
    expect(await thread.getAttribute('d')).toBe(rest);
    await expect(brand).not.toHaveAttribute('data-playing');
  });

  test.describe('for anyone who asks for less motion', () => {
    test.use({ reducedMotion: 'reduce' });

    test('stays still', async ({ page }) => {
      await page.clock.install();
      await page.goto('/#privacy');
      const brand = page.locator('.site-header .brand');
      const thread = brand.locator('[data-thread]').first();
      const rest = await thread.getAttribute('d');
      await page.clock.runFor(1000);
      await brand.hover();
      await page.clock.runFor(900);
      expect(await thread.getAttribute('d')).toBe(rest);
      await expect(brand).not.toHaveAttribute('data-playing');
    });
  });
});

test.describe('large files', () => {
  /** A site's backup: three pages and a 30 MB video, larger than any limit the app once had. */
  async function siteArchive(): Promise<Uint8Array> {
    const page = (title: string, description = '') =>
      `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${title}</title>` +
      (description === '' ? '' : `<meta name="description" content="${description}">`) +
      `</head><body><h1>${title}</h1></body></html>`;
    const video = new Uint8Array(30 * 1024 * 1024);
    for (let i = 0; i < video.length; i++) video[i] = (i * 2654435761) >>> 24;
    return createZip([
      { name: 'atelance/index.html', data: page('Atelance, a studio for brands', 'Identity.') },
      { name: 'atelance/about/index.html', data: page('About the Atelance studio team') },
      { name: 'atelance/contact.html', data: page('Contact') },
      { name: 'atelance/media/showreel.mp4', data: video, method: 'stored' },
    ]);
  }

  test('passes a 30 MB site archive from Search Console to a review of every page', async ({
    page,
  }, testInfo) => {
    const file = testInfo.outputPath('atelance-site.zip');
    await writeFile(file, await siteArchive());
    await page.goto('/#search-console');
    await page.locator('input[type="file"]').setInputFiles(file);
    await expect(
      page.getByText(/This ZIP file holds a website \(3 web pages among 4 files\)/),
    ).toBeVisible();

    await page.getByRole('link', { name: 'Review this site’s pages' }).click();
    await expect(page.getByRole('heading', { name: 'Site review', level: 3 })).toBeVisible();
    await expect(page.locator('.site-results > p.muted').first()).toContainText(
      '3 pages reviewed.',
    );
    await expect(page.locator('.site-page')).toHaveCount(3);
    await expect(page.locator('.site-issue').first()).toContainText('On ');

    const first = page.locator('.site-page').first();
    await first.locator('summary').click();
    await expect(first.locator('.finding').first()).toBeVisible();
    await expectAccessible(page);
  });
});

test.describe('inside a host page', () => {
  // Viewers that embed pages, such as artifact previews, wrap them in a skeleton whose own
  // unlayered reset paints body black on white. It must not reach the dark theme's text.
  test('keeps its own ground and text colours under a host reset', async ({ page }) => {
    await page.route('**/host-reset.css', (route) =>
      route.fulfill({
        contentType: 'text/css',
        body: ':root{color-scheme:light}body{margin:0;padding:0;font:14px sans-serif;background:#fff;color:#000}',
      }),
    );
    await page.route(
      (url) => url.pathname === '/',
      async (route) => {
        const response = await route.fetch();
        const html = await response.text();
        await route.fulfill({
          response,
          body: html.replace('<head>', '<head><link rel="stylesheet" href="/host-reset.css" />'),
        });
      },
    );
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    await expect(page.locator('.tool-option, .tool-detail h3').first()).toBeVisible();

    const black = 'rgb(0, 0, 0)';
    await expect(page.locator('body')).not.toHaveCSS('color', black);
    await expect(page.locator('body')).not.toHaveCSS('background-color', 'rgb(255, 255, 255)');
    await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark');
    for (const title of await page.locator('.tool-option, .tool-detail h3').all()) {
      await expect(title).not.toHaveCSS('color', black);
    }
    await expectAccessible(page);
  });
});

test.describe('appearance', () => {
  test('warns when removal is blocked and never reports a false success', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('searchunveil:v1:mentions', '[]');
      // Some privacy settings silently ignore deletion.
      Storage.prototype.removeItem = () => undefined;
    });
    await page.goto('/tr/#privacy');
    const panel = page.locator('.privacy-panel');
    await expect(panel.locator('a[href="https://exa.ai/privacy-policy"]')).toBeVisible();
    await expect(panel.locator('a[href*="kvkk.gov.tr"]')).toHaveCount(2);
    await panel.locator('.button--danger').click();
    await page.getByRole('dialog').locator('.button--danger').click();
    await expect(panel.locator('[role=alert]')).toContainText('doğrulanamadı');
    await expect(panel.locator('[role=status]')).toHaveCount(0);
    expect(await page.evaluate(() => localStorage.getItem('searchunveil:v1:mentions'))).toBe('[]');
    await expectAccessible(page);
  });

  test('keeps only the language selector and clears legacy preferences on request', async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/#privacy');
    await expect(page.locator('.privacy-panel')).toBeVisible();
    await page.evaluate(() => {
      localStorage.setItem('searchunveil:v1:theme', 'light');
      localStorage.setItem('searchunveil:v1:mentions', '[]');
      localStorage.setItem('searchunveil:v1:visibility-key', 'su_test');
      localStorage.setItem('searchunveil:v1:visibility-records', '[]');
      localStorage.setItem('another-app', 'keep');
    });
    await page.reload();
    const menu = page.locator('.menu-button');
    if (await menu.isVisible()) await menu.click();
    await expect(page.locator('.preferences select')).toHaveCount(1);
    await expect(page.locator('.preferences select')).toHaveValue('en');
    await expect(page.locator('select[name="theme"]')).toHaveCount(0);
    await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark');
    await page.keyboard.press('Escape');
    await page.locator('.privacy-panel .button--danger').click();
    await page.getByRole('dialog').locator('.button--danger').click();
    await expect(page.locator('.privacy-panel [role="status"]')).toBeVisible();
    expect(
      await page.evaluate(() =>
        Object.keys(localStorage).filter((key) => key.startsWith('searchunveil:v1:')),
      ),
    ).toEqual([]);
    expect(await page.evaluate(() => localStorage.getItem('another-app'))).toBe('keep');
    await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark');
    await page.reload();
    await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark');
  });
});

test.describe('narrow screens', () => {
  test.use({ viewport: { width: 320, height: 720 }, reducedMotion: 'reduce' });

  test('reopens at the first navigation item after using preferences in landscape', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 667, height: 320 });
    await page.goto('/tr/#privacy');
    await expect(page.locator('.privacy-panel')).toBeVisible();
    const toggle = page.locator('.menu-button');
    const menu = page.locator('.site-menu');
    await toggle.click();
    await menu.locator('.git-link').scrollIntoViewIfNeeded();
    expect(await menu.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
    await toggle.click();
    await toggle.click();
    await expect(menu).toBeVisible();
    await expect(menu).toHaveJSProperty('scrollTop', 0);
    await expect(menu.locator('nav a').first()).toBeInViewport({ ratio: 1 });
  });

  test('fits long answers and file errors inside their cards', async ({ page }) => {
    await page.goto('/#mentions');
    const word = 'SearchUnveil'.repeat(26);
    const form = page.locator('.mention-form');
    await form.locator('input[type="text"]').fill('A'.repeat(80));
    await form.locator('input[type="url"]').first().fill(`https://example.com/${word}`);
    await form.locator('textarea').first().fill(word);
    await form.locator('textarea').last().fill(word);
    await form.locator('button[type="submit"]').click();
    const entry = page.locator('.mention-list .mention');
    await expect(entry).toBeVisible();
    expect(await entry.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
    await entry.getByRole('button', { name: 'Delete', exact: true }).click();
    await page.getByRole('dialog').locator('.button--danger').click();
    await expect(entry).toHaveCount(0);

    await page.goto('/#search-console');
    await page.locator('.dropzone input').setInputFiles({
      name: `${word.slice(0, 120)}.zip`,
      mimeType: 'application/zip',
      buffer: Buffer.alloc(0),
    });
    const files = page.locator('.diagnostics');
    await expect(files).toBeVisible();
    expect(await files.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      320,
    );
  });

  test('keeps the whole option visible over the same touch target after a change', async ({
    page,
  }) => {
    await page.goto('/de/#mentions');
    const picker = page.locator('.wrapping-select');
    const native = picker.locator('select');
    const display = picker.locator('.wrapping-select__value');
    await expect(native).toBeVisible();
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    for (const index of [0, 1, 2, 3]) {
      await native.selectOption({ index });
      await expect(display).toHaveText(await native.locator('option').nth(index).innerText());
      const fits = await picker.evaluate((el) => {
        const target = el.querySelector('select')?.getBoundingClientRect();
        const label = el.querySelector('.wrapping-select__value');
        if (!target || !label) return false;
        const box = label.getBoundingClientRect();
        return (
          label.scrollWidth <= label.clientWidth + 1 &&
          Math.abs(target.width - box.width) < 1 &&
          Math.abs(target.height - box.height) < 1 &&
          target.left >= 0 &&
          target.right <= window.innerWidth
        );
      });
      expect(fits).toBe(true);
    }
    await page.goto('/de/#compare');
    await native.selectOption('1');
    await expect(display.locator('bdi')).toHaveText('example.com');
    await expect(display.locator('.wrapping-select__detail')).not.toBeEmpty();
    expect(await picker.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  });

  test('gives each end of the chart space and keeps the rate together at larger text sizes', async ({
    page,
  }) => {
    await page.goto('/tr/#sample');
    await page.locator('.click-scenario summary').click();
    await page.evaluate(async () => {
      document.documentElement.style.fontSize = '125%';
      await document.fonts.ready;
    });
    const rate = page.locator('.click-scenario strong');
    await expect(rate).toBeVisible();
    expect(
      await rate.evaluate((el) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        return range.getClientRects().length;
      }),
    ).toBe(1);
    const dates = page.locator('.chart__axis:visible');
    await expect(dates).toHaveCount(2);
    const gap = await dates.evaluateAll(([first, last]) => {
      if (!first || !last) throw new Error('Missing chart dates');
      return last.getBoundingClientRect().left - first.getBoundingClientRect().right;
    });
    expect(gap).toBeGreaterThan(0);
  });
});

test.describe('privacy and resilience', () => {
  test('blocks network connections once the page has loaded', async ({ page }) => {
    // The browser reports the refused connection; that report is the expected outcome.
    allowConsole(page, /Content Security Policy|Failed to fetch/);
    await page.goto('/');
    await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveAttribute(
      'content',
      /connect-src 'none'/,
    );
    const outcome = await page.evaluate(async () => {
      const violations: string[] = [];
      document.addEventListener('securitypolicyviolation', (event) =>
        violations.push(event.violatedDirective),
      );
      try {
        await fetch('https://example.com/collect', { method: 'POST', body: 'data' });
        return { sent: true, violations };
      } catch {
        await new Promise((resolve) => setTimeout(resolve, 50));
        return { sent: false, violations };
      }
    });
    expect(outcome.sent).toBe(false);
    expect(outcome.violations).toContain('connect-src');
  });

  test('never scrolls sideways at 320 CSS pixels (WCAG reflow)', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    for (const route of [
      '/',
      '/#/search-console',
      '/#/page-review',
      '/#/visibility',
      '/#/mentions',
      '/#/privacy',
    ]) {
      await page.goto(route);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, route).toBeLessThanOrEqual(0);
    }
    await page.goto('/#/search-console');
    await page.getByRole('button', { name: 'Try sample data' }).click();
    await expect(page.locator('.headline')).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
    ).toBeLessThanOrEqual(0);
  });
});

test.describe('standalone file', () => {
  const file = new URL('../dist-standalone/searchunveil.html', import.meta.url);

  test('embeds the engraving once and keeps it out of the two skies and sample', async ({
    page,
  }) => {
    test.skip(!existsSync(file), 'Run `npm run build:standalone` first.');
    const image = await readFile(new URL('../src/art/acanthus.webp', import.meta.url), 'base64');
    const html = await readFile(file, 'utf8');
    expect(html.split(image).length - 1).toBe(1);
    await page.goto(file.href);
    await expect(page.locator('.signal-readings')).toBeAttached();
    const surfaces = await page.evaluate(() => {
      const nodes = document.querySelectorAll(
        '.hero, .tool-shelf, .showcase, .principles, .faq, .site-footer',
      );
      return Array.from(nodes, (node) =>
        ['::before', '::after'].some((part) =>
          getComputedStyle(node, part).backgroundImage.includes('data:image/webp'),
        ),
      );
    });
    expect(surfaces).toEqual([false, true, false, true, true, false]);
  });

  test('opens from disk, without a server, under the same strict policy', async ({ page }) => {
    test.skip(!existsSync(file), 'Run `npm run build:standalone` first.');
    await page.goto(file.href);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'See how your website gets found',
    );
    const policy = await page
      .locator('meta[http-equiv="Content-Security-Policy"]')
      .getAttribute('content');
    expect(policy).toContain("connect-src 'none'");
    expect(policy).toMatch(/script-src 'sha256-[\w+/=]+'/);
    expect(policy).not.toContain('unsafe-inline');

    // Every language is inside the file, and the analysis runs offline.
    await page.goto(`${file.href}#/search-console`);
    await page.getByRole('button', { name: 'Try sample data' }).click();
    await expect(page.locator('.headline')).toContainText(
      'Your pages appeared in search more often, but clicks stayed about the same.',
    );
    await chooseLanguage(page, 'tr');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Örnek Search Console raporu');
    await expectAccessible(page);
  });
});

test.describe('first visit', () => {
  test('opens the actual sample with one click and returns to a fresh import', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'View sample report' }).click();
    await expect(page).toHaveURL(/#sample$/);
    await expect(page.locator('.headline')).toContainText(
      'Your pages appeared in search more often',
    );
    await expect(page.locator('.tag--sample')).toHaveText('Sample data');
    await page.getByRole('button', { name: 'Analyze other files' }).click();
    await expect(page).toHaveURL(/#search-console$/);
    await expect(page.getByRole('button', { name: 'Try sample data' })).toBeVisible();
  });

  for (const hosted of [true, false]) {
    test(`provides an installable skill in the ${hosted ? 'hosted' : 'offline'} app`, async ({
      page,
    }) => {
      await page.addInitScript(() => {
        Reflect.set(window, 'showDirectoryPicker', undefined);
      });
      const file = new URL('../dist-standalone/searchunveil.html', import.meta.url);
      const expected = await readZip(
        new Uint8Array(
          await readFile(new URL('../../skill/dist/searchunveil-skill.zip', import.meta.url)),
        ),
      );
      if (!expected.ok) throw new Error('Missing or invalid skill distribution.');
      file.searchParams.set('lang', 'en');
      await page.goto(hosted ? '/tr/' : file.href);
      const opener = page.locator('.agent-setup__tools button').last();
      await opener.click();
      const dialog = page.getByRole('dialog');
      await expect(dialog).toBeVisible();
      await expect(dialog.locator('code')).toHaveCount(0);
      for (const [label, id, folder] of [
        ['Codex', 'codex', '.agents'],
        ['Cursor', 'cursor', '.cursor'],
        ['Claude Code', 'claude', '.claude'],
      ] as const) {
        const tab = dialog.getByRole('button', { name: label, exact: true });
        await tab.click();
        await expect(tab).toHaveAttribute('aria-pressed', 'true');
        const name = `SearchUnveil-${id}.zip`;
        const guide = dialog.locator('.zip-guide');
        const steps = guide.locator('.zip-steps li');
        await expect(steps).toHaveCount(2);
        await expect(steps.first()).toContainText(folder);
        await expect(guide.locator('.zip-path bdi').last()).toHaveText(folder);
        await expect(guide.locator('.zip-protect')).toContainText(hosted ? 'İptal' : 'Cancel');
        const downloadPromise = page.waitForEvent('download');
        await dialog.locator(`a[download="${name}"]`).click();
        const download = await downloadPromise;
        expect(download.suggestedFilename()).toBe(name);
        const actual = await readZip(new Uint8Array(await readFile(await download.path())));
        if (!actual.ok) throw new Error('Could not read the downloaded ZIP.');
        expect(actual.value.map((entry) => entry.name).sort()).toEqual(
          expected.value.map((entry) => `${folder}/skills/${entry.name}`).sort(),
        );
        for (const entry of expected.value) {
          const bytes = actual.value.find(
            (item) => item.name === `${folder}/skills/${entry.name}`,
          )?.bytes;
          expect(bytes && Buffer.from(bytes).equals(entry.bytes)).toBe(true);
        }
      }
      await dialog.locator('.zip-help summary').click();
      await expect(dialog.locator('.zip-help li')).toHaveCount(3);
      await expect(dialog.locator('.zip-help li').first()).toBeVisible();
      await expectAccessible(page);
      await page.keyboard.press('Escape');
      await expect(dialog).not.toBeVisible();
      await expect(opener).toBeFocused();
    });
  }

  test('quick start analyzes sample and personal answers without calling a provider', async ({
    page,
  }) => {
    const traffic: string[] = [];
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          writeText: (value: string) => {
            document.body.dataset['copy'] = value;
            return Promise.resolve();
          },
        },
      });
    });
    page.on('request', (request) => {
      const url = new URL(request.url());
      if (
        url.pathname.includes('/api/') ||
        /embedded-skill|\.zip$/.test(url.pathname) ||
        /(?:chatgpt|claude|gemini|perplexity|example)\./.test(url.hostname)
      )
        traffic.push(url.href);
    });
    await page.goto('/tr/');
    await page.locator('.agent-setup__install').click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toContainText('Kurulum gerekmiyor');
    await dialog.getByRole('link', { name: 'Yanıt analizini dene' }).click();
    await expect(page).toHaveURL(/#ai-check$/);
    await expect(page.locator('.ai-check__head')).toContainText('Asistanlara soru gönderilmedi');
    const counts = page.locator('.ai-check__measures strong');
    await expect(counts).toHaveText(['3 / 4', '2 / 4']);
    await page.locator('.ai-check__proof button').click();
    await expect(counts).toHaveText(['3 / 4', '1 / 4']);
    await expect(page.locator('.ai-check__rows button').first()).toContainText('Yalnızca adı');
    await page.locator('.ai-check__proof button').click();
    await expect(counts).toHaveText(['3 / 4', '2 / 4']);
    await expectAccessible(page);
    await page.locator('.ai-check__head button').click();
    const inspector = page.locator('.answer-inspector');
    await expect(page.locator('#inspect-replies')).toBeFocused();
    await inspector.locator('.ask-assistant summary').click();
    const ask = inspector.locator('.ask-assistant');
    await ask.locator('textarea').fill('Yolculuk için hangi sırt çantasını önerirsiniz?');
    await ask.locator('button').click();
    await expect(page.locator('body')).toHaveAttribute(
      'data-copy',
      'Yolculuk için hangi sırt çantasını önerirsiniz?',
    );
    await expect(ask.locator('a')).toHaveAttribute('href', 'https://chatgpt.com/');
    await inspector.getByRole('button', { name: 'Gemini', exact: true }).click();
    await expect(ask.locator('a')).toHaveAttribute('href', 'https://gemini.google.com/app');
    await inspector.locator('input').first().fill('example.com');
    const text = inspector.locator('textarea').last();
    await text.fill('https://shop.example.com/product?tracking=foo');
    await inspector.locator('button[type="submit"]').click();
    await expect(inspector.locator('.reply-card .badge')).toHaveText('Sitenize bağlantı var');
    await expect(inspector.locator('.reply-card')).not.toContainText('tracking');
    await expectAccessible(page);
    await page.locator('.ai-check__head button').click();
    await expect(counts).toHaveText(['3 / 4', '2 / 4']);
    await page.locator('.ai-check__head button').click();
    await expect(text).toHaveValue('https://shop.example.com/product?tracking=foo');
    expect(traffic).toEqual([]);
  });

  test('opens the linked quick start and returns to home on dismissal', async ({ page }) => {
    await page.goto('/tr/#setup');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('.setup-browser')).toContainText('Kurulum gerekmiyor');
    await dialog.locator('header button').click();
    await expect(page).toHaveURL(/#home$/);
    if (await page.locator('.menu-button').isVisible()) {
      await page.locator('.menu-button').click();
      await page.locator('.site-menu a[href="#setup"]').click();
    } else {
      await page.goto('/tr/#setup');
    }
    await dialog.locator('a[href="#ai-check"]').click();
    await expect(page.locator('.ai-check__demo')).toBeVisible();
    await expect(page).toHaveURL(/#ai-check$/);
  });

  test('offers copied source links for review only, without fetching or counting them automatically', async ({
    page,
  }) => {
    const calls: string[] = [];
    page.on('request', (request) => {
      if (request.url().includes('ornekspor.com')) calls.push(request.url());
    });
    await page.goto('/#ai-check');
    await page.locator('.ai-check__head button').click();
    const form = page.locator('.answer-inspector');
    await form.getByLabel('Your site', { exact: true }).fill('ornekspor.com');
    const field = form.locator('textarea').last();
    await field.evaluate((el: HTMLTextAreaElement) => {
      const data = new DataTransfer();
      const reply = 'See the size guide or the shipping page.';
      data.setData('text/plain', reply);
      data.setData(
        'text/html',
        [
          '<p>See the <a href="https://ornekspor.com/size?tracking=personal#ref">size guide</a> or the shipping page.</p>',
          '<a href="https://ornekspor.com/size#copy">size guide</a>',
          '<a href="https://ornekspor.com/not-present">Other source</a>',
          '<a hidden href="https://ornekspor.com/hidden">shipping page</a>',
          '<a href="https://user@ornekspor.com/credentials">shipping page</a>',
          '<a href="mailto:user@ornekspor.com">shipping page</a>',
        ].join(''),
      );
      const paste = new ClipboardEvent('paste', {
        bubbles: true,
        cancelable: true,
        clipboardData: data,
      });
      // A synthetic event has no browser default insert action. Reproduce it
      // only if the app leaves the native paste behavior intact.
      if (el.dispatchEvent(paste)) {
        el.setRangeText(reply, 0, el.value.length, 'end');
        el.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertFromPaste' }));
      }
    });
    const choices = form.locator('.source-suggestions');
    await choices.locator('summary').click();
    await expect(choices.locator('li')).toHaveText(['https://ornekspor.com/size']);
    const run = form.locator('button[type="submit"]');
    await run.click();
    await expect(form.locator('.reply-card .badge')).toHaveText('No match found');
    await choices.locator('button').click();
    await expect(choices).toHaveCount(0);
    await expect(field).toHaveValue(
      'See the size guide or the shipping page.\nhttps://ornekspor.com/size',
    );
    await run.click();
    await expect(form.locator('.reply-card .badge')).toHaveText('Links to your site');
    await expect(form.locator('.reply-card bdi').last()).toHaveText('https://ornekspor.com/size');
    expect(calls).toEqual([]);
  });

  test('offers the right ZIP when folder access is denied', async ({ page }) => {
    await page.addInitScript(() => {
      Reflect.set(window, 'showDirectoryPicker', () =>
        Promise.reject(new DOMException('Access denied', 'NotAllowedError')),
      );
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: () => Promise.reject(new Error('denied')) },
      });
    });
    await page.goto('/#setup');
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('button', { name: 'Cursor', exact: true }).click();
    await dialog.locator('.setup-project > details > summary').click();
    await expect(dialog.locator('.zip-path bdi').last()).toHaveText('.cursor');
    await dialog.getByRole('button', { name: 'Choose project folder' }).click();
    await expect(dialog.locator('.setup-download a')).toHaveAttribute(
      'download',
      'SearchUnveil-cursor.zip',
    );
    await expect(dialog.locator('.zip-guide')).toHaveCount(1);
    await expect(dialog.locator('.zip-steps li').first()).toContainText('.cursor');
    await dialog.getByRole('button', { name: 'Copy message' }).click();
    await expect(dialog.locator('.setup-prompt [role="status"]')).toContainText(
      'Copy the selected message',
    );
    expect(await page.evaluate(() => window.getSelection()?.toString())).toBe(
      await dialog.locator('blockquote').innerText(),
    );
  });

  test('quick start asks before writing and protects an existing assistant install', async ({
    page,
  }) => {
    // Use Chromium's real origin-private file system, never the user's disk picker.
    await page.addInitScript(() => {
      Reflect.set(window, 'showDirectoryPicker', async () => {
        const root = await navigator.storage.getDirectory();
        return root.getDirectoryHandle('my-website', { create: true });
      });
    });
    await page.goto('/');
    const opener = page.locator('.agent-setup__tools button').last();
    const dialog = page.getByRole('dialog');
    const choose = async () => {
      await opener.click();
      await dialog.getByRole('button', { name: 'Choose project folder' }).click();
      await expect(dialog.locator('.setup-confirm bdi')).toHaveText('my-website');
    };
    const confirm = async () => dialog.getByRole('button', { name: 'Add to project' }).click();
    const installed = async (edit: boolean) =>
      page.evaluate(async (edit) => {
        let dir = await navigator.storage.getDirectory();
        try {
          for (const name of ['my-website', '.agents', 'skills', 'searchunveil'])
            dir = await dir.getDirectoryHandle(name);
        } catch (error) {
          if (error instanceof DOMException && error.name === 'NotFoundError') return null;
          throw error;
        }
        const handle = await dir.getFileHandle('SKILL.md');
        if (edit) {
          const writer = await handle.createWritable();
          await writer.write('my changes');
          await writer.close();
        }
        return (await handle.getFile()).text();
      }, edit);
    await choose();
    await dialog.getByRole('button', { name: 'Cancel' }).click();
    expect(await installed(false)).toBeNull();
    await page.keyboard.press('Escape');
    await choose();
    await confirm();
    await expect(dialog.locator('.setup-message')).toContainText('All three files were verified');
    expect(await installed(false)).toContain('name: searchunveil');
    await page.keyboard.press('Escape');
    await choose();
    await confirm();
    await expect(dialog.locator('.setup-message')).toContainText('already has this version');
    await page.keyboard.press('Escape');
    await installed(true);
    await choose();
    await confirm();
    await expect(dialog.getByRole('button', { name: 'Choose another folder' })).toBeVisible();
    expect(await installed(false)).toBe('my changes');
  });
});

test('matches proposed plans without sending a request or starting a trial', async ({ page }) => {
  await page.goto('/#visibility');
  const finder = page.locator('.plan-finder');
  const answer = finder.getByRole('status');
  await expect(answer).toContainText('Starter');
  await finder.getByRole('checkbox').first().check();
  await expect(answer).toContainText('Pro');
  await finder.getByRole('checkbox').last().check();
  await expect(answer).toContainText('Agency');
  await finder.getByRole('spinbutton').last().fill('101');
  await expect(answer).toContainText('No plan covers that peak');
  await expect(finder).toContainText('Subscriptions are not yet on sale');
});

test.describe('Evidence and local decisions', () => {
  test('reconciles the sample, keeps the scenario separate and takes one query to a local page', async ({
    page,
  }) => {
    await page.goto('/#sample');
    const insights = page.locator('.click-analysis');
    await expect(insights.locator('.driver-ledger dd')).toHaveCount(3);
    const deltas = (await insights.locator('.driver-ledger dd').allTextContents()).map((s) =>
      Number(s.replace('−', '-').replaceAll(',', '')),
    );
    // Weekends move as the sample rolls forward. Verify the identity on every date.
    const [volume = NaN, rate = NaN, net = NaN] = deltas;
    expect(volume).toBeGreaterThan(0);
    expect(rate).toBeLessThan(0);
    expect(volume + rate).toBe(net);
    const original = await insights.locator('.driver-ledger dd').last().innerText();
    await insights.locator('.click-days summary').click();
    await expect(insights.locator('.click-days li')).toHaveCount(3);
    await insights.locator('.click-scenario summary').click();
    const slider = insights.getByRole('slider');
    await slider.press('Home');
    await expect(slider).toHaveValue('0');
    await expect(insights.locator('.click-scenario p')).toContainText('0 clicks');
    await expect(insights.locator('.driver-ledger dd').last()).toHaveText(original);
    const download = page.waitForEvent('download');
    await insights.getByRole('button', { name: 'Download analysis (.txt)' }).click();
    const file = await download;
    expect(file.suggestedFilename()).toBe('SearchUnveil-sample.txt');
    const saved = await readFile(await file.path(), 'utf8');
    expect(saved).toContain('Sample Search Console report');
    expect(saved).toContain('best hiking socks');
    expect(saved).not.toContain('hypothetical scenario');
    await insights.locator('.click-scenario button').click();
    await expect(slider).not.toHaveValue('0');
    await expectAccessible(page);
    await insights.getByRole('button', { name: 'Look for this on a page' }).click();
    await expect(page).toHaveURL(/\/#page-review$/);
    await page
      .locator('textarea.code-input')
      .fill(
        '<main lang="en"><h1>Socks</h1><p>Choose the best hiking socks for your climate.</p></main>',
      );
    await page.locator('.page-form button[type="submit"]').click();
    const evidence = page.locator('.page-evidence');
    await expect(evidence.getByRole('textbox')).toHaveValue('best hiking socks');
    await expect(evidence.locator('blockquote').first()).toHaveText(
      'Choose the best hiking socks for your climate.',
    );
    await evidence.getByRole('textbox').fill('Telescope magnification');
    await expect(evidence.locator('blockquote')).toHaveCount(0);
    await evidence.getByRole('button', { name: 'Find passages' }).click();
    await expect(evidence).toContainText('No passage matched closely enough');
    await expectAccessible(page);
  });

  test('checks four replies without a network call or saving a draft in storage', async ({
    page,
  }) => {
    const traffic: string[] = [];
    page.on('request', (request) => {
      if (request.url().includes('/api/') || request.url().includes('ornekspor.com'))
        traffic.push(request.url());
    });
    await page.goto('/#visibility');
    await page.getByRole('button', { name: 'Analyze my own replies' }).click();
    await expect(page.locator('#inspect-replies')).toBeFocused();
    const form = page.locator('.answer-inspector');
    await form.getByRole('button', { name: 'Analyze replies' }).click();
    await expect(form.getByRole('alert')).toContainText('valid site');
    await form.getByLabel('Your site', { exact: true }).fill('ornekspor.com');
    await form.getByLabel(/Your brand’s name/).fill('Örnek Spor');
    for (const [assistant, reply] of [
      ['ChatGPT', 'Reference [guide](https://ornekspor.com/returns?private=1#detail)'],
      ['Claude', 'Try OrnekSpor.'],
      ['Gemini', 'https://other.example/?site=https://ornekspor.com'],
      ['Perplexity', 'https://shop.ornekspor.com/'],
    ] as const) {
      await form.getByRole('button', { name: assistant, exact: true }).click();
      await form.locator('textarea').last().fill(reply);
    }
    await form.getByRole('button', { name: 'Analyze replies' }).click();
    const cards = form.locator('.reply-card');
    await expect(cards).toHaveCount(4);
    await expect(cards.locator('.badge')).toHaveText([
      'Links to your site',
      'Name or address only',
      'No match found',
      'Links to your site',
    ]);
    await expect(cards.first()).not.toContainText('private');
    await cards.nth(2).locator('summary').click();
    await expect(cards.nth(2)).toContainText('other.example');
    await expectAccessible(page);
    const download = page.waitForEvent('download');
    await form.getByRole('button', { name: 'Download the comparison' }).click();
    const saved = await readFile(await (await download).path(), 'utf8');
    expect(saved).toContain('https://ornekspor.com/returns');
    expect(saved).not.toMatch(/private|Reference/);
    await cards.first().getByRole('button').click();
    await expect(page).toHaveURL(/\/#mentions$/);
    await expect(page.getByLabel('Cited page on your site')).toHaveValue(
      'https://ornekspor.com/returns',
    );
    await expect(page.locator('.mention-form input[value="uncertain"]')).toBeChecked();
    await expect(page.locator('.mention-choices button').first()).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(await page.evaluate(() => localStorage.getItem('searchunveil:v1:mentions'))).toBeNull();
    expect(traffic).toEqual([]);
    await page.reload();
    await expect(page.getByLabel('Cited page on your site')).toHaveValue('');
  });

  test('opens an exported check locally, rejects damaged files and counts only qualifying gaps', async ({
    page,
  }) => {
    await page.goto('/#visibility');
    const reader = page.locator('.report-reader');
    await reader.locator('summary').click();
    const file = reader.locator('input[type=file]');
    const upload = (value: string) =>
      file.setInputFiles({
        name: 'saved.json',
        mimeType: 'application/json',
        buffer: Buffer.from(value),
      });
    await upload('{');
    await expect(reader.getByRole('alert')).toBeVisible();
    await upload(JSON.stringify(visibilityRecord()));
    await expect(reader.getByRole('alert')).toHaveCount(0);
    const report = page.locator('.visibility-report');
    await expect(report.locator('h2')).toBeFocused();
    await expect(report.locator('.gap-list')).toContainText('running shoes for beginners');
    await expect(report.locator('.gap-list')).toContainText('1 of 2');
    await expect(report.locator('.gap-list')).toContainText('shop.example');
    await report.locator('.gap-proof summary').first().click();
    await expect(report.locator('.gap-proof blockquote').first()).toContainText('See a store.');
    await expect(report.locator('.gap-proof a')).toHaveCount(0);
    await expect(report.locator('.gap-list')).not.toContainText('best running shoes');
    expect(
      await page.evaluate(() => localStorage.getItem('searchunveil:v1:visibility-records')),
    ).toBeNull();
    await expectAccessible(page);
    await page.getByRole('button', { name: 'Close report' }).click();
    await expect(report).toHaveCount(0);
    await upload(JSON.stringify({ ...visibilityRecord(), level: 'basic' }));
    await expect(report).toBeVisible();
    await expect(report.locator('.gap-list')).toHaveCount(0);
  });

  test('compares shared successful questions and models across two private reports', async ({
    page,
  }) => {
    await page.goto('/#visibility');
    await page.locator('.report-reader summary').click();
    const reader = page.locator('.report-reader input[type=file]');
    const old = visibilityRecord({ startedAt: '2026-11-01T10:00:00.000Z' });
    const updated = visibilityRecord();
    const recent = {
      ...updated,
      answers: updated.answers.map((a) => ({
        ...a,
        answer: { ok: true, text: 'Other brands only.', sources: ['https://other.example/'] },
      })),
    };
    const files = (values: unknown[]) =>
      values.map((v, i) => ({
        name: `report-${i}.json`,
        mimeType: 'application/json',
        buffer: Buffer.from(JSON.stringify(v)),
      }));
    await reader.setInputFiles(files([old, recent]));
    const pair = page.locator('.paired-visibility');
    await expect(pair.locator('h2')).toBeFocused();
    await expect(pair.locator('.pair-cell').first()).toContainText('50%');
    await expect(pair.locator('.pair-cell').last()).toContainText('25%');
    await expect(pair).toContainText('best running shoes');
    const changed = pair.locator('.changed-answer').first();
    await expect(changed.locator('blockquote')).toHaveCount(0);
    await changed.locator('summary').click();
    await expect(changed.locator('blockquote')).toHaveText(['Try these.', 'Other brands only.']);
    await expect(changed.locator('.original-replies a')).toHaveCount(0);
    await expect(changed.locator('.original-replies')).toHaveCount(2);
    await expect(changed).toContainText('https://www.ornekspor.com/shoes');
    const pending = page.waitForEvent('download');
    await pair.getByRole('button').click();
    const summary = await readFile(await (await pending).path(), 'utf8');
    expect(summary).toContain('best running shoes');
    expect(summary).not.toMatch(/Try these|Other brands only|shoes\//);
    await expect(page.locator('.visibility-headline')).toContainText('0%');
    await page.getByLabel('Report to view').selectOption('1');
    await expect(page.locator('.visibility-headline')).toContainText('50%');
    await expectAccessible(page);
    await reader.setInputFiles(files([old, { ...recent, level: 'basic' }]));
    await expect(pair).toContainText('same site, country');
    await expect(pair.locator('.pair-cell')).toHaveCount(0);
    await reader.setInputFiles(files([old, old, recent]));
    await expect(page.locator('.report-reader [role=alert]')).toBeVisible();
    await expect(pair).toHaveCount(0);
  });

  test('runs an explicitly fictional comparison locally, including its plain-text export', async ({
    page,
  }) => {
    const calls: string[] = [];
    page.on('request', (r) => {
      if (r.url().includes('/api/')) calls.push(r.url());
    });
    await page.goto('/tr/#visibility');
    await page.getByRole('link', { name: 'İki örnek raporu karşılaştır' }).click();
    await expect(page).toHaveURL(/#compare$/);
    const panel = page.locator('.paired-visibility');
    await expect(panel.locator('.pair-example')).toContainText('Veriler temsilidir');
    const links = panel.locator('.pair-cell').last();
    await expect(links).toContainText('%12,5');
    await expect(links).toContainText('%37,5');
    await panel.locator('summary').first().click();
    await expect(panel.locator('blockquote').last()).toContainText('14 gün');
    const download = page.waitForEvent('download');
    await panel.getByRole('button').click();
    const saved = await readFile(await (await download).path(), 'utf8');
    expect(saved).toContain('Veriler temsilidir');
    expect(saved).toContain('%37,5');
    expect(saved).not.toContain('14 gün');
    await expectAccessible(page);
    expect(calls).toEqual([]);
    expect(
      await page.evaluate(() => localStorage.getItem('searchunveil:v1:visibility-records')),
    ).toBeNull();
    await page.locator('.report-picker button').click();
    await expect(page.locator('.paired-visibility')).toHaveCount(0);
    await expect(page.locator('.report-reader input')).toBeFocused();
  });
  test('reviews only the latest HTML selection when reads finish out of order or fail', async ({
    page,
  }) => {
    await page.goto('/#page-review');
    await page.locator('.page-form__mode input[value="html"]').check({ force: true });
    const upload = page.locator('.page-form input[type=file]');
    const editor = page.locator('textarea.code-input');
    const review = page.locator('.page-form button[type=submit]');
    await editor.fill('<p>first text</p>');
    const simulate = (mode: 'delayed' | 'missing') =>
      upload.evaluate((el: HTMLInputElement, kind) => {
        class Sample extends File {
          override async arrayBuffer() {
            if (kind === 'missing') throw new Error('File moved');
            await new Promise<void>((resolve) => {
              window.addEventListener(
                'finishRead',
                () => {
                  resolve();
                },
                { once: true },
              );
            });
            return super.arrayBuffer();
          }
        }
        const data = new DataTransfer();
        data.items.add(
          new Sample(['<p>late selection</p>'], kind + '.html', { type: 'text/html' }),
        );
        el.files = data.files;
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }, mode);
    await simulate('delayed');
    await expect(review).toBeDisabled();
    await upload.setInputFiles({
      name: 'current.html',
      mimeType: 'text/html',
      buffer: Buffer.from('<p>current text</p>'),
    });
    await expect(editor).toHaveValue('<p>current text</p>');
    await expect(review).toBeEnabled();
    await page.evaluate(() => window.dispatchEvent(new Event('finishRead')));
    await expect(page.locator('.page-form__status')).toContainText('current.html');
    await expect(editor).toHaveValue('<p>current text</p>');
    await review.click();
    await expect(page.locator('#page-results')).toBeVisible();
    await simulate('missing');
    await expect(page.locator('.page-form__status')).toContainText(
      /Could not load .*missing\.html/,
    );
    await expect(page.locator('#page-results')).toHaveCount(0);
    await expect(review).toBeDisabled();
    await editor.fill('<p>typed after failure</p>');
    await expect(review).toBeEnabled();
    await expect(page.locator('.page-form__status')).not.toContainText('missing.html');
  });
  test('compares edited HTML without claiming that server warnings were fixed', async ({
    page,
  }) => {
    await page.goto('/#page-review');
    await page.locator('.page-form__mode input[value="html"]').check({ force: true });
    const field = page.locator('textarea.code-input');
    const review = page.locator('.page-form button[type=submit]');
    await field.fill('<html lang="en"><body><h1>Store</h1><img src="shoe.jpg"></body></html>');
    await review.click();
    await page.getByRole('button', { name: 'Compare with my next edit' }).click();
    await expect(field).toBeFocused();
    await expect(field).toHaveValue(/shoe.jpg/);
    await field.fill(
      '<html lang="en"><head><title>Shop the latest trail running shoes</title><meta name="robots" content="noindex"></head><body><h1>Store</h1><img src="shoe.jpg" alt="Red shoe"></body></html>',
    );
    await review.click();
    const changes = page.locator('.page-changes');
    await expect(changes.locator('[data-change=added]')).toContainText(
      'The page asks search engines not to show it',
    );
    await expect(changes.locator('[data-change=gone]')).toContainText('The page has no title');
    await expect(changes.locator('[data-change=gone] summary b')).toHaveText('2');
    await changes.locator('[data-change=remaining] summary').click();
    await expectAccessible(page);
    await changes.getByRole('button', { name: 'End comparison' }).click();
    await expect(changes).toHaveCount(0);
    await expect(page.locator('#page-results')).toBeFocused();
    await expect(page.locator('.revision-start')).toBeVisible();
  });

  test('a local model can select an excerpt without adding generated prose', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'LanguageModel', {
        configurable: true,
        value: {
          availability: () => Promise.resolve('available'),
          create: () =>
            Promise.resolve({ prompt: () => Promise.resolve('2'), destroy: () => undefined }),
        },
      });
    });
    await page.goto('/tr/#page-review');
    await page.locator('.page-form__mode input[value="html"]').check({ force: true });
    await page
      .locator('textarea.code-input')
      .fill(
        '<html lang="tr"><body><main><h1>Koşullar</h1><p>Ürün iade süresi 14 gündür.</p><p>İade formu e-posta ile gelir.</p><p hidden>İade süresi 90 gündür.</p></main></body></html>',
      );
    await page.locator('.page-form button[type="submit"]').click();
    const evidence = page.locator('.page-evidence');
    await evidence.getByRole('textbox').fill('İade süresi');
    await evidence.getByRole('button', { name: 'İlgili bölümleri bul' }).click();
    await expect(evidence.locator('blockquote').first()).toHaveText('Ürün iade süresi 14 gündür.');
    await evidence.getByRole('button', { name: 'Cihazdaki yapay zekâya kontrol ettir' }).click();
    await expect(evidence.locator('blockquote').first()).toHaveText(
      'İade formu e-posta ile gelir.',
    );
    await expect(evidence.locator('.device-choice')).toBeVisible();
    await expect(evidence).not.toContainText('90 gün');
    await expectAccessible(page);
  });
});

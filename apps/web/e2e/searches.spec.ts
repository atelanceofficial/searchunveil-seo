import type { Page } from '@playwright/test';
import { allowConsole, expect, expectAccessible, test } from './support.ts';

const CHART = 'Your searches by position and impressions';

async function openSample(page: Page): Promise<void> {
  await page.goto('/#/all-searches');
  await page.getByRole('button', { name: 'Try sample data' }).click();
  await expect(page.getByRole('heading', { name: 'example.com' })).toBeFocused();
}

/** The searches of an export with nothing else in it, as the person chooses it. */
async function openQueries(page: Page, rows: readonly string[]): Promise<void> {
  await page.goto('/#/all-searches');
  await page.locator('input[type=file]').setInputFiles({
    name: 'Queries.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from(['Top queries,Clicks,Impressions,CTR,Position', ...rows].join('\n')),
  });
}

/** The name of the relief behind an address, without the hash the build gives it. */
const reliefIn = (address: string) => /\/(everest[a-z-]*)-[\w-]{8}\.avif$/.exec(address)?.[1];

const standings = (page: Page) => page.locator('.search-list tbody [data-standing]');

test.describe('all searches', () => {
  test('draws every search once and tells the facts of one', async ({ page }) => {
    await openSample(page);
    const chart = page.getByRole('figure', { name: CHART });
    await expect(chart.locator('.dot')).toHaveCount(138);
    await expect(chart.getByText('Clicked less than usual', { exact: true })).toBeVisible();
    await expect(chart.getByText('Clicked more than usual', { exact: true })).toBeVisible();
    // It opens on the search with the most clicks missing, and names its circle.
    const facts = page.getByRole('region', { name: 'best hiking socks' });
    await expect(facts).toContainText(/Clicked less than usual\. Your searches at this position/);
    await expect(chart.locator('.position-chart__chosen')).toHaveText('best hiking socks');
    await expectAccessible(page);
  });

  test('lies on the relief of Mount Everest, before and after a file is opened', async ({
    page,
  }) => {
    await page.goto('/tr/#all-searches');
    const relief = page.locator('.relief');
    const place = () =>
      relief.evaluate((node) => {
        const box = node.getBoundingClientRect();
        const page = document.querySelector('main')?.getBoundingClientRect();
        return {
          start: Math.round(box.left),
          end: Math.round(document.documentElement.clientWidth - box.right),
          top: Math.round(box.top - (page?.top ?? Number.NaN)),
        };
      });
    const edgeToEdge = { start: 0, end: 0, top: 0 };
    const mountains = relief.locator('> img');
    await expect(mountains).toHaveCSS('opacity', '1');
    expect(await place()).toEqual(edgeToEdge);
    // It lies behind the words and the buttons, but the link to its source can still be used.
    const source = relief.getByRole('link', { name: 'Copernicus' });
    await source.click({ trial: true });
    await expect(source).toHaveAttribute('title', /^Produced using Copernicus WorldDEM-30 ©/);
    const sideways = () =>
      page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
    const own = page.viewportSize();
    for (const width of [820, 1100]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await sideways(), `${width} pixels`).toBeLessThanOrEqual(0);
    }
    if (own !== null) await page.setViewportSize(own);

    // Where more contrast is asked for, the mountains go, and their room with them.
    const height = async () =>
      (await page.locator('.page-heading').boundingBox())?.height ?? Number.NaN;
    const withMountains = await height();
    await page.emulateMedia({ contrast: 'more' });
    await expect(relief).toBeHidden();
    expect(await height()).toBeLessThan(withMountains * 0.8);
    await page.emulateMedia({ contrast: null });

    await page.getByRole('button', { name: 'Örnek veriyi dene' }).click();
    await expect(page.locator('.position-chart')).toBeVisible();
    await expect(mountains).toBeVisible();
    expect(await place()).toEqual(edgeToEdge);
    await page.getByRole('searchbox').click({ trial: true });
    await page.emulateMedia({ contrast: 'more' });
    await expect(relief).toBeHidden();

    // On paper the mountains are gone, and the title starts where the report starts.
    await page.emulateMedia({ contrast: null, media: 'print' });
    await expect(relief).toBeHidden();
    const start = async (selector: string) =>
      Math.round((await page.locator(selector).boundingBox())?.x ?? Number.NaN);
    expect(await start('main h1')).toBe(await start('.search-source'));
  });

  test('lets the light on the relief follow a mouse, but not when motion is unwelcome', async ({
    page,
    isMobile,
  }) => {
    const pictures = new Set<string>();
    page.on('request', (request) => {
      const name = reliefIn(request.url());
      if (name !== undefined) pictures.add(name);
    });
    await page.goto('/tr/#all-searches');
    await expect(page.locator('.relief')).toHaveAttribute('data-arrived', '');
    const lights = page.locator('.relief__lights img');
    if (isMobile) {
      // A phone has no pointer to follow, and fetches its own smaller picture alone.
      await expect(lights).toHaveCount(0);
      expect([...pictures]).toEqual(['everest-small']);
      return;
    }
    await expect(lights).toHaveCount(2);
    await expect.poll(() => [...pictures]).toEqual(['everest', 'everest-top', 'everest-right']);
    // The light starts to follow once its pictures are there, so the mouse keeps moving a little.
    let height = 200;
    const lightWithMouseAt = (across: number) => async () => {
      height += 1;
      await page.mouse.move(across, height);
      return lights.evaluateAll((all) => all.map((light) => getComputedStyle(light).opacity));
    };
    await expect.poll(lightWithMouseAt(640), 'from the top').toEqual(['1', '0']);
    await expect.poll(lightWithMouseAt(1279), 'from the right').toEqual(['1', '1']);
    await expect.poll(lightWithMouseAt(0), 'from the left').toEqual(['0', '0']);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(lights).toHaveCount(0);
    // A narrow window shows another cut, and no light may lie over it.
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await expect(lights).toHaveCount(2);
    await page.setViewportSize({ width: 700, height: 800 });
    await expect(lights).toHaveCount(0);
    await expect.poll(() => [...pictures].at(-1)).toBe('everest-small');
    await expect(page.locator('.relief')).toHaveAttribute('data-arrived', '');
  });

  test('does not name mountains that could not be loaded', async ({ page, isMobile }) => {
    allowConsole(page, /Failed to load resource/);
    await page.goto('/tr/#all-searches');
    const source = page.getByRole('link', { name: 'Copernicus' });
    await expect(source).toBeVisible();
    // The connection is gone by the time the window changes its width and needs the other cut.
    await page.route('**/everest*', (route) => route.abort());
    await page.setViewportSize({ width: isMobile ? 1000 : 700, height: 800 });
    await expect(source).toBeHidden();
    await expect(page.locator('.relief > img')).toHaveCSS('opacity', '0');
    await expect(page.locator('.relief__lights')).toHaveCount(0);
  });

  test('has the summit beside the words in both reading directions', async ({ page, isMobile }) => {
    await page.goto('/ar/#all-searches');
    const picture = page.locator('.relief > img');
    const shown = async () =>
      reliefIn(await picture.evaluate((image: HTMLImageElement) => image.currentSrc));
    await expect.poll(shown).toBe(isMobile ? 'everest-small' : 'everest-rtl');
    await expect(page.locator('.relief')).toHaveAttribute('data-arrived', '');
    if (isMobile) await page.getByRole('button', { name: 'القائمة' }).click();
    await page.getByRole('combobox', { name: 'اللغة' }).selectOption('en');
    await expect.poll(shown).toBe(isMobile ? 'everest-small' : 'everest');
    await expect(page.locator('.relief')).toHaveAttribute('data-arrived', '');
  });

  test('needs no color to tell the three groups apart', async ({ page }) => {
    await openSample(page);
    const paint = (standing: string) =>
      page
        .locator(`.dot[data-standing=${standing}]`)
        .first()
        .evaluate((dot) => {
          const { fill, stroke } = getComputedStyle(dot);
          const sheet = getComputedStyle(dot.closest('.search-explore__sheet') ?? dot);
          return { filled: fill !== sheet.backgroundColor, ring: stroke !== sheet.backgroundColor };
        });
    expect(await paint('less')).toEqual({ filled: true, ring: false });
    expect(await paint('more')).toEqual({ filled: false, ring: true });
    await page.emulateMedia({ forcedColors: 'active' });
    const strokes = await page
      .locator('.dot')
      .evaluateAll((dots) => new Set(dots.map((dot) => getComputedStyle(dot).stroke)).size);
    expect(strokes).toBeGreaterThan(1);
  });

  test('moves along the searches with the keyboard, in order of position', async ({ page }) => {
    await openSample(page);
    const slider = page.getByRole('slider', { name: 'Choose a search, in order of position' });
    const title = page.locator('#search-facts-title');
    await slider.focus();
    const seen: number[] = [];
    for (const key of ['Home', 'ArrowRight', 'ArrowRight', 'End']) {
      await page.keyboard.press(key);
      // Names inside a sentence are set apart by invisible marks, for right-to-left writing.
      const read = ((await slider.getAttribute('aria-valuetext')) ?? '').replace(
        /[\u2068\u2069]/g,
        '',
      );
      const [, search = '', position = ''] = /^(.*): position ([\d.]+),/.exec(read) ?? [];
      await expect(title).toHaveText(search);
      await expect(page.locator('.position-chart__tip')).toContainText(search);
      seen.push(Number(position));
    }
    expect(seen).toEqual([...seen].sort((a, b) => a - b));
    await page.keyboard.press('Escape');
    await expect(page.locator('.position-chart__tip')).toHaveCount(0);
  });

  test('filters by word, topic and kind, and gives everything back', async ({ page }) => {
    await openSample(page);
    const all = page.locator('.dot');
    const lit = page.locator('.dot[data-faded=false]');
    const find = page.getByRole('searchbox', { name: 'Find a search' });
    const result = page.locator('.search-filters__result p');

    await find.fill('socks');
    await expect(result).toHaveText(/^Showing \d+ of 138 searches$/);
    expect(await lit.count()).toBeLessThan(138);
    // Circles fade and never move, so the reader keeps their bearings.
    await expect(all).toHaveCount(138);
    for (const name of await page.locator('.search-list tbody bdi').allTextContents())
      expect(name).toContain('socks');

    await find.fill('no such search');
    await expect(page.getByText('No search matches.')).toBeVisible();
    await expect(page.locator('.search-list')).toHaveCount(0);
    await page.getByRole('button', { name: 'Clear filters' }).click();
    await expect(result).toBeFocused();
    await expect(result).toHaveText('Showing 138 of 138 searches');
    await expect(find).toHaveValue('');

    await page.getByRole('radio', { name: 'Clicked less than usual' }).check();
    await expect(standings(page).first()).toHaveText('Less than usual');
    const kinds = await standings(page).evaluateAll((marks) => [
      ...new Set(marks.map((mark) => mark.getAttribute('data-standing'))),
    ]);
    expect(kinds).toEqual(['less']);
  });

  test('brings a search from a list back up to the chart', async ({ page }) => {
    await openSample(page);
    const start = page.getByRole('region', { name: 'Where to start' });
    await start.getByRole('button', { name: 'merino base layer' }).click();
    const title = page.locator('#search-facts-title');
    await expect(title).toHaveText('merino base layer');
    await expect(title).toBeFocused();
    await expect(title).toBeInViewport();
    await expect(start.getByRole('button', { name: 'merino base layer' })).toHaveAttribute(
      'aria-current',
      'true',
    );
  });

  test('lists the rest without losing the reader’s place', async ({ page }) => {
    await openSample(page);
    const rows = page.locator('.search-list tbody tr');
    const more = page.locator('.search-list > button');
    await expect(rows).toHaveCount(20);
    await more.click();
    await expect(rows).toHaveCount(70);
    await expect(rows.nth(20).getByRole('button')).toBeFocused();
    await more.click();
    await more.click();
    await expect(rows).toHaveCount(138);
    await expect(more).toHaveCount(0);
    await expect(rows.nth(120).getByRole('button')).toBeFocused();
    await expectAccessible(page);
  });

  test('keeps the opened file on both Search Console pages', async ({ page }) => {
    await page.goto('/#/search-console');
    await page.getByRole('button', { name: 'Try sample data' }).click();
    await page.getByRole('link', { name: 'See every search' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'All searches' })).toBeFocused();
    await expect(page.locator('.dot')).toHaveCount(138);
    await page.goBack();
    await expect(page.getByRole('heading', { name: 'What happened' })).toBeVisible();
    // Another file starts from nothing, on both pages.
    await page.goForward();
    await page.getByRole('button', { name: 'Open my own files' }).click();
    await expect(
      page.getByRole('heading', { name: 'Open your Search Console file' }),
    ).toBeFocused();
    await page.goBack();
    await expect(
      page.getByRole('heading', { level: 1, name: 'Open your Search Console data' }),
    ).toBeVisible();
  });

  test('compares nothing when the file cannot tell what is usual', async ({ page }) => {
    await openQueries(page, ['trail shoes,12,240,5%,3.2', 'hiking boots,1,90,1.1%,12.4']);
    await expect(page.locator('.dot')).toHaveCount(2);
    await expect(page.getByText('This export has too few searches or clicks')).toBeVisible();
    await expect(page.locator('.search-legend')).toHaveCount(0);
    await expect(page.getByRole('radio', { name: 'Clicked less than usual' })).toHaveCount(0);
    await expect(page.locator('body')).not.toContainText('Less than usual');
  });

  test('says when a file lists no searches', async ({ page }) => {
    await page.goto('/#/all-searches');
    await page.locator('input[type=file]').setInputFiles({
      name: 'Pages.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from(
        'Top pages,Clicks,Impressions,CTR,Position\nhttps://example.com/,3,90,3.3%,8\n',
      ),
    });
    const heading = page.getByRole('heading', { name: 'This file has no searches to show' });
    await expect(heading).toBeFocused();
    await expect(page.getByText('It lists no searches (queries), or none with')).toBeVisible();
    await expectAccessible(page);

    // Without positions, there is no place for a search in the chart.
    await page.locator('input[type=file]').setInputFiles({
      name: 'Queries.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from('Top queries,Clicks,Impressions,CTR\ntrail shoes,12,240,5%\n'),
    });
    await expect(heading).toBeFocused();
    await expect(page.locator('.dot')).toHaveCount(0);
  });

  test('shows a search as text, whatever it contains', async ({ page }) => {
    const tag = '<img src=x onerror=alert(1)>';
    await openQueries(page, [`${tag},4,80,5%,3.1`, 'حذاء المشي,2,60,3.3%,7.4']);
    await expect(page.locator('.search-list tbody')).toContainText(tag);
    await expect(page.locator('main img[src=x]')).toHaveCount(0);
  });

  test('fits a phone at twice the text size', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/tr/#/all-searches');
    await page.evaluate(() => {
      document.documentElement.style.fontSize = '200%';
    });
    await page.getByRole('button', { name: 'Örnek veriyi dene' }).click();
    await expect(page.locator('.dot')).toHaveCount(138);
    const wide = await page.evaluate(() => [
      document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ...[...document.querySelectorAll('.search-list :is(.table-frame, table)')].map(
        (box) => box.scrollWidth - box.clientWidth,
      ),
    ]);
    expect(Math.max(...wide)).toBeLessThanOrEqual(1);
    // The numbers under the axis never run into each other.
    const ticks = await page.locator('.position-chart__tick').evaluateAll((texts) =>
      texts.map((text) => {
        const { left, right } = text.getBoundingClientRect();
        return { left, right };
      }),
    );
    for (const [i, tick] of ticks.entries())
      expect(tick.left).toBeGreaterThan(ticks[i - 1]?.right ?? -Infinity);
  });
});

test('a page looks the same whether it is opened directly or after the others', async ({
  page,
}) => {
  const routes = ['search-console', 'all-searches', 'page-review', 'visibility', 'mentions'];
  const pages = [...routes, 'compare', 'ai-check', 'privacy'];
  const height = async () => {
    await expect(page.locator('main [data-page-heading], main h1').first()).toBeVisible();
    return page.locator('main').evaluate(async (main) => {
      await document.fonts.ready;
      return Math.round(main.getBoundingClientRect().height);
    });
  };
  const direct = new Map<string, number>();
  for (const route of pages) {
    await page.goto('about:blank');
    await page.goto(`/#/${route}`);
    direct.set(route, await height());
  }
  for (const route of [...pages].reverse()) {
    await page.evaluate((next) => {
      window.location.hash = `#/${next}`;
    }, route);
    await expect.poll(height, { message: route }).toBe(direct.get(route));
  }
});

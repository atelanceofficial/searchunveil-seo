import type { Page } from '@playwright/test';
import { expect, expectAccessible, test } from './support.ts';

const CHART = 'Your place in each search';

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

const standings = (page: Page) => page.locator('.search-list tbody [data-standing]');

test.describe('all searches', () => {
  test('draws every search once and tells the facts of one', async ({ page }) => {
    await openSample(page);
    const chart = page.getByRole('figure', { name: CHART });
    await expect(chart.locator('.dot')).toHaveCount(138);
    await expect(chart.getByText('First page on Google')).toBeVisible();
    await expect(chart.getByText('Clicked less than usual for its place')).toBeVisible();
    await expect(chart.getByText('Clicked more than usual for its place')).toBeVisible();
    // It opens on the search with the most clicks missing, and names its circle.
    const facts = page.getByRole('region', { name: 'best hiking socks' });
    await expect(facts).toContainText(/Clicked less than usual\. Your searches at this position/);
    await expect(chart.locator('.search-label[data-chosen=true]')).toHaveText('best hiking socks');
    await expectAccessible(page);
  });

  test('needs no color to tell the three groups apart', async ({ page }) => {
    await openSample(page);
    const paint = (standing: string) =>
      page
        .locator(`.dot[data-standing=${standing}]`)
        .first()
        .evaluate((dot) => {
          const { fill, stroke } = getComputedStyle(dot);
          return { filled: !/^rgba\(.*, 0\)$/.test(fill), ring: stroke !== 'none' };
        });
    expect(await paint('less')).toEqual({ filled: true, ring: false });
    expect(await paint('more')).toEqual({ filled: false, ring: true });
    await page.emulateMedia({ forcedColors: 'active' });
    const looks = await page.locator('.dot').evaluateAll((dots) => {
      const styles = dots.map((dot) => getComputedStyle(dot));
      return new Set(styles.map(({ fill, stroke }) => `${fill} ${stroke}`)).size;
    });
    expect(looks).toBe(3);
    // The system picks the colors now, so every name has to use the one for text.
    const inks = await page.locator('.position-chart').evaluate((chart) => {
      const names = [...chart.querySelectorAll('.search-label text')];
      return [...names.map((name) => getComputedStyle(name).fill), getComputedStyle(chart).color];
    });
    expect(inks.length).toBeGreaterThan(4);
    expect(new Set(inks).size).toBe(1);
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

  test('answers a pointer or a finger, on a circle and on its name', async ({ page, isMobile }) => {
    await openSample(page);
    const chart = page.getByRole('figure', { name: CHART });
    const tip = chart.locator('.position-chart__tip');
    const title = page.locator('#search-facts-title');
    const name = chart.locator('.search-label text', { hasText: 'merino base layer' });
    if (isMobile) await name.tap();
    else {
      await name.hover();
      await expect(tip).toContainText('1,900 impressions');
      await expect(title).toHaveText('best hiking socks');
      await name.click();
    }
    await expect(title).toHaveText('merino base layer');
    await expect(tip).toContainText('merino base layer');
    // The frame of the focus is for the keyboard: a click has just shown where it is.
    const frame = chart.locator('.position-chart__plot');
    await expect(frame).toHaveCSS('outline-style', 'none');
    await page.keyboard.press('ArrowRight');
    await expect(title).not.toHaveText('merino base layer');
    await expect(frame).toHaveCSS('outline-style', 'solid');

    const largest = await chart.locator('.dot').evaluateAll((dots) => {
      const sizes = dots.map((dot) => Number(dot.getAttribute('r')));
      return sizes.indexOf(Math.max(...sizes));
    });
    const circle = chart.locator('.dot').nth(largest);
    if (isMobile) await circle.tap();
    else await circle.click();
    await expect(title).toHaveText('example outdoor');
    await expect(frame).toHaveCSS('outline-style', 'none');
    await page.getByRole('heading', { name: CHART }).click();
    await expect(tip).toHaveCount(0);
  });

  test('has a sample in the reader’s language, and changes it with the language', async ({
    page,
    isMobile,
  }) => {
    await page.goto('/tr/#/all-searches');
    await page.getByRole('button', { name: 'Örnek veriyi dene' }).click();
    const title = page.locator('#search-facts-title');
    await expect(title).toHaveText('en iyi yürüyüş çorabı');
    const topics = page.locator('.search-filters select');
    await expect(topics).toContainText('uyku tulumu (12)');

    if (isMobile) await page.getByRole('button', { name: 'Menü' }).click();
    const language = page.getByRole('combobox', { name: 'Dil' });
    await language.focus();
    await language.selectOption('de');
    await expect(title).toHaveText('beste wandersocken');
    await expect(topics).toContainText('schlafsack (12)');
    await expect(page.locator('.dot')).toHaveCount(138);
    await expect(page.getByRole('combobox', { name: 'Sprache' })).toBeFocused();
    // The other page has the same data open, in the same language.
    await page.goto('/de/#/search-console');
    await expect(page.locator('main')).toContainText('beste wandersocken');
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
    await expect(page.locator('.search-label', { hasText: tag })).toBeVisible();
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
    // The numbers on the axis never run into each other.
    const ticks = await page.locator('.position-chart__tick').evaluateAll((texts) =>
      texts.map((text) => {
        const { left, right } = text.getBoundingClientRect();
        return { left, right };
      }),
    );
    for (const [i, tick] of ticks.entries())
      expect(tick.left).toBeGreaterThan(ticks[i - 1]?.right ?? -Infinity);
    // Nor do the names of the searches, and none leaves the chart.
    const { names, chart } = await page.locator('.position-chart').evaluate((chart) => {
      const box = (element: Element) => {
        const { left, right, top, bottom } = element.getBoundingClientRect();
        return { left, right, top, bottom };
      };
      return {
        names: [...chart.querySelectorAll('.search-label text')].map(box),
        chart: box(chart),
      };
    });
    expect(names.length).toBeGreaterThan(1);
    for (const [i, name] of names.entries()) {
      expect(name.left).toBeGreaterThanOrEqual(chart.left - 1);
      expect(name.right).toBeLessThanOrEqual(chart.right + 1);
      for (const other of names.slice(i + 1)) {
        const apart =
          name.right <= other.left ||
          other.right <= name.left ||
          name.bottom <= other.top + 6 ||
          other.bottom <= name.top + 6;
        expect(apart).toBe(true);
      }
    }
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

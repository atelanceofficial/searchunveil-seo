import { allowConsole, expect, test } from './support.ts';

/** Two tools begin on a real place. Each has its own pictures, named as in src/relief. */
const PLACES = [
  {
    route: 'all-searches',
    name: 'Everest Dağı ve Himalayalar',
    cut: 'everest',
    rtl: 'everest-rtl',
  },
  { route: 'search-console', name: 'Ganj Deltası', cut: 'delta', rtl: 'delta' },
] as const;

/** The name of the picture behind an address, without the hash the build gives it. */
const pictureIn = (address: string) =>
  /\/((?:everest|delta)[a-z-]*)-[\w-]{8}\.avif$/.exec(address)?.[1];

for (const { route, name, cut, rtl } of PLACES) {
  test.describe(`the relief on ${route}`, () => {
    test('lies behind the page, before and after a file is opened', async ({ page }) => {
      await page.goto(`/tr/#${route}`);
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
      const picture = relief.locator('> img');
      await expect(picture).toHaveCSS('opacity', '1');
      expect(await place()).toEqual(edgeToEdge);
      await expect(relief.getByText(name, { exact: true })).toBeVisible();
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

      // Where more contrast is asked for, the relief goes, and its room with it.
      const height = async () =>
        (await page.locator('.page-heading').boundingBox())?.height ?? Number.NaN;
      const withRelief = await height();
      await page.emulateMedia({ contrast: 'more' });
      await expect(relief).toBeHidden();
      expect(await height()).toBeLessThan(withRelief * 0.8);
      await page.emulateMedia({ contrast: null });

      await page.getByRole('button', { name: 'Örnek veriyi dene' }).click();
      const report = page.locator('main > .results');
      await expect(report).toBeVisible();
      await expect(picture).toBeVisible();
      expect(await place()).toEqual(edgeToEdge);
      await report.getByRole('button', { name: 'Kendi dosyalarımı aç' }).click({ trial: true });
      await page.emulateMedia({ contrast: 'more' });
      await expect(relief).toBeHidden();

      // On paper the relief is gone, and the title starts where the report starts.
      await page.emulateMedia({ contrast: null, media: 'print' });
      await expect(relief).toBeHidden();
      const start = async (selector: string) =>
        Math.round((await page.locator(selector).boundingBox())?.x ?? Number.NaN);
      expect(await start('main h1')).toBe(await start('main > .results'));
    });

    test('is lit from where a mouse is, but not when motion is unwelcome', async ({
      page,
      isMobile,
    }) => {
      const pictures = new Set<string>();
      page.on('request', (request) => {
        const picture = pictureIn(request.url());
        if (picture !== undefined) pictures.add(picture);
      });
      await page.goto(`/tr/#${route}`);
      await expect(page.locator('.relief')).toHaveAttribute('data-arrived', '');
      const lights = page.locator('.relief__lights img');
      if (isMobile) {
        // A phone has no pointer to follow, and fetches its own smaller picture alone.
        await expect(lights).toHaveCount(0);
        expect([...pictures]).toEqual([`${cut}-small`]);
        return;
      }
      await expect(lights).toHaveCount(2);
      await expect.poll(() => [...pictures]).toEqual([cut, `${cut}-top`, `${cut}-right`]);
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
      await expect.poll(() => [...pictures].at(-1)).toBe(`${cut}-small`);
      await expect(page.locator('.relief')).toHaveAttribute('data-arrived', '');
    });

    test('has no caption when its picture could not be loaded', async ({ page, isMobile }) => {
      allowConsole(page, /Failed to load resource/);
      await page.goto(`/tr/#${route}`);
      const source = page.getByRole('link', { name: 'Copernicus' });
      await expect(source).toBeVisible();
      // The connection is gone by the time the window changes its width and needs the other cut.
      await page.route(`**/${cut}*`, (route) => route.abort());
      await page.setViewportSize({ width: isMobile ? 1000 : 700, height: 800 });
      await expect(source).toBeHidden();
      await expect(page.locator('.relief > img')).toHaveCSS('opacity', '0');
      await expect(page.locator('.relief__lights')).toHaveCount(0);
    });

    test('has a picture for both reading directions', async ({ page, isMobile }) => {
      await page.goto(`/ar/#${route}`);
      const picture = page.locator('.relief > img');
      const shown = async () =>
        pictureIn(await picture.evaluate((image: HTMLImageElement) => image.currentSrc));
      await expect.poll(shown).toBe(isMobile ? `${cut}-small` : rtl);
      await expect(page.locator('.relief')).toHaveAttribute('data-arrived', '');
      if (isMobile) await page.getByRole('button', { name: 'القائمة' }).click();
      await page.getByRole('combobox', { name: 'اللغة' }).selectOption('en');
      await expect.poll(shown).toBe(isMobile ? `${cut}-small` : cut);
      await expect(page.locator('.relief')).toHaveAttribute('data-arrived', '');
    });
  });
}

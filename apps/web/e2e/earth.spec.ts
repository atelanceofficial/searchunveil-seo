import type { Page } from '@playwright/test';
import { expect, expectAccessible, holdAsset, test } from './support.ts';

test.use({ graphics: true });

/** The satellite pictures of the live Earth, in either size. */
const MAPS = /\/(?:day|night|clouds)(?:-small)?-[\w-]+\.(?:webp|avif)$/;

test.describe('before the live Earth', () => {
  test('shows the still Earth and a usable page before the live one arrives', async ({
    page,
    isMobile,
  }) => {
    const requests: string[] = [];
    page.on('request', (request) => {
      requests.push(new URL(request.url()).pathname);
    });
    // On an ordinary connection. When the browser cannot tell the speed, as in the test browser of
    // a fresh machine, it looks further ahead and may fetch the picture at the foot of the page.
    const network = await page.context().newCDPSession(page);
    await network.send('Network.enable');
    await network.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 20,
      downloadThroughput: 5_000_000,
      uploadThroughput: 5_000_000,
    });
    const release = await holdAsset(page, MAPS);
    const poster = page.locator('.globe-poster');
    const live = page.locator('canvas.globe');
    const controls = page.locator('.earth-controls');
    try {
      await page.goto('/tr/');
      await expect(page.locator('.showcase__summary')).toBeAttached();
      await expect
        .poll(() => poster.evaluate((img: HTMLImageElement) => img.naturalWidth))
        .toBe(960);
      await expect(poster).toBeVisible();
      expect(requests.filter((url) => url.includes('/poster-'))).toHaveLength(1);
      await expect.poll(() => requests.filter((url) => MAPS.test(url))).toHaveLength(3);
      // One size of the maps, no other tool, and no photograph from the foot of the page.
      expect(requests.filter((url) => MAPS.test(url) && url.includes('-small-'))).toHaveLength(
        isMobile ? 3 : 0,
      );
      const early = requests.filter((url) =>
        /\/(?:horizon|AllSearchesView|PageReviewView|VisibilityView|MentionsView)-/.test(url),
      );
      expect(early).toEqual([]);
      if (isMobile) {
        const menu = page.locator('.menu-button');
        await menu.click();
        await expect(page.locator('.site-nav')).toBeVisible();
        await menu.click();
      }
      await expect(page.locator('.hero__actions a').first()).toBeVisible();
      expect(await poster.boundingBox()).toEqual(await live.boundingBox());
      // The still picture is not the Earth of this moment, so the page doesn't say it is.
      await expect(controls).toBeHidden();
    } finally {
      release();
    }
    await expect(live).toHaveAttribute('data-ready', 'true');
    await expect(poster).toBeHidden();
    await expect(controls).toContainText('Dünya, şu an');
    await expect(controls).toBeVisible();
  });

  test('does not fetch the maps of the Earth or other tools on a direct log link', async ({
    page,
  }) => {
    const requests: string[] = [];
    page.on('request', (request) => {
      requests.push(new URL(request.url()).pathname);
    });
    await page.goto('/tr/#mentions');
    await page.getByLabel('Yanıt tarihi').fill('2025-12-18');
    await page.getByLabel('Yanıt tarihi').blur();
    await expect(page.locator('.mention-date time')).toHaveText('18 Ara 2025');
    expect(
      requests.filter(
        (url) =>
          MAPS.test(url) ||
          /\/(?:PageReviewView|VisibilityView|SearchConsoleView|AllSearchesView)-/.test(url),
      ),
    ).toEqual([]);
  });

  test('leaves the live Earth for later when a link leads to a lower section', async ({ page }) => {
    const requests: string[] = [];
    page.on('request', (request) => {
      requests.push(new URL(request.url()).pathname);
    });
    await page.goto('/#principles');
    await expect(page.locator('#principles-title')).toBeFocused();
    const photo = page.locator('.principles__photo img');
    await photo.scrollIntoViewIfNeeded();
    await expect.poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(1440);
    expect(requests.filter((url) => MAPS.test(url))).toEqual([]);
    await page.locator('.site-header .brand').click();
    await expect(page.locator('.globe')).toHaveAttribute('data-ready', 'true');
  });
});

test.describe('the Earth on the cover', () => {
  // Software drawing is slow, so these tests look at a small globe and few frames.
  test.use({ viewport: { width: 412, height: 700 }, deviceScaleFactor: 1 });

  /** What the globe shows, small enough to compare cheaply. */
  const picture = (page: Page) =>
    page.locator('canvas.globe').evaluate((canvas: HTMLCanvasElement) => {
      const small = document.createElement('canvas');
      small.width = small.height = 96;
      const context = small.getContext('2d');
      if (!context) throw new Error('Missing 2D canvas');
      context.drawImage(canvas, 0, 0, small.width, small.height);
      return Array.from(context.getImageData(0, 0, small.width, small.height).data);
    });
  /** The largest difference between two pictures, in steps of 255. */
  const difference = (one: number[], other: number[]) =>
    one.reduce((most, value, index) => Math.max(most, Math.abs(value - (other[index] ?? 0))), 0);
  const ready = (page: Page) =>
    expect(page.locator('canvas.globe')).toHaveAttribute('data-ready', 'true');

  test('appears, moves slowly and stops at a press', async ({ page }) => {
    await page.goto('/');
    await ready(page);
    const drawn = await picture(page);
    // A lit disc on a clear ground: the middle is opaque and the corners are empty.
    expect(drawn[(48 * 96 + 48) * 4 + 3]).toBe(255);
    expect(drawn[3]).toBe(0);
    await expect.poll(async () => difference(await picture(page), drawn)).toBeGreaterThan(20);

    // Whoever stops it on its way from the still picture sees this moment, not a place in between.
    await page.getByRole('button', { name: 'Pause globe animation' }).click();
    const play = page.getByRole('button', { name: 'Play globe animation' });
    await expect(play).toBeVisible();
    await expect(page.getByText('The Earth right now')).toBeVisible();
    const paused = await picture(page);
    await page.waitForTimeout(600);
    expect(difference(await picture(page), paused)).toBe(0);
    await expectAccessible(page);

    await play.click();
    await expect(page.getByRole('button', { name: 'Pause globe animation' })).toBeVisible();
    await expect.poll(async () => difference(await picture(page), paused)).toBeGreaterThan(4);
  });

  test('shows the daylight of this moment, still and with nothing to pause, for anyone who asks for less motion', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    /** Share of the disc in daylight, seen from the reader's own time zone. */
    const lookAt = async (time: string) => {
      await page.clock.setFixedTime(new Date(time));
      await page.goto('/');
      await page.reload();
      await ready(page);
      return picture(page);
    };
    const noon = await lookAt('2026-06-15T09:00:00Z');
    await page.waitForTimeout(600);
    expect(difference(await picture(page), noon)).toBe(0);
    await expect(page.getByRole('button', { name: /globe animation/ })).toHaveCount(0);
    await expect(page.locator('.globe-help')).toContainText('The Earth right now');
    expect(difference(await lookAt('2026-06-15T21:00:00Z'), noon)).toBeGreaterThan(60);
  });

  test('turns on a sideways drag and moves its slider along', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await ready(page);
    const surface = page.locator('.globe-drag');
    await surface.scrollIntoViewIfNeeded();
    const bounds = await surface.boundingBox();
    if (!bounds) throw new Error('Missing globe drag surface');
    const slider = page.locator('.globe-turn');
    await expect(slider).toHaveValue('0');
    const start = await picture(page);
    const x = bounds.x + bounds.width / 2;
    const y = bounds.y + bounds.height / 3;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + bounds.width / 4, y, { steps: 6 });
    await page.mouse.up();
    expect(Number(await slider.inputValue())).toBeGreaterThan(0);
    await expect.poll(async () => difference(await picture(page), start)).toBeGreaterThan(20);
  });

  test('turns by keyboard, and back again, without starting to move', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.clock.setFixedTime(new Date('2026-06-15T12:00:00Z'));
    await page.goto('/');
    await ready(page);
    const turn = page.getByRole('slider', { name: 'Rotate Earth', exact: true });
    await expect(turn).toHaveValue('0');
    const start = await picture(page);
    for (let i = 0; i < 6; i++) await turn.press('ArrowRight');
    await expect(turn).toHaveValue('6');
    await expect.poll(async () => difference(await picture(page), start)).toBeGreaterThan(20);
    const turned = await picture(page);
    await page.waitForTimeout(400);
    expect(difference(await picture(page), turned)).toBe(0);

    for (let i = 0; i < 6; i++) await turn.press('ArrowLeft');
    await expect(turn).toHaveValue('0');
    await expect.poll(async () => difference(await picture(page), start)).toBe(0);
  });
});

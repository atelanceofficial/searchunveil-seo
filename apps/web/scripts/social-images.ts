/**
 * Draws the picture that link previews show for each language's page (Open Graph and X cards):
 * the overview's own cover in that language, 1200 × 630, from the offline build, styled as a card by social-card.css.
 *
 *   npm run social --workspace @searchunveil/web
 *
 * Run it again whenever the cover or its words change, and commit the pictures it writes to
 * public/social/, which the builds publish at /social/searchunveil-<language>.jpg.
 */
import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { LOCALES } from '@searchunveil/core';

const web = fileURLToPath(new URL('..', import.meta.url));
const out = path.join(web, 'public', 'social');
const card = await readFile(path.join(web, 'scripts', 'social-card.css'), 'utf8');

const standalone = new URL('../dist-standalone/searchunveil.html', import.meta.url);
const browser = await chromium.launch();

try {
  const context = await browser.newContext({
    viewport: { width: 1200, height: 630 },
    // Drawn at twice the size and scaled down, so the globe and brand lettering stay sharp.
    deviceScaleFactor: 2,
    // A consistent view of Earth across every language.
    reducedMotion: 'reduce',
    colorScheme: 'dark',
  });
  const page = await context.newPage();
  await mkdir(out, { recursive: true });
  for (const locale of LOCALES) {
    standalone.searchParams.set('lang', locale);
    await page.goto(standalone.href);
    await page.locator('.hero__title').waitFor();
    await page.evaluate((styles) => {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(styles);
      document.adoptedStyleSheets = [sheet];
    }, card);
    await page.evaluate(() => document.fonts.ready);
    // A failed map load must not silently produce a card with an empty night sky.
    await page.locator('canvas.globe[data-ready="true"]').waitFor();
    // Wait for the card stylesheet to reposition the logo before capturing the frame.
    await page.waitForFunction(() => {
      const logo = document.querySelector('.site-header .brand')?.getBoundingClientRect();
      return logo && logo.left >= 60 && logo.right <= 1140 && logo.top >= 45;
    });
    const file = path.join(out, `searchunveil-${locale}.jpg`);
    await page.screenshot({ path: file, type: 'jpeg', quality: 90, scale: 'css' });
    process.stdout.write(`${path.relative(web, file)}\n`);
  }
} finally {
  await browser.close();
}

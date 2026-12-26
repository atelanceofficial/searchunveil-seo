/* global document, CSSStyleSheet, HTMLCanvasElement */
/**
 * Draws the picture at the top of the READMEs: the name beside the Earth, seen from space.
 * It says nothing in one language only, so both READMEs share it.
 *
 *   npm run build:standalone && node scripts/brand/github-cover.js
 *
 * It photographs the app itself, so the lettering, the logo and the Earth are the real ones.
 */
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const root = new URL('../../', import.meta.url);
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    locale: 'en',
    viewport: { width: 1240, height: 420 },
    deviceScaleFactor: 1.5,
  });
  // Without a live globe the cover keeps its still picture, the same at any time of day.
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto(new URL('apps/web/dist-standalone/searchunveil.html', root).href);
  await page.locator('canvas.globe[data-ready="fallback"]').waitFor();
  await page.evaluate(async () => {
    const style = new CSSStyleSheet();
    style.replaceSync(`
      header.site-header, .hero__copy, .agent-setup, .hero ~ *, .site-footer, .earth-controls {display:none}
      .hero {height:420px;border:0}
      .hero__inner {display:block;max-width:none;min-height:0;height:100%;padding:0}
      .hero__art {position:absolute;inset:0;margin:0}
      .hero__globe {top:50%;left:988px;width:640px}
      .hero .brand {position:absolute;left:72px;top:50%;translate:0 -50%;max-width:none}
      .hero .brand__name {font-size:104px;line-height:1}
      .hero .brand__byline {display:none}
    `);
    document.adoptedStyleSheets = [style];
    document.querySelector('.hero').append(document.querySelector('.brand'));
    await document.fonts.ready;
    await document.querySelector('.globe-poster').decode();
  });
  await page.locator('.hero').screenshot({
    path: fileURLToPath(new URL('assets/searchunveil-overview.jpg', root)),
    type: 'jpeg',
    quality: 92,
  });
} finally {
  await browser.close();
}

/* global document, CSSStyleSheet */
/**
 * Run after npm run build:standalone with Playwright Chromium installed.
 * The cover reuses the app's actual canvas, brand mark, fonts and agent icons.
 */
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const root = new URL('../../', import.meta.url);
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    locale: 'en',
    viewport: { width: 1240, height: 394 },
    deviceScaleFactor: 1.5,
    reducedMotion: 'reduce',
  });
  await page.goto(new URL('apps/web/dist-standalone/searchunveil.html', root).href);
  await page.locator('canvas.globe[data-ready="true"]').waitFor();
  await page.evaluate(async () => {
    const style = new CSSStyleSheet();
    style.replaceSync(`
      header.site-header, .hero__copy, .hero ~ *, .site-footer, .globe-help, .globe-turn, .globe-drag {display:none}
      .hero__inner {display:block;height:394px}
      .hero__art {position:absolute;left:746px;top:0;width:430px;height:394px;margin:0}
      .hero__globe {inset:-3% -32%}
      .agent-setup {position:absolute;left:76px;bottom:60px;min-height:0;padding:0;border:0}
      .agent-setup__label,.agent-setup .agent-setup__install{display:none}
      .agent-setup__tools {gap:48px}
      .agent-name {font-size:23px}
      .hero .brand {position:absolute;left:54px;top:79px;gap:11px}
      .hero .brand-mark {width:103px;height:103px}
      .hero .brand__name {font-size:99px;letter-spacing:-.042em;font-weight:560}
      .hero .brand__byline {display:none}
      .hero .brand__initial { -webkit-text-fill-color: currentColor; margin:0; }
      .hero .brand__initial::before {display:none}
      .hero .brand__accent {margin-left:.03em;font-family:"Newsreader Variable",serif;font-weight:400;font-style:italic}
      .hero .strap {position:absolute;left:76px;top:198px;font-size:27px;letter-spacing:-.012em;color:#c0c7cf}
    `);
    document.adoptedStyleSheets = [style];
    const hero = document.querySelector('.hero');
    hero.append(document.querySelector('.brand'));
    const strap = document.createElement('p');
    strap.className = 'strap';
    strap.textContent = 'SEO audits   ·   Search Console   ·   AI visibility';
    hero.append(strap);
    await document.fonts.ready;
  });
  await page.locator('.hero').screenshot({
    path: fileURLToPath(new URL('assets/searchunveil-overview.jpg', root)),
    type: 'jpeg',
    quality: 95,
  });
} finally {
  await browser.close();
}

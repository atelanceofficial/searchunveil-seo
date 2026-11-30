/**
 * Draws the picture that link previews show for each language's page (Open Graph and X cards):
 * the overview's own cover in that language, 1200 × 630, from the app running on Vite's
 * development server, styled as a card by social-card.css.
 *
 *   npm run social --workspace @searchunveil/web
 *
 * Run it again whenever the cover or its words change, and commit the pictures it writes to
 * public/social/, which the builds publish at /social/searchunveil-<language>.jpg.
 */
import { mkdir, readFile } from 'node:fs/promises';
import type { AddressInfo } from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { LOCALES } from '@searchunveil/core';
import { createServer } from 'vite';

const web = fileURLToPath(new URL('..', import.meta.url));
const out = path.join(web, 'public', 'social');
const card = await readFile(path.join(web, 'scripts', 'social-card.css'), 'utf8');

const vite = await createServer({
  root: web,
  configFile: path.join(web, 'vite.config.ts'),
  logLevel: 'warn',
  server: { port: 0, host: '127.0.0.1', hmr: false },
});
await vite.listen();
const { port } = vite.httpServer?.address() as AddressInfo;
const browser = await chromium.launch();

try {
  const context = await browser.newContext({
    viewport: { width: 1200, height: 630 },
    // Drawn at twice the size and scaled down, so fine threads and letters stay smooth.
    deviceScaleFactor: 2,
    // The threads at rest, fully drawn, and no button to pause them.
    reducedMotion: 'reduce',
    colorScheme: 'dark',
  });
  const page = await context.newPage();
  await mkdir(out, { recursive: true });
  for (const locale of LOCALES) {
    await page.goto(`http://127.0.0.1:${String(port)}/?lang=${locale}`);
    await page.locator('.hero__title').waitFor();
    await page.addStyleTag({ content: card });
    await page.evaluate(() => document.fonts.ready);
    // The threads are painted again once their canvas takes the card's size.
    await page.waitForTimeout(600);
    const file = path.join(out, `searchunveil-${locale}.jpg`);
    await page.screenshot({ path: file, type: 'jpeg', quality: 90, scale: 'css' });
    process.stdout.write(`${path.relative(web, file)}\n`);
  }
} finally {
  await browser.close();
  await vite.close();
}

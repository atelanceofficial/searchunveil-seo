/**
 * Export the renderer's first frame for the HTML cover, before the three live maps arrive.
 * Run after building the standalone file, and commit the result whenever the globe changes.
 *   node apps/web/scripts/globe-assets.ts
 */
import { readFile, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const source = new URL('../dist-standalone/searchunveil.html', import.meta.url);
const output = new URL('../src/art/earth/first-frame.webp', import.meta.url);
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1024, height: 800 },
    reducedMotion: 'reduce',
    deviceScaleFactor: 1,
  });
  await page.goto(source.href);
  // All breakpoints scale the scene by height. Allow a little extra width for the widest crop.
  await page.locator('.hero__globe').evaluate((box) => {
    box.style.width = '736px';
    box.style.height = '460px';
  });
  await page.waitForFunction(() => {
    const c = document.querySelector<HTMLCanvasElement>('.globe[data-ready=true]');
    return c?.width === 736 && c.height === 460;
  });
  const frame = await page.locator('canvas.globe').evaluate((canvas: HTMLCanvasElement) => {
    const context = canvas.getContext('2d');
    if (!context?.getImageData(368, 230, 1, 1).data[3]) {
      throw new Error('The live map did not render.');
    }
    // Bake the faint outer glow against the cover colour. An alpha plane for the
    // nearly transparent pixels outside the disc would quadruple the download.
    context.resetTransform();
    context.globalCompositeOperation = 'destination-over';
    context.fillStyle = '#080e19';
    context.fillRect(0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/webp', 0.8);
  });
  if (!frame.startsWith('data:image/webp;base64,')) throw new Error('WebP encoding failed.');
  await writeFile(output, Buffer.from(frame.slice(frame.indexOf(',') + 1), 'base64'));
  // Compact network variants for narrow screens. Leave the original NASA maps
  // in the standalone file and on larger displays. Light and cloud samples are
  // single-channel in the renderer, so those textures need no colour information.
  for (const [name, width, quality] of [
    ['blue-marble', 1536, 0.81],
    ['black-marble', 1536, 0.87],
    ['clouds', 896, 0.75],
  ] as const) {
    const data = await readFile(new URL(name + '.webp', output), 'base64');
    const encoded = await page.evaluate(
      async ({ data, width, name, quality }) => {
        const img = new Image();
        img.src = 'data:image/webp;base64,' + data;
        await img.decode();
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = width / 2;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Missing canvas context.');
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, width / 2);
        if (name !== 'blue-marble') {
          const buffer = ctx.getImageData(0, 0, width, width / 2);
          for (let i = 0; i < buffer.data.length; i += 4) {
            const red = buffer.data[i] ?? 0;
            buffer.data[i] =
              buffer.data[i + 1] =
              buffer.data[i + 2] =
                name === 'black-marble' && red < 19 ? 0 : red;
          }
          ctx.putImageData(buffer, 0, 0);
        }
        return canvas.toDataURL('image/webp', quality);
      },
      { data, width, name, quality },
    );
    if (!encoded.startsWith('data:image/webp;base64,')) throw new Error('WebP encoding failed.');
    await writeFile(
      new URL(name + '-small.webp', output),
      Buffer.from(encoded.slice(encoded.indexOf(',') + 1), 'base64'),
    );
  }
} finally {
  await browser.close();
}

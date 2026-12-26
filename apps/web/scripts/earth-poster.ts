/**
 * Draws the still picture that the first page opens with, before the live Earth takes over, with
 * the app's own renderer. Run it whenever the renderer, the maps or POSTER in src/earth/sun.ts
 * change, and commit the result.
 *
 *   node apps/web/scripts/earth-poster.ts
 */
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import type { createEarth as CreateEarth } from '../src/earth/renderer.ts';
import type * as Sun from '../src/earth/sun.ts';

const SIZE = 960;
/** Drawn larger and scaled down, so the edge and the small clouds stay smooth. */
const DETAIL = 2;

const output = new URL('../src/earth/poster.webp', import.meta.url);
const server = await createServer({
  configFile: false,
  root: fileURLToPath(new URL('..', import.meta.url)),
  server: { port: 0, host: '127.0.0.1' },
  appType: 'custom',
  logLevel: 'error',
});
await server.listen();
const address = server.resolvedUrls?.local[0];
if (address === undefined) throw new Error('The development server did not start.');
// A computer without a graphics chip draws the same picture in software.
const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
try {
  const page = await browser.newPage();
  await page.route(address, (route) =>
    route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Earth</title>' }),
  );
  await page.goto(address);
  const picture = await page.evaluate(
    async ({ size, detail }) => {
      const load = (path: string): Promise<unknown> => import(/* @vite-ignore */ path);
      const { createEarth } = (await load('/src/earth/renderer.ts')) as {
        createEarth: typeof CreateEarth;
      };
      const { FILL, POSTER } = (await load('/src/earth/sun.ts')) as typeof Sun;
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = size * detail;
      // The renderer refuses slow graphics for visitors, but here time doesn't matter.
      const open = canvas.getContext.bind(canvas) as (kind: string, options: object) => unknown;
      Object.defineProperty(canvas, 'getContext', {
        value: (kind: string, options: object) =>
          open(kind, {
            ...options,
            failIfMajorPerformanceCaveat: false,
            preserveDrawingBuffer: true,
          }),
      });
      const maps = {
        day: '/src/earth/day.webp',
        night: '/src/earth/night.webp',
        clouds: '/src/earth/clouds.avif',
      };
      const earth = await createEarth(canvas, maps, new AbortController().signal);
      const middle = (size * detail) / 2;
      earth.place(middle, middle, middle * FILL);
      earth.draw({ ...POSTER, drift: 0 });
      const small = document.createElement('canvas');
      small.width = small.height = size;
      const context = small.getContext('2d');
      if (context === null) throw new Error('No canvas to scale the picture on.');
      context.imageSmoothingQuality = 'high';
      context.drawImage(canvas, 0, 0, size, size);
      earth.dispose();
      return small.toDataURL('image/webp', 0.84);
    },
    { size: SIZE, detail: DETAIL },
  );
  const [kind, data] = picture.split(',');
  if (kind !== 'data:image/webp;base64' || data === undefined) throw new Error('No WebP picture.');
  await writeFile(output, Buffer.from(data, 'base64'));
  process.stdout.write(
    `src/earth/poster.webp: ${String(Math.round((data.length * 3) / 4096))} KB\n`,
  );
} finally {
  await browser.close();
  await server.close();
}

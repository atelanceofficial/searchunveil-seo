/**
 * Writes SearchUnveil's language pages into a finished build, after `vite build`:
 *
 *   node scripts/prerender.ts dist             the static build
 *   node scripts/prerender.ts dist-server --server   the server build
 *
 * The root gets the English overview and each other language a folder of its own (`tr/` …),
 * every page with the app's own markup already in it and the head that describes it; next to
 * them go robots.txt, sitemap.xml and llms.txt. The app runs in a document made for it here
 * (jsdom), loaded through Vite, so the pages say exactly what the app shows. SITE_URL names the
 * address the pages are published at; by default, SearchUnveil online.
 */
import { createHash } from 'node:crypto';
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';
import { createServer, type Manifest } from 'vite';

/** What src/prerender.tsx offers this script (it is loaded through Vite, so typed here). */
interface Prerender {
  readonly SEARCHUNVEIL_ONLINE: string;
  siteAddress(value: string): string;
  buildSite(options: {
    readonly site: string;
    readonly template: string;
    readonly updated: string;
    readonly assets: ReadonlyMap<string, string>;
  }): Promise<readonly { readonly path: string; readonly content: string }[]>;
}

const [folder, ...flags] = process.argv.slice(2);
if (folder === undefined) {
  throw new Error('Usage: node scripts/prerender.ts <build folder> [--server]');
}
const web = fileURLToPath(new URL('..', import.meta.url));
const out = path.resolve(web, folder);
const template = await readFile(path.join(out, 'index.html'), 'utf8');
// Resolve preferences before the stylesheet or app can paint a different theme.
// Leave system defaults to CSS if storage is missing, inaccessible or obsolete.
const earlyTheme = `try {
  const theme = localStorage.getItem('searchunveil:v1:theme');
  if (theme === 'dark' || theme === 'light') document.documentElement.dataset.theme = theme;
} catch {}`;
const language = (await readFile(path.join(out, 'language.js'), 'utf8')).replaceAll('\r\n', '\n');

/** Use one hashed script, including the redirect only on the language chooser. */
function beforePaint(html: string, root: boolean, preload = ''): string {
  const source = '<script src="./language.js"></script>';
  const script = root ? language + '\n' + earlyTheme : earlyTheme + preload;
  const policy = "script-src 'self'";
  const meta = /<meta http-equiv="Content-Security-Policy"[^>]*>/;
  if (
    html.includes(source) !== root ||
    !meta.exec(html)?.[0].includes(policy) ||
    /<\/script/i.test(script)
  ) {
    throw new Error('Unexpected preference script or script policy.');
  }
  const hash = createHash('sha256').update(script).digest('base64');
  return html
    .replace(source, '')
    .replace(policy, () => `${policy} 'sha256-${hash}'`)
    .replace(meta, (tag) => `${tag}\n    <script>${script}</script>`);
}

const manifestPath = path.join(out, 'prerender-assets.json');
const manifest = JSON.parse(await readFile(manifestPath, 'utf8')) as Manifest;
const assets = new Map(
  Object.entries(manifest).map(([source, entry]) => ['/' + source, entry.file]),
);

// The day the pages were built; SOURCE_DATE_EPOCH (seconds) fixes it for reproducible builds.
const epoch = process.env['SOURCE_DATE_EPOCH'];
const updated = new Date(epoch === undefined ? Date.now() : Number(epoch) * 1000)
  .toISOString()
  .slice(0, 10);

// A document for the app to render in. Nothing in it runs after the first render: there are no
// frames, no observers and no motion, so the pages hold the app as it first appears.
const dom = new JSDOM('<!doctype html><html><head></head><body></body></html>', {
  url: 'https://searchunveil.invalid/',
});
const { window } = dom;
const inert = () => undefined;
class Unobserved {
  observe = inert;
  unobserve = inert;
  disconnect = inert;
  takeRecords = () => [];
}
Object.assign(window, {
  matchMedia: (media: string) => ({
    matches: false,
    media,
    onchange: null,
    addEventListener: inert,
    removeEventListener: inert,
    addListener: inert,
    removeListener: inert,
    dispatchEvent: () => false,
  }),
  requestAnimationFrame: () => 0,
  cancelAnimationFrame: inert,
  IntersectionObserver: Unobserved,
  ResizeObserver: Unobserved,
});
for (const name of [
  'window',
  'document',
  'navigator',
  'location',
  'history',
  'localStorage',
  'sessionStorage',
  'DOMParser',
  'Node',
  'Element',
  'HTMLElement',
  'SVGElement',
  'Event',
  'CustomEvent',
  'getComputedStyle',
  'matchMedia',
  'requestAnimationFrame',
  'cancelAnimationFrame',
  'IntersectionObserver',
  'ResizeObserver',
  'MutationObserver',
] as const) {
  Object.defineProperty(globalThis, name, {
    value: name === 'window' ? window : window[name],
    configurable: true,
    writable: true,
  });
}

const vite = await createServer({
  root: web,
  mode: flags.includes('--server') ? 'server' : 'production',
  configFile: path.join(web, 'vite.config.ts'),
  logLevel: 'warn',
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, ws: false },
  optimizeDeps: { noDiscovery: true, include: [] },
});

try {
  const prerender = (await vite.ssrLoadModule('/src/prerender.tsx')) as Prerender;
  const site = prerender.siteAddress(process.env['SITE_URL'] ?? prerender.SEARCHUNVEIL_ONLINE);
  const files = await prerender.buildSite({ site, template, updated, assets });
  for (const file of files) {
    const target = path.join(out, file.path);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(
      target,
      file.path.endsWith('.html')
        ? beforePaint(file.content, file.path === 'index.html')
        : file.content,
    );
  }
  const livePage = path.join(out, 'live', 'index.html');
  // Only the live page needs this artwork. Start precisely one image before the
  // app loads, taking the saved preference ahead of the system colour scheme.
  const day = assets.get('/src/art/lens-day.webp');
  const night = assets.get('/src/art/lens-night.webp');
  if (!day || !night) throw new Error('Missing live search illustration.');
  const preload = `
{
  const theme = document.documentElement.dataset.theme;
  const dark = theme ? theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  const link = document.createElement('link');
  link.rel = 'preload';
  link.as = 'image';
  link.href = dark ? '../${night}' : '../${day}';
  document.head.append(link);
}`;
  await writeFile(livePage, beforePaint(await readFile(livePage, 'utf8'), false, preload));
  await unlink(manifestPath);
  process.stdout.write(
    `Language pages for ${site}: ${files.map((file) => file.path).join(', ')}\n`,
  );
} finally {
  await vite.close();
  window.close();
}

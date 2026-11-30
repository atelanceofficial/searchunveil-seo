import { mkdtemp, mkdir, writeFile } from 'node:fs/promises';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { FetchError } from './fetch-page.ts';
import { RateLimiter } from './rate-limit.ts';
import { brotliDecompressSync, gunzipSync } from 'node:zlib';
import { acceptedEncoding, createApp, type AppOptions } from './server.ts';

const FACTS = {
  requestedUrl: 'https://example.com/',
  finalUrl: 'https://example.com/',
  status: 200,
  redirects: [],
  elapsedMs: 10,
  bytes: 20,
  contentType: 'text/html',
  contentEncoding: null,
  xRobotsTag: null,
  hsts: true,
  robotsTxt: null,
};

let staticDir = '';
const BIG_SCRIPT = 'console.log("SearchUnveil reviews pages by their address");\n'.repeat(300);

/** A raw request, so that the bytes on the wire can be seen before any decompressing. */
function raw(url: string, headers: Record<string, string>, method = 'GET') {
  return new Promise<{ headers: http.IncomingHttpHeaders; body: Buffer }>((resolve, reject) => {
    const request = http.request(url, { method, headers }, (response) => {
      const chunks: Buffer[] = [];
      response.on('data', (chunk: Buffer) => chunks.push(chunk));
      response.on('end', () => {
        resolve({ headers: response.headers, body: Buffer.concat(chunks) });
      });
    });
    request.on('error', reject);
    request.end();
  });
}

async function start(options: Partial<AppOptions> = {}) {
  const server = createApp({
    staticDir,
    fetchPage: (address) => {
      if (address === 'private.example') {
        return Promise.reject(new FetchError('blocked-address'));
      }
      return Promise.resolve({ html: '<html></html>', http: { ...FACTS, requestedUrl: address } });
    },
    ...options,
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  return { server, base: `http://127.0.0.1:${String((server.address() as AddressInfo).port)}` };
}

const servers: http.Server[] = [];
let base = '';

beforeAll(async () => {
  staticDir = await mkdtemp(path.join(tmpdir(), 'searchunveil-static-'));
  await mkdir(path.join(staticDir, 'assets'));
  await writeFile(path.join(staticDir, 'index.html'), '<!doctype html><title>App</title>');
  await writeFile(path.join(staticDir, 'assets', 'app-1a2b.js'), 'console.log(1)');
  await writeFile(path.join(staticDir, 'assets', 'big-3c4d.js'), BIG_SCRIPT);
  await writeFile(path.join(staticDir, 'assets', 'font-5e6f.woff2'), BIG_SCRIPT);
  await mkdir(path.join(staticDir, 'tr'));
  await writeFile(
    path.join(staticDir, 'tr', 'index.html'),
    '<!doctype html><title>Uygulama</title>',
  );
  await mkdir(path.join(staticDir, 'social'));
  await writeFile(path.join(staticDir, 'social', 'searchunveil-tr.jpg'), 'jpeg');
  await writeFile(path.join(staticDir, 'sitemap.xml'), '<?xml version="1.0"?><urlset/>');
  await writeFile(path.join(tmpdir(), 'searchunveil-secret.txt'), 'secret');
  const app = await start();
  servers.push(app.server);
  base = app.base;
});

afterAll(async () => {
  await Promise.all(
    servers.map(
      (server) =>
        new Promise((resolve) => {
          server.close(resolve);
        }),
    ),
  );
});

function post(url: string, body: unknown, headers: Record<string, string> = {}) {
  return fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

describe('acceptedEncoding', () => {
  it('prefers Brotli, then gzip, among what a browser accepts', () => {
    expect(acceptedEncoding('gzip, deflate, br, zstd')).toBe('br');
    expect(acceptedEncoding('gzip, deflate')).toBe('gzip');
    expect(acceptedEncoding('br;q=0, gzip;q=0.5')).toBe('gzip');
    expect(acceptedEncoding('BR')).toBe('br');
    expect(acceptedEncoding('*')).toBe('br');
    expect(acceptedEncoding('*, br;q=0')).toBe('gzip');
    expect(acceptedEncoding('identity')).toBeNull();
    expect(acceptedEncoding('gzip;q=0')).toBeNull();
    expect(acceptedEncoding(undefined)).toBeNull();
  });
});

describe('the server', () => {
  it('sends text compressed, the best way the browser accepts, and fonts as they are', async () => {
    const url = `${base}/assets/big-3c4d.js`;
    const br = await raw(url, { 'accept-encoding': 'gzip, deflate, br' });
    expect([br.headers['content-encoding'], br.headers.vary]).toEqual(['br', 'accept-encoding']);
    expect(Number(br.headers['content-length'])).toBe(br.body.length);
    expect(br.body.length).toBeLessThan(BIG_SCRIPT.length / 10);
    expect(brotliDecompressSync(br.body).toString()).toBe(BIG_SCRIPT);
    expect(br.headers['cache-control']).toContain('immutable');

    const gz = await raw(url, { 'accept-encoding': 'gzip' });
    expect(gz.headers['content-encoding']).toBe('gzip');
    expect(gunzipSync(gz.body).toString()).toBe(BIG_SCRIPT);

    const plain = await raw(url, {});
    expect(plain.headers['content-encoding']).toBeUndefined();
    expect(plain.headers.vary).toBe('accept-encoding');
    expect(plain.body.toString()).toBe(BIG_SCRIPT);

    const head = await raw(url, { 'accept-encoding': 'br' }, 'HEAD');
    expect(head.headers['content-length']).toBe(br.headers['content-length']);
    expect(head.body.length).toBe(0);

    // Too small to gain anything: sent as it is.
    const tiny = await raw(`${base}/assets/app-1a2b.js`, { 'accept-encoding': 'br' });
    expect(tiny.headers['content-encoding']).toBeUndefined();

    const font = await raw(`${base}/assets/font-5e6f.woff2`, { 'accept-encoding': 'br' });
    expect(font.headers['content-encoding']).toBeUndefined();
    expect(font.headers.vary).toBeUndefined();
  });

  it('says what it offers', async () => {
    const response = await fetch(`${base}/api/health`);
    expect(await response.json()).toEqual({ fetch: true, visibility: false });
    expect(response.headers.get('cache-control')).toBe('no-store');
  });

  it('serves the app with security headers, and nothing outside it', async () => {
    const page = await fetch(`${base}/`);
    expect(page.status).toBe(200);
    expect(page.headers.get('content-type')).toBe('text/html; charset=utf-8');
    expect(page.headers.get('content-security-policy')).toBe("frame-ancestors 'none'");
    expect(page.headers.get('x-content-type-options')).toBe('nosniff');
    expect(page.headers.get('cache-control')).toBe('no-cache');

    const asset = await fetch(`${base}/assets/app-1a2b.js`);
    expect(asset.headers.get('cache-control')).toContain('immutable');

    for (const attempt of [
      '/../searchunveil-secret.txt',
      '/%2e%2e/searchunveil-secret.txt',
      '/assets/../../searchunveil-secret.txt',
      '/assets',
      '/missing.js',
      '/%E0%A4%A',
    ]) {
      const response = await fetch(`${base}${attempt}`);
      expect([400, 404], attempt).toContain(response.status);
    }
    expect((await fetch(`${base}/`, { method: 'DELETE' })).status).toBe(405);
  });

  it('serves each language at its own folder, and sends a folder without its slash there', async () => {
    const page = await fetch(`${base}/tr/`);
    expect(page.status).toBe(200);
    expect(page.headers.get('content-type')).toBe('text/html; charset=utf-8');
    expect(await page.text()).toContain('Uygulama');

    const redirect = await fetch(`${base}/tr?address=example.com`, { redirect: 'manual' });
    expect(redirect.status).toBe(301);
    expect(redirect.headers.get('location')).toBe('/tr/?address=example.com');
    expect(redirect.headers.get('x-content-type-options')).toBe('nosniff');

    for (const missing of ['/assets/', '/missing/', '/tr/missing.html']) {
      expect((await fetch(`${base}${missing}`)).status, missing).toBe(404);
    }

    const sitemap = await fetch(`${base}/sitemap.xml`);
    expect(sitemap.headers.get('content-type')).toBe('application/xml; charset=utf-8');

    // Link previews on other sites show the picture from here.
    const picture = await fetch(`${base}/social/searchunveil-tr.jpg`);
    expect(picture.headers.get('content-type')).toBe('image/jpeg');
    expect(picture.headers.get('cross-origin-resource-policy')).toBe('cross-origin');
    expect((await fetch(`${base}/`)).headers.get('cross-origin-resource-policy')).toBe(
      'same-origin',
    );
  });

  it('fetches a page by its address', async () => {
    const response = await post(`${base}/api/page`, { address: 'example.com' });
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      html: '<html></html>',
      http: { requestedUrl: 'example.com' },
    });
  });

  it('explains fetch failures with a code', async () => {
    const response = await post(`${base}/api/page`, { address: 'private.example' });
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: 'blocked-address' });
  });

  it('accepts only JSON from its own pages', async () => {
    expect((await post(`${base}/api/page`, { address: 7 })).status).toBe(400);
    expect((await post(`${base}/api/page`, 'not json')).status).toBe(400);
    expect(
      (await post(`${base}/api/page`, { address: 'a.com' }, { 'content-type': 'text/plain' }))
        .status,
    ).toBe(415);
    expect(
      (await post(`${base}/api/page`, { address: 'a.com' }, { origin: 'https://evil.example' }))
        .status,
    ).toBe(403);
    expect((await post(`${base}/api/page`, { address: 'a.com' }, { origin: base })).status).toBe(
      200,
    );
    expect((await fetch(`${base}/api/page`)).status).toBe(405);
    expect((await post(`${base}/api/nothing`, {})).status).toBe(404);
    const huge = await post(`${base}/api/page`, { address: 'x'.repeat(10_000) });
    expect(huge.status).toBe(413);
  });

  it('needs no API key, offers only page fetching, and limits how often it runs', async () => {
    const limited = await start({ limits: { pagesPerMinute: 2 } });
    servers.push(limited.server);
    expect((await post(`${limited.base}/api/analyze`, {})).status).toBe(404);
    expect((await post(`${limited.base}/api/page`, { address: 'a.com' })).status).toBe(200);
    expect((await post(`${limited.base}/api/page`, { address: 'a.com' })).status).toBe(200);
    const refused = await post(`${limited.base}/api/page`, { address: 'a.com' });
    expect(refused.status).toBe(429);
    expect(await refused.json()).toEqual({ error: 'rate-limited' });
  });
});

describe('RateLimiter', () => {
  it('allows a number of uses per window, per key', () => {
    let now = 0;
    const limiter = new RateLimiter(2, 1000, () => now);
    expect([limiter.take('a'), limiter.take('a'), limiter.take('a')]).toEqual([true, true, false]);
    expect(limiter.take('b')).toBe(true);
    now = 1000;
    expect(limiter.take('a')).toBe(true);
  });
});

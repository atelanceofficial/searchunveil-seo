import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import http from 'node:http';
import net, { type AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { fetchPage, type FetchedPage } from './fetch-page.ts';
import { PageBudget } from './page-budget.ts';
import { RateLimiter } from './rate-limit.ts';
import { createApp, type AppOptions } from './server.ts';

/** What keeps one visitor, or one hostile page, from taking the server from everyone else. */

const KILOBYTE = 1024;
const PAGE = `<!doctype html><title>Big</title>${'x'.repeat(200 * KILOBYTE)}`;
/** Written as JSON, this takes six times its size: every character becomes an escape. */
const ESCAPED = `<!doctype html><title>Ğ "\\ 🧵</title>${'\u0001🧵'.repeat(60 * KILOBYTE)}`;

const servers: http.Server[] = [];
let site = '';
let staticDir = '';

async function listen(server: http.Server): Promise<string> {
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  servers.push(server);
  return `http://127.0.0.1:${String((server.address() as AddressInfo).port)}`;
}

/** The app, fetching for real from the site below. */
const start = (options: Partial<AppOptions> = {}) =>
  listen(
    createApp({
      staticDir,
      fetchPage: (address, signal, hold) =>
        fetchPage(address, { signal, hold, allowPrivateNetwork: true }),
      ...options,
    }),
  );

const review = (base: string, address: string, headers: Record<string, string> = {}) =>
  fetch(`${base}/api/page`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify({ address }),
  });

/** Sends a request exactly as written, which fetch and browsers would tidy first. */
function sendRaw(base: string, lines: readonly string[]): Promise<string> {
  return new Promise((resolve, reject) => {
    const socket = net.connect(Number(new URL(base).port), '127.0.0.1');
    let answer = '';
    socket.on('data', (chunk: Buffer) => {
      answer += chunk.toString('latin1');
    });
    socket.on('end', () => {
      resolve(answer);
    });
    socket.on('error', reject);
    socket.write([...lines, 'connection: close', '', ''].join('\r\n'));
  });
}

beforeAll(async () => {
  staticDir = await mkdtemp(path.join(tmpdir(), 'searchunveil-limits-'));
  await writeFile(path.join(staticDir, 'index.html'), '<!doctype html><title>App</title>');
  await mkdir(path.join(staticDir, 'tr'));
  await writeFile(path.join(staticDir, 'tr', 'index.html'), '<!doctype html><title>TR</title>');
  site = await listen(
    http.createServer((request, response) => {
      switch (request.url ?? '') {
        case '/big':
          response
            .writeHead(200, { 'content-type': 'text/html', 'content-encoding': 'gzip' })
            .end(gzipSync(PAGE));
          break;
        case '/escaped':
          response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(ESCAPED);
          break;
        case '/moved':
          // A redirect whose body never ends.
          response.writeHead(302, { location: '/small' });
          response.write('x'.repeat(64 * KILOBYTE));
          break;
        case '/small':
          response.writeHead(200, { 'content-type': 'text/html' }).end('<!doctype html><p>Hi</p>');
          break;
        case '/never':
          break;
        default:
          response.writeHead(404).end();
      }
    }),
  );
});

afterAll(async () => {
  await Promise.all(
    servers.map((server) => {
      server.closeAllConnections();
      return new Promise((resolve) => server.close(resolve));
    }),
  );
});

describe('the limit per visitor', () => {
  it('can’t be escaped by writing another address in the headers', async () => {
    const base = await start({
      limits: { pagesPerMinute: 2 },
      proxy: { kind: 'hops', count: 1 },
    });
    const statuses: number[] = [];
    for (const forged of ['1.1.1.1', '2.2.2.2', '3.3.3.3']) {
      const reply = await review(base, `${site}/small`, {
        'x-forwarded-for': `${forged}, 9.9.9.9`,
      });
      statuses.push(reply.status);
    }
    expect(statuses).toEqual([200, 200, 429]);
    const other = await review(base, `${site}/small`, { 'x-forwarded-for': '9.9.9.8' });
    expect(other.status).toBe(200);
  });

  it('remembers a bounded number of visitors, the most recent ones', () => {
    let now = 0;
    const limiter = new RateLimiter(1, 1000, () => now, 3);
    for (const key of ['a', 'b', 'c', 'd', 'e']) limiter.take(key);
    expect(limiter.size).toBe(3);
    expect(limiter.take('e')).toBe(false);
    expect(limiter.take('a')).toBe(true);
    now = 2000;
    expect(limiter.take('f')).toBe(true);
    expect(limiter.size).toBe(1);
  });
});

describe('the budget for pages', () => {
  it('counts pages and bytes, for each visitor and for all, and gives them back once', () => {
    const budget = new PageBudget({
      pagesPerVisitor: 1,
      pages: 2,
      bytes: 100,
      bytesPerVisitor: 100,
    });
    const a = budget.open('a');
    expect(budget.open('a')).toBeNull();
    const b = budget.open('b');
    expect(budget.open('c')).toBeNull();
    expect([a?.hold(60), b?.hold(60), b?.hold(40)]).toEqual([true, false, true]);
    expect(budget.used).toEqual({ pages: 2, bytes: 100, visitors: 2 });
    a?.release();
    a?.release();
    expect(a?.hold(1)).toBe(false);
    expect(budget.used).toEqual({ pages: 1, bytes: 40, visitors: 1 });
    expect(budget.open('c')).not.toBeNull();
  });

  it('never lets one visitor keep the whole budget', () => {
    const budget = new PageBudget({
      pagesPerVisitor: 4,
      pages: 9,
      bytes: 100,
      bytesPerVisitor: 60,
    });
    const first = budget.open('a');
    const second = budget.open('a');
    expect([first?.hold(40), second?.hold(40), second?.hold(20)]).toEqual([true, false, true]);
    expect(budget.open('b')?.hold(40)).toBe(true);
    first?.release();
    expect(second?.hold(40)).toBe(true);
    expect(budget.used).toEqual({ pages: 2, bytes: 100, visitors: 2 });
  });

  it('answers “try again” when large pages come together, and recovers', async () => {
    const base = await start({
      limits: {
        pageBudget: {
          pagesPerVisitor: 10,
          pages: 10,
          bytes: 300 * KILOBYTE,
          bytesPerVisitor: 300 * KILOBYTE,
        },
      },
    });
    const together = await Promise.all(
      Array.from({ length: 6 }, () => review(base, `${site}/big`)),
    );
    const statuses = together.map((reply) => reply.status);
    expect(statuses).toContain(200);
    expect(statuses).toContain(429);
    for (const reply of together) {
      const body = (await reply.json()) as { html?: string; error?: string };
      if (reply.status === 200) expect(body.html).toBe(PAGE);
      else expect(body).toEqual({ error: 'rate-limited' });
    }
    // Everything was given back: one page after another still fits, more often than the budget.
    for (let turn = 0; turn < 4; turn++) {
      const reply = await review(base, `${site}/big`);
      expect(reply.status).toBe(200);
      await reply.arrayBuffer();
    }
  });

  it('gives a visitor’s place back when they leave before the answer', async () => {
    const base = await start({
      limits: {
        pageBudget: {
          pagesPerVisitor: 1,
          pages: 1,
          bytes: 300 * KILOBYTE,
          bytesPerVisitor: 300 * KILOBYTE,
        },
      },
    });
    const controller = new AbortController();
    const waiting = fetch(`${base}/api/page`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ address: `${site}/never` }),
      signal: controller.signal,
    }).catch(() => 'left');
    await expect
      .poll(async () => (await review(base, `${site}/small`)).status, { timeout: 5000 })
      .toBe(429);
    controller.abort();
    expect(await waiting).toBe('left');
    await expect
      .poll(async () => (await review(base, `${site}/small`)).status, { timeout: 5000 })
      .toBe(200);
  });

  it('sends a page whose JSON is far larger than the page, exactly as it was', async () => {
    const base = await start();
    const reply = await review(base, `${site}/escaped`);
    expect(reply.headers.get('content-type')).toBe('application/json; charset=utf-8');
    expect(reply.headers.get('cache-control')).toBe('no-store');
    const text = await reply.text();
    expect(text.length).toBeGreaterThan(ESCAPED.length * 2);
    const body = JSON.parse(text) as { html: string; http: { finalUrl: string } };
    expect(body.html === ESCAPED).toBe(true);
    expect(body.http.finalUrl).toBe(`${site}/escaped`);
  });

  it('drops a visitor who takes the answer too slowly, and gives the place back', async () => {
    const base = await start({
      limits: {
        answerMs: 300,
        pageBudget: {
          pagesPerVisitor: 1,
          pages: 1,
          bytes: 20 * 1024 * KILOBYTE,
          bytesPerVisitor: 20 * 1024 * KILOBYTE,
        },
      },
      fetchPage: (_address, _signal, hold) => {
        hold(1);
        const http = { finalUrl: 'https://a.example/' } as FetchedPage['http'];
        return Promise.resolve({ html: 'x'.repeat(12 * 1024 * KILOBYTE), http });
      },
    });
    const socket = net.connect(Number(new URL(base).port), '127.0.0.1');
    socket.on('error', () => undefined);
    const closed = new Promise((resolve) => socket.on('close', resolve));
    const body = JSON.stringify({ address: 'https://a.example/' });
    socket.write(
      `POST /api/page HTTP/1.1\r\nhost: a\r\ncontent-type: application/json\r\ncontent-length: ${String(body.length)}\r\n\r\n${body}`,
    );
    // Reads the first piece, then a little every now and then: never idle, never done.
    const sip = setInterval(() => {
      socket.read(1);
    }, 20);
    await expect
      .poll(async () => (await review(base, 'https://a.example/')).status, { timeout: 5000 })
      .toBe(200);
    clearInterval(sip);
    socket.destroy();
    await closed;
  });

  it('follows a redirect without reading a body that never ends', async () => {
    const base = await start();
    const reply = await review(base, `${site}/moved`);
    expect(reply.status).toBe(200);
    expect(await reply.json()).toMatchObject({ http: { finalUrl: `${site}/small` } });
  });
});

describe('addresses and headers', () => {
  it('never sends a visitor to another site', async () => {
    const base = await start();
    for (const target of ['/.//evil.example/..%2ftr', '//evil.example/..%2ftr', '/.//tr']) {
      const answer = await sendRaw(base, [`GET ${target} HTTP/1.1`, 'host: app.example']);
      const location = /^location: (.*)$/im.exec(answer)?.[1]?.trim();
      expect(answer, target).toMatch(/^HTTP\/1\.1 301 /);
      expect(location, target).toMatch(/^\/[^/]/);
    }
    expect((await fetch(`${base}/tr`, { redirect: 'manual' })).headers.get('location')).toBe(
      '/tr/',
    );
  });

  it('answers strange targets without failing', async () => {
    const base = await start();
    for (const [target, status] of [
      ['//', 200],
      ['/%', 400],
      ['*', 404],
      ['http://[', 404],
      ['/..%2f..%2fetc%2fpasswd', 404],
    ] as const) {
      const answer = await sendRaw(base, [`GET ${target} HTTP/1.1`, 'host: app.example']);
      expect(answer, target).toMatch(new RegExp(`^HTTP/1\\.1 ${String(status)} `));
    }
  });

  it('asks browsers to come back over HTTPS only', async () => {
    const base = await start();
    for (const address of ['/', '/api/health', '/nothing']) {
      const reply = await fetch(`${base}${address}`);
      expect(reply.headers.get('strict-transport-security'), address).toBe('max-age=31536000');
    }
  });
});

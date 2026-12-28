import { createReadStream, type Stats } from 'node:fs';
import { readdir, readFile, stat } from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { promisify } from 'node:util';
import { brotliCompress, constants as zlib, gzip } from 'node:zlib';
import { FetchError, type FetchedPage } from './fetch-page.ts';
import { clientAddress, NO_PROXY, type TrustedProxy } from './client-address.ts';
import { HttpError, readJson, sameOrigin, SECURITY_HEADERS, send, sendPage } from './http.ts';
import { DEFAULT_PAGE_BUDGET, PageBudget, type PageBudgetLimits } from './page-budget.ts';
import { RateLimiter } from './rate-limit.ts';
import { visibilityRoutes, type VisibilityRouteLimits } from './visibility/routes.ts';
import type { VisibilityService } from './visibility/service.ts';

/**
 * SearchUnveil's optional server. It serves the web app and adds what a browser cannot do
 * alone: fetching a public page by its address, and, for subscribers, the AI visibility check.
 * Page reviews need no key and keep nothing; the review and the analysis run in the browser.
 * The AI visibility check asks AI services with the server's own keys, set in its environment,
 * and keeps only each subscriber's usage and, for a day, the answers.
 *
 *   GET  /api/health          what this server offers
 *   POST /api/page            {address} -> {html, http}
 *   /api/visibility/*         the AI visibility check, with a license key (see visibility/routes.ts)
 */

export interface AppOptions {
  /** The built web app (`apps/web/dist-server`), or `null` to serve only the API. */
  readonly staticDir: string | null;
  readonly fetchPage: (
    address: string,
    signal: AbortSignal,
    hold: (bytes: number) => boolean,
  ) => Promise<FetchedPage>;
  /** The proxy in front of the server, if any, which says whose request it is. */
  readonly proxy?: TrustedProxy;
  readonly limits?: Partial<ServerLimits>;
  /** The AI visibility check; without it, its endpoints answer that it is not set up. */
  readonly visibility?: VisibilityService | null;
}

export interface ServerLimits {
  /** Page fetches per visitor per minute. */
  readonly pagesPerMinute: number;
  /** Pages and bytes held at once. */
  readonly pageBudget: PageBudgetLimits;
  /** How long a visitor may take no byte of an answer to a page fetch before it is dropped. */
  readonly answerIdleMs: number;
  /** How long an answer to a page fetch may take in all: the page is held until it is out. */
  readonly answerMs: number;
  /** Limits on the AI visibility endpoints. */
  readonly visibility?: Partial<VisibilityRouteLimits>;
}

export const DEFAULT_SERVER_LIMITS: ServerLimits = {
  pagesPerMinute: 20,
  pageBudget: DEFAULT_PAGE_BUDGET,
  answerIdleMs: 30_000,
  answerMs: 120_000,
};

const MINUTE = 60_000;

const CONTENT_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

/** Text the server sends compressed; fonts and images come compressed already. */
const COMPRESSIBLE = new Set([
  '.html',
  '.js',
  '.css',
  '.svg',
  '.json',
  '.webmanifest',
  '.txt',
  '.xml',
]);

export type ContentEncoding = 'br' | 'gzip';

/** The best encoding a request accepts among those the server sends: Brotli, then gzip. */
export function acceptedEncoding(header: string | undefined): ContentEncoding | null {
  const quality = new Map<string, number>();
  for (const part of (header ?? '').split(',')) {
    const [name = '', ...params] = part.split(';').map((piece) => piece.trim().toLowerCase());
    if (name === '') continue;
    const q = params.find((param) => param.startsWith('q='));
    const value = q === undefined ? 1 : Number(q.slice(2));
    quality.set(name, Number.isFinite(value) ? value : 0);
  }
  const accepts = (name: string) => (quality.get(name) ?? quality.get('*') ?? 0) > 0;
  if (accepts('br')) return 'br';
  if (accepts('gzip')) return 'gzip';
  return null;
}

const brotli = promisify(brotliCompress);
const gzipped = promisify(gzip);

type Compressed = Readonly<Record<ContentEncoding, Buffer>>;

export function createApp(options: AppOptions): http.Server {
  const limits = { ...DEFAULT_SERVER_LIMITS, ...options.limits };
  const proxy = options.proxy ?? NO_PROXY;
  const pageLimiter = new RateLimiter(limits.pagesPerMinute, MINUTE);
  const pageBudget = new PageBudget(limits.pageBudget);
  const visibility = visibilityRoutes(options.visibility ?? null, {
    proxy,
    limits: limits.visibility ?? {},
  });

  // Each built file compressed both ways, made once: a phone downloads a third as much, and
  // nobody waits for the compressing, which starts as the server does.
  const compressed = new Map<string, Promise<Compressed | null>>();
  const compressedOf = (file: string, info: Stats): Promise<Compressed | null> => {
    const key = `${file}\0${String(info.mtimeMs)}\0${String(info.size)}`;
    let entry = compressed.get(key);
    if (entry === undefined) {
      entry = readFile(file)
        .then(async (data) => {
          const [br, gz] = await Promise.all([
            brotli(data, {
              params: {
                [zlib.BROTLI_PARAM_QUALITY]: zlib.BROTLI_MAX_QUALITY,
                [zlib.BROTLI_PARAM_SIZE_HINT]: data.length,
              },
            }),
            gzipped(data, { level: zlib.Z_BEST_COMPRESSION }),
          ]);
          // Only worth sending when it is smaller.
          return br.length < data.length && gz.length < data.length ? { br, gzip: gz } : null;
        })
        .catch(() => null);
      compressed.set(key, entry);
    }
    return entry;
  };
  if (options.staticDir !== null) {
    const root = path.resolve(options.staticDir);
    void readdir(root, { recursive: true })
      .then(async (names) => {
        for (const name of names) {
          if (!COMPRESSIBLE.has(path.extname(name).toLowerCase())) continue;
          const file = path.join(root, name);
          const info = await stat(file);
          if (info.isFile()) await compressedOf(file, info);
        }
      })
      .catch(() => undefined);
  }

  const handle = async (request: http.IncomingMessage, response: http.ServerResponse) => {
    const url = requestUrl(request.url);
    if (url.pathname.startsWith('/api/')) {
      await api(url.pathname, request, response);
      return;
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      send(response, 405, { error: 'method-not-allowed' }, { allow: 'GET, HEAD' });
      return;
    }
    await serveFile(url, request, response);
  };

  const api = async (
    pathname: string,
    request: http.IncomingMessage,
    response: http.ServerResponse,
  ) => {
    if (pathname === '/api/health' && request.method === 'GET') {
      send(response, 200, { fetch: true, visibility: options.visibility?.available() ?? false });
      return;
    }
    if (pathname.startsWith('/api/visibility/')) {
      await visibility(pathname, request, response);
      return;
    }
    if (pathname !== '/api/page') {
      send(response, 404, { error: 'not-found' });
      return;
    }
    if (request.method !== 'POST') {
      send(response, 405, { error: 'method-not-allowed' }, { allow: 'POST' });
      return;
    }
    // Only this app's own pages may call the API: other sites can't use it as a fetcher.
    if (!sameOrigin(request)) throw new HttpError(403, 'forbidden');
    if (!/^application\/json\b/i.test(request.headers['content-type'] ?? '')) {
      throw new HttpError(415, 'unsupported-media-type');
    }
    const client = clientAddress(request, proxy);
    const controller = new AbortController();
    response.on('close', () => {
      if (!response.writableFinished) controller.abort();
    });

    const body = await readJson(request, 4 * 1024);
    const address = body['address'];
    if (typeof address !== 'string' || address.length > 2048) {
      throw new HttpError(400, 'invalid-address');
    }
    if (!pageLimiter.take(client)) throw new HttpError(429, 'rate-limited');
    const slot = pageBudget.open(client);
    if (slot === null) throw new HttpError(429, 'rate-limited');
    // The page's memory is free again only once its answer has gone out or been dropped.
    response.once('close', slot.release);
    if (response.destroyed) slot.release();
    try {
      const page = await options.fetchPage(address, controller.signal, slot.hold);
      response.setTimeout(limits.answerIdleMs, () => response.destroy());
      const deadline = setTimeout(() => response.destroy(), limits.answerMs);
      response.once('close', () => {
        clearTimeout(deadline);
      });
      await sendPage(response, page.html, { http: page.http });
    } catch (error) {
      if (!(error instanceof FetchError)) throw error;
      if (error.code === 'busy') throw new HttpError(429, 'rate-limited');
      send(response, fetchStatus(error), {
        error: error.code,
        ...(error.detail === null ? {} : { detail: error.detail }),
      });
    }
  };

  const serveFile = async (
    url: URL,
    request: http.IncomingMessage,
    response: http.ServerResponse,
  ) => {
    if (options.staticDir === null) {
      send(response, 404, { error: 'not-found' });
      return;
    }
    const root = path.resolve(options.staticDir);
    let relative: string;
    try {
      relative = decodeURIComponent(url.pathname);
    } catch {
      throw new HttpError(400, 'bad-request');
    }
    // A folder's page is its index.html: the root's, and each language's (`/tr/` …).
    if (relative.endsWith('/')) relative += 'index.html';
    const file = path.resolve(root, `.${relative}`);
    if (!file.startsWith(`${root}${path.sep}`) || relative.includes('\0')) {
      throw new HttpError(404, 'not-found');
    }
    const info = await stat(file).catch(() => null);
    if (info?.isDirectory() === true) {
      // A language's folder asked for without its slash (`/tr`): send the visitor to the
      // address with it, so each page has one address and its relative links work.
      const page = await stat(path.join(file, 'index.html')).catch(() => null);
      if (page?.isFile() !== true) throw new HttpError(404, 'not-found');
      response.writeHead(301, {
        ...SECURITY_HEADERS,
        location: `${url.pathname}/${url.search}`,
        'cache-control': 'public, max-age=86400',
      });
      response.end();
      return;
    }
    if (!info?.isFile()) throw new HttpError(404, 'not-found');
    const extension = path.extname(file).toLowerCase();
    // Built assets carry a content hash in their names, so they never change.
    const immutable = relative.startsWith('/assets/');
    const compressible = COMPRESSIBLE.has(extension);
    const headers = {
      ...SECURITY_HEADERS,
      // Link previews in other sites and apps show these pictures from here.
      ...(relative.startsWith('/social/')
        ? { 'cross-origin-resource-policy': 'cross-origin' }
        : {}),
      'content-type': CONTENT_TYPES[extension] ?? 'application/octet-stream',
      'cache-control': immutable ? 'public, max-age=31536000, immutable' : 'no-cache',
      ...(compressible ? { vary: 'accept-encoding' } : {}),
    };
    const encoding = compressible ? acceptedEncoding(request.headers['accept-encoding']) : null;
    const packed = encoding === null ? null : await compressedOf(file, info);
    if (encoding !== null && packed !== null) {
      const body = packed[encoding];
      response.writeHead(200, {
        ...headers,
        'content-encoding': encoding,
        'content-length': body.length,
      });
      response.end(request.method === 'HEAD' ? undefined : body);
      return;
    }
    response.writeHead(200, { ...headers, 'content-length': info.size });
    if (request.method === 'HEAD') {
      response.end();
      return;
    }
    createReadStream(file).pipe(response);
  };

  // A request must arrive in good time: one sent a byte at a time would hold its connection open.
  const timeouts = { headersTimeout: 15_000, requestTimeout: 30_000 };
  return http.createServer(timeouts, (request, response) => {
    handle(request, response).catch((error: unknown) => {
      if (response.headersSent) {
        response.destroy();
        return;
      }
      if (error instanceof HttpError) {
        send(response, error.status, { error: error.code, ...error.body }, error.headers);
      } else send(response, 500, { error: 'internal-error' });
    });
  });
}

/**
 * The address a request asks for. Slashes at its start count as one: `//name/` would otherwise be
 * read as another site's address, here and by a browser sent on to it.
 */
function requestUrl(target: string | undefined): URL {
  try {
    const url = new URL(`http://localhost${(target ?? '/').replace(/^[/\\]*/, '/')}`);
    url.pathname = url.pathname.replace(/^\/+/, '/');
    return url;
  } catch {
    throw new HttpError(400, 'bad-request');
  }
}

function fetchStatus(error: FetchError): number {
  switch (error.code) {
    case 'invalid-address':
    case 'blocked-address':
      return 400;
    case 'timeout':
      return 504;
    case 'busy':
      return 429;
    case 'unknown-host':
    case 'unreachable':
    case 'tls':
    case 'too-many-redirects':
    case 'too-large':
    case 'not-html':
    case 'http-status':
      return 502;
  }
}

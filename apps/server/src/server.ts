import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { FetchError, type FetchedPage } from './fetch-page.ts';
import { clientAddress, HttpError, readJson, sameOrigin, SECURITY_HEADERS, send } from './http.ts';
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
  readonly fetchPage: (address: string, signal: AbortSignal) => Promise<FetchedPage>;
  /** Read the client address from X-Forwarded-For; only behind a proxy that sets it. */
  readonly trustProxy?: boolean;
  readonly limits?: Partial<ServerLimits>;
  /** The AI visibility check; without it, its endpoints answer that it is not set up. */
  readonly visibility?: VisibilityService | null;
}

export interface ServerLimits {
  /** Page fetches per visitor per minute. */
  readonly pagesPerMinute: number;
  /** Limits on the AI visibility endpoints. */
  readonly visibility?: Partial<VisibilityRouteLimits>;
}

export const DEFAULT_SERVER_LIMITS: ServerLimits = { pagesPerMinute: 20 };

const MINUTE = 60_000;

const CONTENT_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.txt': 'text/plain; charset=utf-8',
};

export function createApp(options: AppOptions): http.Server {
  const limits = { ...DEFAULT_SERVER_LIMITS, ...options.limits };
  const pageLimiter = new RateLimiter(limits.pagesPerMinute, MINUTE);
  const visibility = visibilityRoutes(options.visibility ?? null, {
    trustProxy: options.trustProxy === true,
    limits: limits.visibility ?? {},
  });

  const handle = async (request: http.IncomingMessage, response: http.ServerResponse) => {
    const url = new URL(request.url ?? '/', 'http://localhost');
    if (url.pathname.startsWith('/api/')) {
      await api(url.pathname, request, response);
      return;
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      send(response, 405, { error: 'method-not-allowed' }, { allow: 'GET, HEAD' });
      return;
    }
    await serveFile(url.pathname, request, response);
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
    const client = clientAddress(request, options.trustProxy === true);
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
    try {
      send(response, 200, await options.fetchPage(address, controller.signal));
    } catch (error) {
      if (!(error instanceof FetchError)) throw error;
      send(response, fetchStatus(error), {
        error: error.code,
        ...(error.detail === null ? {} : { detail: error.detail }),
      });
    }
  };

  const serveFile = async (
    pathname: string,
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
      relative = decodeURIComponent(pathname === '/' ? '/index.html' : pathname);
    } catch {
      throw new HttpError(400, 'bad-request');
    }
    const file = path.resolve(root, `.${relative}`);
    if (!file.startsWith(`${root}${path.sep}`) || relative.includes('\0')) {
      throw new HttpError(404, 'not-found');
    }
    const info = await stat(file).catch(() => null);
    if (!info?.isFile()) throw new HttpError(404, 'not-found');
    const type = CONTENT_TYPES[path.extname(file).toLowerCase()] ?? 'application/octet-stream';
    // Built assets carry a content hash in their names, so they never change.
    const immutable = relative.startsWith('/assets/');
    response.writeHead(200, {
      ...SECURITY_HEADERS,
      'content-type': type,
      'content-length': info.size,
      'cache-control': immutable ? 'public, max-age=31536000, immutable' : 'no-cache',
    });
    if (request.method === 'HEAD') {
      response.end();
      return;
    }
    createReadStream(file).pipe(response);
  };

  return http.createServer((request, response) => {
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

function fetchStatus(error: FetchError): number {
  switch (error.code) {
    case 'invalid-address':
    case 'blocked-address':
      return 400;
    case 'timeout':
      return 504;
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

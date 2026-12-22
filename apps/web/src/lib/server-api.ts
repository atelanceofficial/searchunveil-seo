import type { HttpFacts } from '@searchunveil/core';

/**
 * The optional server (`apps/server`), which downloads pages by their address and needs no API
 * key. Only the server build talks to it: the static and standalone builds keep
 * `connect-src 'none'` and never try.
 */
export const SERVER_BUILD = import.meta.env.MODE === 'server';

/** An address SearchUnveil runs at with its server: an https:// address, else `null`. */
export function onlineUrl(value: unknown): string | null {
  if (typeof value !== 'string' || value.trim() === '') return null;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== 'https:' || url.username !== '' || url.password !== '') return null;
    return `${url.origin}${url.pathname.replace(/\/*$/, '/')}`;
  } catch {
    return null;
  }
}

/**
 * Where SearchUnveil runs with its server, for a copy without one, set when building it
 * (`VITE_ONLINE_URL`). Such a copy hands reviews by address over there.
 */
export const ONLINE_URL: string | null = SERVER_BUILD
  ? null
  : onlineUrl(import.meta.env.VITE_ONLINE_URL);

/** The online version's page review of `address`, which runs as the page opens. */
export function onlineReviewUrl(address: string, base: string | null = ONLINE_URL): string | null {
  if (base === null) return null;
  const url = new URL(base);
  url.searchParams.set('address', address);
  url.hash = '#/page-review';
  return url.href;
}

/**
 * The address a link handed over (`?address=`), taken once: the link is cleaned, so that
 * reloading the page doesn't review it again. Only the server build reads it.
 */
export function takeLinkedAddress(): string | null {
  if (!SERVER_BUILD) return null;
  const url = new URL(window.location.href);
  const address = url.searchParams.get('address')?.trim() ?? '';
  if (address === '') return null;
  url.searchParams.delete('address');
  window.history.replaceState(window.history.state, '', url.href);
  return address.slice(0, 2048);
}

export interface ServerHealth {
  readonly fetch: boolean;
  readonly visibility: boolean;
}

let health: Promise<ServerHealth | null> | undefined;

/** What the server offers, asked once per page load; `null` without a server. */
export function serverHealth(retry = false): Promise<ServerHealth | null> {
  if (!SERVER_BUILD) return Promise.resolve(null);
  if (retry) health = undefined;
  if (health) return health;
  const controller = new AbortController();
  const timer = setTimeout(() => {
    controller.abort();
  }, 35_000);
  health = fetch('./api/health', {
    headers: { accept: 'application/json' },
    cache: 'no-store',
    signal: controller.signal,
  })
    .then(async (response) => (response.ok ? ((await response.json()) as unknown) : null))
    .then((value) =>
      isRecord(value)
        ? { fetch: value['fetch'] === true, visibility: value['visibility'] === true }
        : null,
    )
    .catch(() => null)
    .finally(() => {
      clearTimeout(timer);
    });
  return health;
}

export type ServerResult<T> =
  | ({ readonly ok: true } & T)
  | { readonly ok: false; readonly error: string; readonly detail: string | null };

/** Asks the server to download a page by its address. */
export async function fetchPageByAddress(
  address: string,
  signal: AbortSignal,
): Promise<ServerResult<{ readonly html: string; readonly http: HttpFacts }>> {
  const reply = await post('./api/page', { address }, signal);
  if (!reply.ok) return reply;
  const { value } = reply;
  const http = isRecord(value) ? parseHttpFacts(value['http']) : null;
  if (!isRecord(value) || typeof value['html'] !== 'string' || http === null) {
    return { ok: false, error: 'failed', detail: null };
  }
  return { ok: true, html: value['html'], http };
}

async function post(
  url: string,
  body: unknown,
  signal: AbortSignal,
): Promise<ServerResult<{ readonly value: unknown }>> {
  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify(body),
      signal,
    });
  } catch {
    return { ok: false, error: signal.aborted ? 'cancelled' : 'offline', detail: null };
  }
  let value: unknown = null;
  try {
    value = await response.json();
  } catch {
    // An answer that isn't JSON: a proxy's error page, for example.
  }
  if (response.ok) return { ok: true, value };
  const error = isRecord(value) && typeof value['error'] === 'string' ? value['error'] : 'failed';
  const detail = isRecord(value) && typeof value['detail'] === 'string' ? value['detail'] : null;
  return { ok: false, error, detail };
}

/** Reads the server's description of a fetch, refusing anything of the wrong shape. */
export function parseHttpFacts(value: unknown): HttpFacts | null {
  if (!isRecord(value)) return null;
  const text = (key: string) => (typeof value[key] === 'string' ? value[key] : null);
  const number = (key: string) =>
    typeof value[key] === 'number' && Number.isFinite(value[key]) ? value[key] : null;
  const requestedUrl = text('requestedUrl');
  const finalUrl = text('finalUrl');
  const status = number('status');
  const redirects = value['redirects'];
  if (requestedUrl === null || finalUrl === null || status === null || !Array.isArray(redirects)) {
    return null;
  }
  const robots = value['robotsTxt'];
  return {
    requestedUrl,
    finalUrl,
    status,
    redirects: redirects
      .filter(isRecord)
      .map((r) => ({ url: String(r['url']), status: Number(r['status']) })),
    elapsedMs: number('elapsedMs') ?? 0,
    bytes: number('bytes') ?? 0,
    contentType: text('contentType'),
    contentEncoding: text('contentEncoding'),
    xRobotsTag: text('xRobotsTag'),
    hsts: value['hsts'] === true,
    robotsTxt: isRecord(robots)
      ? {
          found: robots['found'] === true,
          allowsPage: robots['allowsPage'] !== false,
          rule: typeof robots['rule'] === 'string' ? robots['rule'] : null,
          sitemaps: Array.isArray(robots['sitemaps'])
            ? robots['sitemaps'].filter((s): s is string => typeof s === 'string')
            : [],
        }
      : null,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

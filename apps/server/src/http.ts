import type http from 'node:http';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

/**
 * What every endpoint shares: security headers, JSON answers and requests, errors as status
 * codes and the same-origin rule.
 */

export const SECURITY_HEADERS = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
  'cross-origin-opener-policy': 'same-origin',
  'cross-origin-resource-policy': 'same-origin',
  'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  // The page's own meta policy covers everything else; framing can only be set here.
  'content-security-policy': "frame-ancestors 'none'",
  // Browsers come back over HTTPS only, for a year. They ignore this on plain http://localhost.
  'strict-transport-security': 'max-age=31536000',
} as const;

/** An answer other than success: a status, a stable code, and anything the client needs to act. */
export class HttpError extends Error {
  readonly status: number;
  readonly code: string;
  readonly body: Readonly<Record<string, unknown>>;
  readonly headers: Readonly<Record<string, string>>;

  constructor(
    status: number,
    code: string,
    body: Readonly<Record<string, unknown>> = {},
    headers: Readonly<Record<string, string>> = {},
  ) {
    super(code);
    this.status = status;
    this.code = code;
    this.body = body;
    this.headers = headers;
  }
}

export function send(
  response: http.ServerResponse,
  status: number,
  body: unknown,
  headers: Record<string, string> = {},
): void {
  const json = JSON.stringify(body);
  response.writeHead(status, {
    ...SECURITY_HEADERS,
    ...headers,
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(json),
    'cache-control': 'no-store',
  });
  response.end(json);
}

/** Characters of a page turned into JSON at a time. */
const PIECE = 32 * 1024;

/** A page and what goes with it, as JSON text in pieces. */
function* pageJson(html: string, facts: Readonly<Record<string, unknown>>): Generator<string> {
  yield '{"html":"';
  for (let start = 0; start < html.length; start += PIECE) {
    // Each piece without its quotes. A character cut in two is written as two escapes, which
    // read back as that character.
    yield JSON.stringify(html.slice(start, start + PIECE)).slice(1, -1);
  }
  const rest = JSON.stringify(facts).slice(1);
  yield rest === '}' ? '"}' : `",${rest}`;
}

/**
 * Sends a fetched page a piece at a time, as fast as the visitor takes it. As one JSON text it
 * would take several times the page's size: a page of 15 MB can be written so that its JSON
 * takes 90 MB, twice over, which would end a small server with a single request.
 */
export async function sendPage(
  response: http.ServerResponse,
  html: string,
  facts: Readonly<Record<string, unknown>>,
): Promise<void> {
  response.writeHead(200, {
    ...SECURITY_HEADERS,
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  });
  await pipeline(Readable.from(pageJson(html, facts), { highWaterMark: 1 }), response);
}

export async function readJson(
  request: http.IncomingMessage,
  maxBytes: number,
): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  let length = 0;
  for await (const chunk of request as AsyncIterable<Buffer>) {
    length += chunk.length;
    if (length > maxBytes) throw new HttpError(413, 'too-large');
    chunks.push(chunk);
  }
  let value: unknown;
  try {
    value = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new HttpError(400, 'invalid-json');
  }
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new HttpError(400, 'invalid-json');
  }
  return value as Record<string, unknown>;
}

/**
 * Browsers send Origin with every cross-site POST. Requests without one come from tools
 * such as curl, which the rate limits cover.
 */
export function sameOrigin(request: http.IncomingMessage): boolean {
  const origin = request.headers.origin;
  if (origin === undefined) return true;
  try {
    return new URL(origin).host === request.headers.host;
  } catch {
    return false;
  }
}

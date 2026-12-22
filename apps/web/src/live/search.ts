import { normalizeUrl, siteKey, type Locale } from '@searchunveil/core';
import { hasPrivateInput } from '../lib/private-input.ts';
import { SEARCH_ENDPOINT } from './endpoint.ts';

export interface WebSource {
  readonly title: string;
  readonly host: string;
  readonly url: string;
  readonly highlights: string;
}

const REQUEST_ID = 1;
const RESULT_LIMIT = 6;
const MAX_BYTES = 512 * 1024;
export const QUESTION_LIMIT = 400;
export const SEARCH_TIMEOUT = 18000;

// A fixed retrieval instruction. The optional site/brand and local reports are
// deliberately not arguments of the transport, even when filled in on screen.
const objectives: Record<Locale, string> = {
  tr: 'Yalnızca Türkçe sayfaları döndür. Soruyu doğrudan yanıtlayan özgün ve güvenilir Türkçe kaynaklara öncelik ver. Yanıtı destekleyen tam cümleleri ve kaynak URL’lerini getir. Çeviri yapma, reklam ve ilgisiz sonuçları dışla.',
  en: 'Prefer reliable primary sources in English that answer the question directly. Return complete supporting sentences with their source URLs. Exclude ads and unrelated pages.',
  es: 'Prioriza fuentes originales y fiables en español que respondan directamente a la pregunta. Devuelve frases completas con sus URL. Excluye anuncios y páginas irrelevantes.',
  fr: 'Privilégie les sources originales et fiables en français qui répondent directement à la question. Fournis des phrases complètes et les URL des sources. Écarte les publicités et les pages sans rapport.',
  de: 'Bevorzuge verlässliche deutschsprachige Originalquellen, die die Frage direkt beantworten. Gib vollständige Sätze mit den Quellen-URLs zurück. Entferne Werbung und irrelevante Seiten.',
  ar: 'أعط الأولوية للمصادر الأصلية الموثوقة باللغة العربية التي تجيب عن السؤال مباشرة. أعد جملاً كاملة مع روابط المصادر. استبعد الإعلانات والصفحات غير ذات الصلة.',
  'zh-CN':
    '优先选择直接回答问题的可靠中文原始资料。提供支持答案的完整原句和来源网址。排除广告和无关网页。',
};

export type FailureReason =
  'limit' | 'service' | 'slow' | 'offline' | 'input' | 'privateInput' | 'empty';

export class SearchFailure extends Error {
  readonly reason: FailureReason;
  constructor(reason: FailureReason) {
    super(reason);
    this.reason = reason;
  }
}

function object(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function parseMessage(data: string): unknown {
  try {
    return JSON.parse(data) as unknown;
  } catch {
    throw new SearchFailure('service');
  }
}

function failure(message: unknown): SearchFailure {
  const limit =
    typeof message === 'string' &&
    /rate[ _-]?limit|quota|too many requests|429|usage limit/i.test(message);
  return new SearchFailure(limit ? 'limit' : 'service');
}

function content(message: unknown): string[] | null {
  if (!object(message) || message['jsonrpc'] !== '2.0' || message['id'] !== REQUEST_ID) return null;
  const error = message['error'];
  if (object(error)) throw failure(error['message']);
  const result = message['result'];
  if (!object(result) || !Array.isArray(result['content'])) throw new SearchFailure('service');
  const blocks: string[] = [];
  for (const item of result['content'] as unknown[]) {
    if (object(item) && item['type'] === 'text' && typeof item['text'] === 'string') {
      blocks.push(item['text']);
    }
  }
  if (result['isError'] === true) throw failure(blocks.join(' '));
  return blocks;
}

// Only ordinary public web destinations. Never open or download a result automatically.
function destination(raw: string): URL | null {
  if (!/^https?:\/\/[^\s\\]+$/iu.test(raw) || raw.length > 2048) return null;
  const address = normalizeUrl(raw);
  if (address === null) return null;
  const url = new URL(address);
  const host = url.hostname.replace(/\.$/u, '');
  if (
    !host.includes('.') ||
    url.port ||
    /(?:^|\.)(?:localhost|internal|local|home|lan|onion|invalid|\d+)$/iu.test(host)
  )
    return null;
  url.hostname = host;
  url.hash = '';
  for (const key of [...url.searchParams.keys()]) {
    if (/^(?:utm_.*|fbclid|gclid|mc_cid|mc_eid)$/iu.test(key)) url.searchParams.delete(key);
  }
  return url;
}

const DIRECTION_MARKS = /[\u202a-\u202e\u2066-\u2069]/gu;

function sourcesFrom(blocks: readonly string[]): WebSource[] {
  const sources: WebSource[] = [];
  const seen = new Set<string>();
  for (const block of blocks) {
    // MCP returns plain text records. Treat highlights strictly as untrusted text,
    // never as HTML or instructions and never follow links embedded inside them.
    const records = block
      .replaceAll('\r\n', '\n')
      .split(/\n{2,}(?=Title: [^\n]*\nURL: \S+\n(?:Published|Author|Highlights|Text):)/u);
    for (const record of records) {
      const header = /^Title: ([^\n]*)\nURL: (\S+)[ \t]*(?:\n|$)/u.exec(record.trimStart());
      if (!header) continue;
      const address = destination(header[2] ?? '');
      if (address === null) continue;
      const host = siteKey(address.href);
      if (host === null) continue;
      const key = host + address.pathname.replace(/\/$/u, '') + address.search;
      if (seen.has(key)) continue;
      seen.add(key);
      const title = (header[1] ?? '')
        .replace(DIRECTION_MARKS, '')
        .replace(/\s+/gu, ' ')
        .trim()
        .slice(0, 190);
      const highlights = (record.split(/^(?:Highlights|Text|Contents?):[ \t]*/mu, 2)[1] ?? '')
        .replace(DIRECTION_MARKS, '')
        .slice(0, 24000)
        .trim();
      sources.push({
        url: address.href,
        host,
        title: !title || title === 'N/A' ? host : title,
        highlights,
      });
      if (sources.length === RESULT_LIMIT) return sources;
    }
  }
  if (!sources.length) {
    const error = failure(blocks[0]);
    if (error.reason === 'limit') throw error;
    throw new SearchFailure('empty');
  }
  return sources;
}

/** Accept both streamable HTTP response formats, ignoring notifications and unrelated responses. */
export function parseSearch(body: string): WebSource[] {
  const text = body.trim().replaceAll('\r\n', '\n');
  const frames = text.startsWith('{')
    ? [text]
    : text.split(/\n\n+/u).map((event) =>
        event
          .split('\n')
          .filter((line) => line.startsWith('data:'))
          .map((line) => line.slice(5).trimStart())
          .join('\n'),
      );
  for (const frame of frames) {
    if (!frame || frame === '[DONE]') continue;
    const blocks = content(parseMessage(frame));
    if (blocks !== null) return sourcesFrom(blocks);
  }
  throw new SearchFailure('service');
}

async function readResponse(response: Response): Promise<string> {
  if (response.body === null) throw new SearchFailure('service');
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let body = '';
  let bytes = 0;
  try {
    for (;;) {
      const part = await reader.read();
      if (part.done) return body + decoder.decode();
      bytes += part.value.byteLength;
      if (bytes > MAX_BYTES) {
        await reader.cancel();
        throw new SearchFailure('service');
      }
      body += decoder.decode(part.value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
}

/** One explicit submission, one keyless Exa search. No retries, cookies or saved sessions. */
export async function searchWeb(
  question: string,
  locale: Locale,
  signal: AbortSignal,
): Promise<WebSource[]> {
  const query = question.trim();
  if (!query || query.length > QUESTION_LIMIT) throw new SearchFailure('input');
  if (hasPrivateInput(query)) throw new SearchFailure('privateInput');
  signal.throwIfAborted();
  const controller = new AbortController();
  const cancel = () => {
    controller.abort();
  };
  signal.addEventListener('abort', cancel, { once: true });
  const timer = setTimeout(cancel, SEARCH_TIMEOUT);
  try {
    const response = await fetch(SEARCH_ENDPOINT, {
      method: 'POST',
      redirect: 'error',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      cache: 'no-store',
      signal: controller.signal,
      headers: {
        Accept: 'application/json, text/event-stream',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: REQUEST_ID,
        method: 'tools/call',
        params: {
          name: 'web_search_exa',
          arguments: { query, objective: objectives[locale], numResults: RESULT_LIMIT },
        },
      }),
    });
    if (response.status === 429) throw new SearchFailure('limit');
    if (!response.ok) throw new SearchFailure('service');
    const result = await readResponse(response);
    controller.signal.throwIfAborted();
    return parseSearch(result);
  } catch (error) {
    signal.throwIfAborted();
    if (controller.signal.aborted) throw new SearchFailure('slow');
    if (error instanceof SearchFailure) throw error;
    throw new SearchFailure('offline');
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', cancel);
  }
}

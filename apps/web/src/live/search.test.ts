import { afterEach, describe, expect, it, vi } from 'vitest';
import { SEARCH_ENDPOINT } from './endpoint.ts';
import { parseSearch, QUESTION_LIMIT, searchWeb, SEARCH_TIMEOUT } from './search.ts';

const entry = (url: string, title = 'Example') =>
  `Title: ${title}\nURL: ${url}\nPublished: N/A\nAuthor: N/A\nHighlights:\nAn example from a public page.`;
function rpc(text: string, id = 1) {
  return JSON.stringify({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text }] } });
}
const block = entry('https://www.example.com/guide?hl=tr&utm_source=ref#section', 'Türkçe rehber');
const fixture = `: comment\r\nevent: message\r\ndata: ${rpc('other request', 2)}\r\n\r\nevent: message\r\ndata: ${rpc(block)}\r\n\r\n`;
const signal = () => new AbortController().signal;
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('live search results', () => {
  it('reads the matching response from SSE or JSON and preserves relevant query parameters', () => {
    const [source] = parseSearch(fixture);
    expect(source).toEqual({
      title: 'Türkçe rehber',
      host: 'example.com',
      url: 'https://www.example.com/guide?hl=tr',
      highlights: 'An example from a public page.',
    });
    expect(parseSearch(rpc(block))).toEqual([source]);
  });
  it('rejects unusable destinations and deduplicates without visiting anything', () => {
    const records = [
      'javascript:alert(1)',
      'data:text/html,test',
      '//example.com',
      'https://localhost/',
      'https://127.0.0.1/',
      'http://[::1]/',
      'https://name:secret@example.com/',
      'https://site.internal/',
      'https://example.com:8888/',
      'https://example.com/a?fbclid=a',
      'https://www.example.com/a/#foo',
      'https://docs.example.com/index',
    ]
      .map((url) => entry(url))
      .join('\r\n\r\n');
    expect(parseSearch(rpc(records)).map((row) => row.url)).toEqual([
      'https://example.com/a',
      'https://docs.example.com/index',
    ]);
  });
  it('rejects malformed frames, empty answers, API errors and mixed-format quota errors', () => {
    for (const [body, code] of [
      ['data: [DONE]\n\n', 'service'],
      ['data: {invalid', 'service'],
      [rpc(block, 23), 'service'],
      [rpc('No results found'), 'empty'],
      [rpc('Rate limit exceeded'), 'limit'],
      [
        JSON.stringify({
          jsonrpc: '2.0',
          id: 1,
          result: { isError: true, content: [{ type: 'text', text: 'quota exceeded' }] },
        }),
        'limit',
      ],
      [JSON.stringify({ jsonrpc: '2.0', id: 1, error: { message: 'invalid' } }), 'service'],
    ] as const)
      expect(() => parseSearch(body)).toThrow(code);
  });
  it('accepts multiple content blocks, discards images, limits results and keeps markup inert', () => {
    const bodies = Array.from({ length: 8 }, (_, n) => ({
      type: 'text',
      text: entry(`https://source.example/${n}`, '<b>Plain</b>'),
    }));
    const result = parseSearch(
      JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        result: { content: [{ type: 'image', data: 'x' }, ...bodies] },
      }),
    );
    expect(result).toHaveLength(6);
    expect(result[0]?.title).toBe('<b>Plain</b>');
  });
});

describe('one keyless request', () => {
  it('sends the question and fixed retrieval options without credentials or referrer', async () => {
    const request = vi.fn<typeof fetch>().mockResolvedValue(new Response(fixture));
    vi.stubGlobal('fetch', request);
    const result = await searchWeb('  Deneme sorusu  ', 'tr', signal());
    expect(result).toHaveLength(1);
    expect(request).toHaveBeenCalledTimes(1);
    const call = request.mock.calls[0];
    expect(call?.[0]).toBe(SEARCH_ENDPOINT);
    expect(call?.[1]).toMatchObject({
      method: 'POST',
      credentials: 'omit',
      redirect: 'error',
      cache: 'no-store',
      referrerPolicy: 'no-referrer',
    });
    expect(call?.[1]?.headers).toEqual({
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
    });
    const body = call?.[1]?.body;
    expect(JSON.parse(typeof body === 'string' ? body : '{}')).toEqual({
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/call',
      params: {
        name: 'web_search_exa',
        arguments: {
          query: 'Deneme sorusu',
          objective: expect.stringContaining('Türkçe') as string,
          numResults: 6,
        },
      },
    });
  });
  it('does not submit blank, oversized or cancelled requests', async () => {
    const request = vi.fn<typeof fetch>();
    vi.stubGlobal('fetch', request);
    for (const input of ['  ', 'x'.repeat(QUESTION_LIMIT + 1)])
      await expect(searchWeb(input, 'en', signal())).rejects.toMatchObject({ reason: 'input' });
    await expect(searchWeb('hello', 'en', AbortSignal.abort())).rejects.toMatchObject({
      name: 'AbortError',
    });
    expect(request).not.toHaveBeenCalled();
  });
  it('surfaces limits, failures and an oversized body with no automatic retries', async () => {
    const request = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(null, { status: 429 }))
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockRejectedValueOnce(new TypeError('offline'))
      .mockResolvedValueOnce(new Response('x'.repeat(524289)));
    vi.stubGlobal('fetch', request);
    for (const reason of ['limit', 'service', 'offline', 'service'])
      await expect(searchWeb('test', 'en', signal())).rejects.toMatchObject({ reason });
    expect(request).toHaveBeenCalledTimes(4);
  });
  it('aborts slow searches and respects explicit cancellation', async () => {
    vi.useFakeTimers();
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>().mockImplementation(
        (_url, options) =>
          new Promise((_resolve, reject) => {
            options?.signal?.addEventListener('abort', () => {
              reject(new Error('cancelled'));
            });
          }),
      ),
    );
    const controller = new AbortController();
    const cancelled = searchWeb('test', 'en', controller.signal);
    controller.abort();
    await expect(cancelled).rejects.toMatchObject({ name: 'AbortError' });
    const slow = searchWeb('test', 'en', signal());
    vi.advanceTimersByTime(SEARCH_TIMEOUT);
    await expect(slow).rejects.toMatchObject({ reason: 'slow' });
    expect(vi.getTimerCount()).toBe(0);
  });
});

it('rejects a private query before any request, including the first one', async () => {
  const send = vi.fn();
  vi.stubGlobal('fetch', send);
  await expect(searchWeb('demo@example.org', 'tr', signal())).rejects.toMatchObject({
    reason: 'privateInput',
  });
  expect(send).not.toHaveBeenCalled();
});

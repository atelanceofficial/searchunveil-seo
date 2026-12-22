import type { AnswerRequest } from '@searchunveil/core';
import { describe, expect, it } from 'vitest';
import {
  failureForStatus,
  PerplexityProvider,
  perplexityEngines,
  perplexityRequest,
  readPerplexityResponse,
} from './perplexity.ts';

const REQUEST: AnswerRequest = {
  engine: 'perplexity-sonar',
  question: 'en iyi koşu ayakkabısı',
  country: 'TR',
  language: 'tr',
  attempt: 1,
};

/** A response in the Agent API's shape, as Perplexity's SDK types describe it. */
const RESPONSE = {
  id: 'resp_1',
  created_at: 1_790_000_000,
  model: 'sonar',
  object: 'response',
  status: 'completed',
  output: [
    {
      type: 'search_results',
      queries: ['en iyi koşu ayakkabısı'],
      results: [
        { id: 2, url: 'https://www.ornekspor.com/kosu', title: 'Örnek Spor', snippet: '…' },
        { id: 1, url: 'https://tr.wikipedia.org/wiki/Koşu', title: 'Koşu', snippet: '…' },
      ],
    },
    {
      type: 'message',
      id: 'msg_1',
      role: 'assistant',
      status: 'completed',
      content: [
        {
          type: 'output_text',
          text: 'Koşu ayakkabısı seçerken [1] ve [2] öne çıkıyor.',
          annotations: [{ type: 'citation', url: 'https://other.example/x' }],
        },
      ],
    },
  ],
  usage: {
    input_tokens: 12,
    output_tokens: 80,
    total_tokens: 92,
    cost: { currency: 'USD', input_cost: 0, output_cost: 0.0001, total_cost: 0.0061 },
  },
};

function fakeFetch(respond: (url: string, init: RequestInit) => Response | Promise<Response>) {
  const calls: { url: string; init: RequestInit }[] = [];
  const fetcher = ((url: string | URL | Request, init?: RequestInit) => {
    const call = { url: url instanceof Request ? url.url : url.toString(), init: init ?? {} };
    calls.push(call);
    return Promise.resolve(respond(call.url, call.init));
  }) as typeof fetch;
  return { fetcher, calls };
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

describe('the Perplexity request', () => {
  it('sends only the question, where to search from and the language, and asks not to keep it', () => {
    expect(perplexityRequest(REQUEST, 'sonar', 1500)).toEqual({
      model: 'sonar',
      input: 'en iyi koşu ayakkabısı',
      tools: [{ type: 'web_search', user_location: { country: 'TR' } }],
      language_preference: 'tr',
      max_output_tokens: 1500,
      store: false,
    });
  });

  it('names an engine per model, cheapest first', () => {
    expect(perplexityEngines(['sonar', 'sonar-pro']).map((e) => [e.id, e.model, e.family])).toEqual(
      [
        ['perplexity-sonar', 'sonar', 'perplexity'],
        ['perplexity-sonar-pro', 'sonar-pro', 'perplexity'],
      ],
    );
  });
});

describe('reading a Perplexity response', () => {
  it('takes the text, the sources in their numbered order, and the reported cost', () => {
    expect(readPerplexityResponse(RESPONSE)).toEqual({
      text: 'Koşu ayakkabısı seçerken [1] ve [2] öne çıkıyor.',
      sources: ['https://tr.wikipedia.org/wiki/Koşu', 'https://www.ornekspor.com/kosu'],
      cost: 0.0061,
    });
  });

  it('falls back to the citations in the text, then to the older lists', () => {
    const withoutResults = { ...RESPONSE, output: RESPONSE.output.slice(1), usage: undefined };
    expect(readPerplexityResponse(withoutResults)).toEqual({
      text: 'Koşu ayakkabısı seçerken [1] ve [2] öne çıkıyor.',
      sources: ['https://other.example/x'],
      cost: null,
    });
    expect(
      readPerplexityResponse({
        output_text: 'Kısa cevap.',
        citations: ['https://a.example/', 'https://a.example/', 7],
      }),
    ).toEqual({ text: 'Kısa cevap.', sources: ['https://a.example/'], cost: null });
    expect(
      readPerplexityResponse({
        output_text: 'Cevap.',
        search_results: [{ url: 'https://b.example/' }],
      }),
    ).toMatchObject({ sources: [] });
  });

  it('distinguishes cited numbers from results the assistant did not reference', () => {
    const output = [
      {
        type: 'search_results',
        results: [
          { id: 3, url: 'https://c.example' },
          { id: 1, url: 'https://a.example' },
          { id: 2, url: 'https://b.example' },
        ],
      },
    ];
    expect(readPerplexityResponse({ output, output_text: 'See [2, 3] and [2].' })?.sources).toEqual(
      ['https://b.example', 'https://c.example'],
    );
    expect(readPerplexityResponse({ output, output_text: 'No evidence here.' })?.sources).toEqual(
      [],
    );
  });

  it('finds no answer in a failed, empty or strange response', () => {
    for (const value of [
      null,
      [],
      { ...RESPONSE, status: 'failed' },
      { ...RESPONSE, error: { message: 'bad' } },
      { output: [{ type: 'message', content: [{ type: 'output_text', text: '  ' }] }] },
      { output: 'nothing' },
    ]) {
      expect(readPerplexityResponse(value)).toBeNull();
    }
  });
});

describe('PerplexityProvider', () => {
  it('posts to the Agent API with the key and returns the answer', async () => {
    const { fetcher, calls } = fakeFetch(() => json(RESPONSE));
    const provider = new PerplexityProvider({ apiKey: ' pplx-test ', fetch: fetcher });
    const answer = await provider.ask(REQUEST, new AbortController().signal);
    expect(answer).toEqual({
      ok: true,
      text: 'Koşu ayakkabısı seçerken [1] ve [2] öne çıkıyor.',
      sources: ['https://tr.wikipedia.org/wiki/Koşu', 'https://www.ornekspor.com/kosu'],
      cost: 0.0061,
    });
    expect(calls).toHaveLength(1);
    expect(calls[0]?.url).toBe('https://api.perplexity.ai/v1/responses');
    expect(calls[0]?.init.method).toBe('POST');
    expect(calls[0]?.init.headers).toMatchObject({ authorization: 'Bearer pplx-test' });
    const body = calls[0]?.init.body;
    expect(JSON.parse(typeof body === 'string' ? body : '{}')).toMatchObject({
      model: 'sonar',
      store: false,
    });
  });

  it('turns refusals into failures the check understands', async () => {
    expect([401, 403, 402, 408, 429, 500, 503, 504, 400, 422].map(failureForStatus)).toEqual([
      'unavailable',
      'unavailable',
      'no-balance',
      'timeout',
      'rate-limited',
      'unavailable',
      'unavailable',
      'timeout',
      'error',
      'error',
    ]);
    const { fetcher } = fakeFetch(() => json({ error: { message: 'slow down' } }, 429));
    const provider = new PerplexityProvider({
      apiKey: 'k',
      fetch: fetcher,
      baseUrl: 'https://x.test/',
    });
    expect(await provider.ask(REQUEST, new AbortController().signal)).toEqual({
      ok: false,
      failure: 'rate-limited',
    });
  });

  it('reports a broken answer, an unreachable service and a slow one', async () => {
    const signal = new AbortController().signal;
    const notJson = new PerplexityProvider({
      apiKey: 'k',
      fetch: fakeFetch(() => new Response('<html>', { status: 200 })).fetcher,
    });
    expect(await notJson.ask(REQUEST, signal)).toEqual({ ok: false, failure: 'error' });
    const empty = new PerplexityProvider({
      apiKey: 'k',
      fetch: fakeFetch(() => json({ output: [] })).fetcher,
    });
    expect(await empty.ask(REQUEST, signal)).toEqual({ ok: false, failure: 'error' });
    const down = new PerplexityProvider({
      apiKey: 'k',
      fetch: () => Promise.reject(new TypeError('fetch failed')),
    });
    expect(await down.ask(REQUEST, signal)).toEqual({ ok: false, failure: 'unavailable' });
    const slow = new PerplexityProvider({
      apiKey: 'k',
      timeoutMs: 20,
      fetch: ((_url: string, init?: RequestInit) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            reject(new DOMException('aborted', 'AbortError'));
          });
        })) as typeof fetch,
    });
    expect(await slow.ask(REQUEST, signal)).toEqual({ ok: false, failure: 'timeout' });
  });

  it('lets the person stop a call, and refuses engines it does not offer', async () => {
    const controller = new AbortController();
    const provider = new PerplexityProvider({
      apiKey: 'k',
      fetch: () => {
        controller.abort();
        return Promise.reject(new DOMException('aborted', 'AbortError'));
      },
    });
    await expect(provider.ask(REQUEST, controller.signal)).rejects.toThrow('aborted');
    expect(
      await provider.ask({ ...REQUEST, engine: 'chatgpt' }, new AbortController().signal),
    ).toEqual({
      ok: false,
      failure: 'unavailable',
    });
    expect(() => new PerplexityProvider({ apiKey: ' ' })).toThrow('API key');
  });
});

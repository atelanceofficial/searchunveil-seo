import type { AnswerRequest } from '@searchunveil/core';
import { describe, expect, it } from 'vitest';
import {
  OPENROUTER_MODELS,
  openRouterFailure,
  openRouterModels,
  OpenRouterProvider,
  openRouterRequest,
  readOpenRouterResponse,
} from './openrouter.ts';

const REQUEST: AnswerRequest = {
  engine: 'claude-haiku-5.5',
  question: 'en iyi koşu ayakkabısı',
  country: 'TR',
  language: 'tr',
  attempt: 1,
};

const LIMITS = { maxTokens: 3000, maxSearches: 2, maxCost: 0.1 };
const model = (id: string) => {
  const found = openRouterModels([id])[0];
  if (found === undefined) throw new Error(`No model ${id}`);
  return found;
};

/** A Chat Completions response as OpenRouter returns it, with the search's citations. */
const RESPONSE = {
  id: 'gen-1',
  model: 'anthropic/claude-haiku-5.5',
  choices: [
    {
      finish_reason: 'stop',
      message: {
        role: 'assistant',
        content: 'Koşu ayakkabısı seçerken Örnek Spor ve Vikipedi öne çıkıyor.',
        annotations: [
          {
            type: 'url_citation',
            url_citation: { url: 'https://www.ornekspor.com/kosu', title: 'Örnek Spor' },
          },
          {
            type: 'url_citation',
            url_citation: { url: 'https://tr.wikipedia.org/wiki/Koşu', title: 'Koşu' },
          },
          {
            type: 'url_citation',
            url_citation: { url: 'https://www.ornekspor.com/kosu', title: 'Örnek Spor' },
          },
        ],
      },
    },
  ],
  usage: {
    prompt_tokens: 14,
    completion_tokens: 90,
    cost: 0.0123,
    server_tool_use_details: { web_search_requests: 1 },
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

const bodyOf = (init: RequestInit | undefined) =>
  JSON.parse(typeof init?.body === 'string' ? init.body : '{}') as Record<string, unknown>;

describe('the OpenRouter models', () => {
  it('offer each AI its standard model first, and nothing else', () => {
    const first = new Map<string, string>();
    for (const entry of OPENROUTER_MODELS) {
      if (!first.has(entry.family)) first.set(entry.family, entry.id);
    }
    expect([...first.values()]).toEqual([
      'perplexity-sonar',
      'openai-gpt-6-luna',
      'claude-haiku-5.5',
      'gemini-3.8-flash',
    ]);
    expect(() => openRouterModels(['perplexity-sonar-deep-research'])).toThrow(
      'Not offered: perplexity-sonar-deep-research',
    );
    // In the catalogue's order, whatever order they are named in.
    expect(openRouterModels(['gemini-3.8-flash', 'perplexity-sonar']).map((m) => m.id)).toEqual([
      'perplexity-sonar',
      'gemini-3.8-flash',
    ]);
  });
});

describe('the OpenRouter request', () => {
  it('asks with the AI’s own search, only where that search runs, and only the question', () => {
    const body = openRouterRequest(REQUEST, model('claude-haiku-5.5'), LIMITS);
    expect(body).toEqual({
      model: 'anthropic/claude-haiku-5.5',
      messages: [{ role: 'user', content: 'en iyi koşu ayakkabısı' }],
      max_tokens: 3000,
      reasoning: { effort: 'low', exclude: true },
      provider: { only: ['anthropic'], allow_fallbacks: false, data_collection: 'deny' },
      tools: [
        {
          type: 'openrouter:web_search',
          parameters: {
            engine: 'native',
            max_uses: 2,
            user_location: { type: 'approximate', country: 'TR' },
          },
        },
      ],
      stop_server_tools_when: [
        { type: 'step_count_is', step_count: 3 },
        { type: 'max_cost', max_cost_in_dollars: 0.1 },
      ],
    });
  });

  it('lets a dearer model search less, to stay within the worst case', () => {
    const body = openRouterRequest(
      { ...REQUEST, engine: 'claude-sonnet-5.5' },
      model('claude-sonnet-5.5'),
      LIMITS,
    );
    expect(JSON.stringify(body['tools'])).toContain('"max_uses":1');
    expect(body['stop_server_tools_when']).toContainEqual({ type: 'step_count_is', step_count: 2 });
  });

  it('gives Perplexity no search tool, which would add another engine, only the country', () => {
    const body = openRouterRequest(
      { ...REQUEST, engine: 'perplexity-sonar' },
      model('perplexity-sonar'),
      LIMITS,
    );
    expect(body['tools']).toBeUndefined();
    expect(body['web_search_options']).toEqual({ user_location: { country: 'TR' } });
    expect(body['provider']).toMatchObject({ only: ['perplexity'], allow_fallbacks: false });
  });

  it('does not search at all for a basic check', () => {
    const body = openRouterRequest(
      { ...REQUEST, level: 'basic' },
      model('gemini-3.8-flash'),
      LIMITS,
    );
    expect([body['tools'], body['web_search_options'], body['stop_server_tools_when']]).toEqual([
      undefined,
      undefined,
      undefined,
    ]);
  });
});

describe('reading an OpenRouter answer', () => {
  it('takes the text, its cited sources once each in order, and the cost', () => {
    expect(readOpenRouterResponse(RESPONSE)).toEqual({
      text: 'Koşu ayakkabısı seçerken Örnek Spor ve Vikipedi öne çıkıyor.',
      sources: ['https://www.ornekspor.com/kosu', 'https://tr.wikipedia.org/wiki/Koşu'],
      cost: 0.0123,
    });
  });

  it('uses explicit citations but never treats every search result as cited', () => {
    const plain = {
      choices: [
        {
          message: {
            content: [
              { type: 'text', text: 'Bir' },
              { type: 'text', text: 'İki' },
            ],
          },
        },
      ],
      citations: ['https://a.example/', 'https://b.example/'],
    };
    expect(readOpenRouterResponse(plain)).toEqual({
      text: 'Bir\n\nİki',
      sources: ['https://a.example/', 'https://b.example/'],
      cost: null,
    });
    const results = {
      choices: [{ message: { content: 'Cevap' } }],
      search_results: [{ url: 'https://c.example/' }],
      usage: { cost: -1 },
    };
    expect(readOpenRouterResponse(results)).toEqual({
      text: 'Cevap',
      sources: [],
      cost: null,
    });
  });

  it('resolves only referenced pages and recognizes citations attached to content blocks', () => {
    const search_results = [
      { url: 'https://uncited.example/' },
      { url: 'https://source.example/' },
    ];
    const cited = { choices: [{ message: { content: 'See [2] and [2].' } }], search_results };
    expect(readOpenRouterResponse(cited)?.sources).toEqual(['https://source.example/']);
    const content = [
      {
        type: 'text',
        text: 'Example',
        annotations: [
          { type: 'url_citation', url_citation: { url: 'https://block.example' } },
          { type: 'tool', url: 'https://ignored.example' },
        ],
      },
    ];
    expect(
      readOpenRouterResponse({ choices: [{ message: { content } }], search_results })?.sources,
    ).toEqual(['https://block.example']);
  });

  it('finds no answer in an error, an empty reply or something else', () => {
    for (const value of [
      null,
      'text',
      { error: { code: 502, message: 'Provider down' } },
      { choices: [] },
      { choices: [{ error: { message: 'mid-generation failure' }, message: { content: 'x' } }] },
      { choices: [{ message: { content: '  ' } }] },
      { choices: [{}] },
    ]) {
      expect(readOpenRouterResponse(value), JSON.stringify(value)).toBeNull();
    }
  });

  it('turns OpenRouter’s refusals into reasons the check understands', () => {
    expect([401, 402, 403, 408, 429, 502, 400].map(openRouterFailure)).toEqual([
      'unavailable',
      'no-balance',
      'refused',
      'timeout',
      'rate-limited',
      'unavailable',
      'error',
    ]);
  });
});

describe('OpenRouterProvider', () => {
  const signal = new AbortController().signal;

  it('offers the four AIs, with basic checks except for Perplexity, which always searches', () => {
    const provider = new OpenRouterProvider({ apiKey: 'sk-or-test' });
    expect(new Set(provider.engines.map((engine) => engine.family))).toEqual(
      new Set(['perplexity', 'openai', 'anthropic', 'google']),
    );
    expect(provider.levels['perplexity-sonar']).toEqual(['full']);
    expect(provider.levels['claude-haiku-5.5']).toEqual(['full', 'basic']);
    expect(() => new OpenRouterProvider({ apiKey: ' ' })).toThrow('OpenRouter API key');
  });

  it('asks with the key, reads the answer, and tells the operator when a call cost too much', async () => {
    const { fetcher, calls } = fakeFetch(() =>
      json({ ...RESPONSE, usage: { ...RESPONSE.usage, cost: 0.25 } }),
    );
    const overspent: [string, number][] = [];
    const provider = new OpenRouterProvider({
      apiKey: ' sk-or-test ',
      fetch: fetcher,
      onOverspend: (engine, cost) => overspent.push([engine, cost]),
    });
    const answer = await provider.ask(REQUEST, signal);
    expect(answer).toMatchObject({ ok: true, cost: 0.25 });
    expect(calls[0]?.url).toBe('https://openrouter.ai/api/v1/chat/completions');
    expect((calls[0]?.init.headers as Record<string, string>)['authorization']).toBe(
      'Bearer sk-or-test',
    );
    expect(bodyOf(calls[0]?.init)).toMatchObject({
      model: 'anthropic/claude-haiku-5.5',
      max_tokens: 2000,
    });
    expect(JSON.stringify(calls[0]?.init.body)).not.toMatch(/ornekspor|Örnek Spor/);
    expect(overspent).toEqual([['claude-haiku-5.5', 0.25]]);
  });

  it('does not reuse returned source metadata for a basic check', async () => {
    const provider = new OpenRouterProvider({
      apiKey: 'k',
      fetch: fakeFetch(() => json(RESPONSE)).fetcher,
    });
    expect(await provider.ask({ ...REQUEST, level: 'basic' }, signal)).toMatchObject({
      ok: true,
      sources: [],
    });
  });

  it('reports a failure instead of throwing, unless the person stopped the check', async () => {
    const statuses = new OpenRouterProvider({
      apiKey: 'k',
      fetch: fakeFetch(() => json({ error: { code: 402 } }, 402)).fetcher,
    });
    expect(await statuses.ask(REQUEST, signal)).toEqual({ ok: false, failure: 'no-balance' });

    const broken = new OpenRouterProvider({
      apiKey: 'k',
      fetch: () => Promise.reject(new Error('network')),
    });
    expect(await broken.ask(REQUEST, signal)).toEqual({ ok: false, failure: 'unavailable' });

    const garbled = new OpenRouterProvider({
      apiKey: 'k',
      fetch: fakeFetch(() => new Response('not json', { status: 200 })).fetcher,
    });
    expect(await garbled.ask(REQUEST, signal)).toEqual({ ok: false, failure: 'error' });

    const empty = new OpenRouterProvider({
      apiKey: 'k',
      fetch: fakeFetch(() => json({ choices: [] })).fetcher,
    });
    expect(await empty.ask(REQUEST, signal)).toEqual({ ok: false, failure: 'error' });
    expect(await empty.ask({ ...REQUEST, engine: 'unknown' }, signal)).toEqual({
      ok: false,
      failure: 'unavailable',
    });

    const slow = new OpenRouterProvider({
      apiKey: 'k',
      timeoutMs: 5,
      fetch: ((_url: string, init?: RequestInit) =>
        new Promise((_resolve, reject) => {
          if (init?.signal?.aborted === true) {
            reject(new Error('aborted'));
            return;
          }
          init?.signal?.addEventListener('abort', () => {
            reject(new Error('aborted'));
          });
        })) as typeof fetch,
    });
    expect(await slow.ask(REQUEST, signal)).toEqual({ ok: false, failure: 'timeout' });

    const stopper = new AbortController();
    stopper.abort();
    await expect(slow.ask(REQUEST, stopper.signal)).rejects.toThrow();
  });
});

import type {
  Answer,
  AnswerEngine,
  AnswerFailure,
  AnswerProvider,
  AnswerRequest,
} from '@searchunveil/core';

/**
 * Perplexity, asked through its official API with SearchUnveil's own key. Requests go to the
 * Agent API (`POST /v1/responses`, in the OpenAI Responses format), which took over from Sonar
 * Chat Completions on 27 September 2026; Sonar models are still named there.
 *
 * Only the question is sent, with the country to search from and the language to answer in:
 * never the person's site or brand. `store: false` asks Perplexity not to keep the response.
 * The field names follow the types of Perplexity's official SDK (`@perplexity-ai/perplexity_ai`
 * 0.45.0), so this needs no dependency.
 */

export const PERPLEXITY_API = 'https://api.perplexity.ai';

/** Models offered by default, cheapest first: the first is the one chosen by default. */
/**
 * The models that can be offered, cheapest first; the first is each check's standard model. The
 * plans are priced for the worst case of these, so no other model is offered until its cost is
 * checked against the plans.
 */
export const PERPLEXITY_MODELS: readonly string[] = ['sonar', 'sonar-pro'];

export interface PerplexityOptions {
  readonly apiKey: string;
  readonly models?: readonly string[];
  readonly baseUrl?: string;
  readonly fetch?: typeof fetch;
  /** Time for one answer, search included. */
  readonly timeoutMs?: number;
  readonly maxOutputTokens?: number;
}

export function perplexityEngines(models: readonly string[]): AnswerEngine[] {
  return models.map((model) => ({
    id: `perplexity-${model}`,
    label: 'Perplexity',
    family: 'perplexity',
    model,
    pricePerCall: null,
  }));
}

/** The request body for one question: the question, where to search from, nothing else. */
export function perplexityRequest(
  request: AnswerRequest,
  model: string,
  maxOutputTokens: number,
): Record<string, unknown> {
  return {
    model,
    input: request.question,
    tools: [{ type: 'web_search', user_location: { country: request.country } }],
    language_preference: request.language,
    max_output_tokens: maxOutputTokens,
    store: false,
  };
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const isText = (value: unknown): value is string => typeof value === 'string' && value !== '';
const objects = (value: unknown): Record<string, unknown>[] =>
  Array.isArray(value) ? value.filter(isObject) : [];

export interface PerplexityAnswer {
  readonly text: string;
  readonly sources: readonly string[];
  /** What Perplexity says the call cost, when it says. */
  readonly cost: number | null;
}

/**
 * Reads a response: the answer's text, and its sources in the numbered order the answer cites
 * them, which is the order of the search results. When a response has no search results, the
 * citations in the text are used, then the older top-level lists. `null` when there is no answer.
 */
export function readPerplexityResponse(value: unknown): PerplexityAnswer | null {
  if (!isObject(value) || value['status'] === 'failed' || isObject(value['error'])) return null;
  const output = objects(value['output']);
  const parts = output
    .filter((item) => item['type'] === 'message')
    .flatMap((item) => objects(item['content']))
    .filter((part) => part['type'] === 'output_text' && typeof part['text'] === 'string');
  const outputText = value['output_text'];
  const text = isText(outputText)
    ? outputText
    : parts.map((part) => String(part['text'])).join('\n\n');
  if (text.trim() === '') return null;

  const results = output
    .filter((item) => item['type'] === 'search_results')
    .flatMap((item) => objects(item['results']));
  const numbered = [...results].sort((a, b) => {
    const left = a['id'];
    const right = b['id'];
    return typeof left === 'number' && typeof right === 'number' ? left - right : 0;
  });
  let urls = numbered.map((result) => result['url']).filter(isText);
  if (urls.length === 0) {
    urls = parts
      .flatMap((part) => objects(part['annotations']).map((a) => a['url']))
      .filter(isText);
  }
  if (urls.length === 0)
    urls = (Array.isArray(value['citations']) ? value['citations'] : []).filter(isText);
  if (urls.length === 0)
    urls = objects(value['search_results'])
      .map((r) => r['url'])
      .filter(isText);

  const usage = value['usage'];
  const costs = isObject(usage) ? usage['cost'] : undefined;
  const total = isObject(costs) ? costs['total_cost'] : undefined;
  return {
    text,
    sources: [...new Set(urls)],
    cost: typeof total === 'number' && Number.isFinite(total) && total >= 0 ? total : null,
  };
}

/** What a refusal by the API means for the check. */
export function failureForStatus(status: number): AnswerFailure {
  if (status === 401 || status === 403) return 'unavailable';
  if (status === 402) return 'no-balance';
  if (status === 408 || status === 504) return 'timeout';
  if (status === 429) return 'rate-limited';
  if (status >= 500) return 'unavailable';
  return 'error';
}

export class PerplexityProvider implements AnswerProvider {
  readonly id = 'perplexity';
  readonly label = 'Perplexity';
  readonly currency = 'USD';
  readonly chargesFailedCalls = false;
  readonly engines: readonly AnswerEngine[];
  readonly #apiKey: string;
  readonly #baseUrl: string;
  readonly #fetch: typeof fetch;
  readonly #timeoutMs: number;
  readonly #maxOutputTokens: number;

  constructor(options: PerplexityOptions) {
    if (options.apiKey.trim() === '') throw new Error('A Perplexity API key is needed.');
    this.engines = perplexityEngines(options.models ?? PERPLEXITY_MODELS);
    this.#apiKey = options.apiKey.trim();
    this.#baseUrl = (options.baseUrl ?? PERPLEXITY_API).replace(/\/+$/, '');
    this.#fetch = options.fetch ?? fetch;
    this.#timeoutMs = options.timeoutMs ?? 60_000;
    this.#maxOutputTokens = options.maxOutputTokens ?? 1500;
  }

  async ask(request: AnswerRequest, signal: AbortSignal): Promise<Answer> {
    const model = this.engines.find((engine) => engine.id === request.engine)?.model;
    if (model === undefined) return { ok: false, failure: 'unavailable' };
    const timeout = AbortSignal.timeout(this.#timeoutMs);
    let response: Response;
    try {
      response = await this.#fetch(`${this.#baseUrl}/v1/responses`, {
        method: 'POST',
        headers: {
          authorization: `Bearer ${this.#apiKey}`,
          'content-type': 'application/json',
          accept: 'application/json',
        },
        body: JSON.stringify(perplexityRequest(request, model, this.#maxOutputTokens)),
        signal: AbortSignal.any([signal, timeout]),
      });
    } catch (error) {
      // When the person stops the check, the runner records the call as stopped.
      if (signal.aborted) throw error;
      return { ok: false, failure: timeout.aborted ? 'timeout' : 'unavailable' };
    }
    if (!response.ok) {
      await response.body?.cancel().catch(() => undefined);
      return { ok: false, failure: failureForStatus(response.status) };
    }
    let json: unknown;
    try {
      json = await response.json();
    } catch (error) {
      if (signal.aborted) throw error;
      return { ok: false, failure: timeout.aborted ? 'timeout' : 'error' };
    }
    const read = readPerplexityResponse(json);
    if (read === null) return { ok: false, failure: 'error' };
    return {
      ok: true,
      text: read.text,
      sources: read.sources,
      ...(read.cost === null ? {} : { cost: read.cost }),
    };
  }
}

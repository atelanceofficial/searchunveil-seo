import type {
  Answer,
  AnswerEngine,
  AnswerFailure,
  AnswerProvider,
  AnswerRequest,
  CheckLevel,
} from '@searchunveil/core';

/**
 * The four AIs, asked through OpenRouter with SearchUnveil's one key: Perplexity, OpenAI, Claude
 * and Gemini. The answers come from each company's official API; OpenRouter passes the request
 * on and bills it from one balance.
 *
 * What is measured is what each AI answers with its own web search, so:
 * - OpenAI, Claude and Gemini get OpenRouter's web search tool with the `native` engine, which
 *   runs the AI's built-in search, and each request may go only to the providers that have that
 *   search (`provider.only`, no fallbacks). Elsewhere OpenRouter would quietly search with
 *   another engine, and the answer would no longer be that AI's.
 * - Perplexity searches by itself: it gets no search tool, which would add another engine's
 *   search, only where to search from.
 *
 * Only the question is sent, with the country to search from: never the person's site or brand.
 * Providers that keep or train on data are excluded (`data_collection: deny`). The answer's
 * length, Claude's searches and the cost of the tool loop are capped, so that each call stays
 * within the worst case the plans are priced for.
 */

export const OPENROUTER_API = 'https://openrouter.ai/api/v1';

export interface OpenRouterModel {
  /** The engine's id in plans and records. */
  readonly id: string;
  /** The model's id on OpenRouter. */
  readonly model: string;
  /** The AI product: a check asks each one with one model. */
  readonly family: 'perplexity' | 'openai' | 'anthropic' | 'google';
  readonly label: string;
  /** The providers that run this AI's own web search for the model; requests go nowhere else. */
  readonly providers: readonly string[];
  /** `core`: the model always searches by itself. `tool`: it searches with its own search tool. */
  readonly search: 'core' | 'tool';
  /**
   * The most searches for one answer, where the AI takes such a limit (Claude); the provider's
   * default otherwise. A dearer model gets fewer, to stay within the worst case.
   */
  readonly maxSearches?: number;
}

/**
 * The models that can be offered, each AI's standard model first: a check starts with it, and
 * it is the only one on the free trial. The plans are priced for the worst case of these, so no
 * other model is offered until its cost is checked against the plans.
 */
export const OPENROUTER_MODELS: readonly OpenRouterModel[] = [
  {
    id: 'perplexity-sonar',
    model: 'perplexity/sonar',
    family: 'perplexity',
    label: 'Perplexity',
    providers: ['perplexity'],
    search: 'core',
  },
  {
    id: 'perplexity-sonar-pro',
    model: 'perplexity/sonar-pro',
    family: 'perplexity',
    label: 'Perplexity',
    providers: ['perplexity'],
    search: 'core',
  },
  {
    id: 'openai-gpt-6-luna',
    model: 'openai/gpt-6-luna',
    family: 'openai',
    label: 'OpenAI',
    providers: ['openai'],
    search: 'tool',
  },
  {
    id: 'openai-gpt-6.1-terra',
    model: 'openai/gpt-6.1-terra',
    family: 'openai',
    label: 'OpenAI',
    providers: ['openai'],
    search: 'tool',
  },
  {
    id: 'claude-haiku-5.5',
    model: 'anthropic/claude-haiku-5.5',
    family: 'anthropic',
    label: 'Claude',
    providers: ['anthropic'],
    search: 'tool',
  },
  {
    id: 'claude-sonnet-5.5',
    model: 'anthropic/claude-sonnet-5.5',
    family: 'anthropic',
    label: 'Claude',
    providers: ['anthropic'],
    search: 'tool',
    maxSearches: 1,
  },
  {
    id: 'gemini-3.8-flash',
    model: 'google/gemini-3.8-flash',
    family: 'google',
    label: 'Gemini',
    providers: ['google-ai-studio'],
    search: 'tool',
  },
  {
    id: 'gemini-4-hydrogen',
    model: 'google/gemini-4-hydrogen',
    family: 'google',
    label: 'Gemini',
    providers: ['google-ai-studio'],
    search: 'tool',
  },
];

export interface OpenRouterOptions {
  readonly apiKey: string;
  /** The engines to offer, by id; all of `OPENROUTER_MODELS` by default. */
  readonly models?: readonly string[];
  readonly baseUrl?: string;
  readonly fetch?: typeof fetch;
  /** Time for one answer, searches included. */
  readonly timeoutMs?: number;
  /** The most tokens an answer may use, any thinking included. */
  readonly maxTokens?: number;
  /** The most searches Claude may make for one answer; other AIs have no such setting. */
  readonly maxSearches?: number;
  /** The cost, in US dollars, at which a call's tool loop stops searching and answers. */
  readonly maxCostPerCall?: number;
  /** Told when a call cost more than `maxCostPerCall`, so the operator can look into it. */
  readonly onOverspend?: (engine: string, cost: number) => void;
}

export const DEFAULT_MAX_COST_PER_CALL = 0.1;

/** The models for the ids given, in the catalogue's order. Throws on an id not in it. */
export function openRouterModels(ids: readonly string[]): OpenRouterModel[] {
  const unknown = ids.filter((id) => !OPENROUTER_MODELS.some((model) => model.id === id));
  if (unknown.length > 0) throw new RangeError(`Not offered: ${unknown.join(', ')}`);
  return OPENROUTER_MODELS.filter((model) => ids.includes(model.id));
}

/** The request body for one question: the question and where to search from, nothing else. */
export function openRouterRequest(
  request: AnswerRequest,
  model: OpenRouterModel,
  limits: { readonly maxTokens: number; readonly maxSearches: number; readonly maxCost: number },
): Record<string, unknown> {
  const search = request.level !== 'basic';
  const body: Record<string, unknown> = {
    model: model.model,
    messages: [{ role: 'user', content: request.question }],
    max_tokens: limits.maxTokens,
    // A little thinking at most, never returned: what is measured is the answer.
    reasoning: { effort: 'low', exclude: true },
    provider: { only: [...model.providers], allow_fallbacks: false, data_collection: 'deny' },
  };
  if (search && model.search === 'core') {
    body['web_search_options'] = { user_location: { country: request.country } };
  }
  if (search && model.search === 'tool') {
    const searches = model.maxSearches ?? limits.maxSearches;
    body['tools'] = [
      {
        type: 'openrouter:web_search',
        parameters: {
          engine: 'native',
          max_uses: searches,
          user_location: { type: 'approximate', country: request.country },
        },
      },
    ];
    body['stop_server_tools_when'] = [
      { type: 'step_count_is', step_count: searches + 1 },
      { type: 'max_cost', max_cost_in_dollars: limits.maxCost },
    ];
  }
  return body;
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const isText = (value: unknown): value is string => typeof value === 'string' && value !== '';
const objects = (value: unknown): Record<string, unknown>[] =>
  Array.isArray(value) ? value.filter(isObject) : [];

export interface OpenRouterAnswer {
  readonly text: string;
  readonly sources: readonly string[];
  /** What OpenRouter charged for the call, when it says. */
  readonly cost: number | null;
}

/**
 * Reads a Chat Completions response: the answer's text, and its sources in the order the answer
 * cites them (its `url_citation` annotations), else Perplexity's numbered citations, else its
 * search results. `null` when there is no answer.
 */
export function readOpenRouterResponse(value: unknown): OpenRouterAnswer | null {
  if (!isObject(value) || isObject(value['error'])) return null;
  const choice = objects(value['choices'])[0];
  if (choice === undefined || isObject(choice['error'])) return null;
  const message = isObject(choice['message']) ? choice['message'] : {};
  const content = message['content'];
  const text =
    typeof content === 'string'
      ? content
      : objects(content)
          .map((part) => part['text'])
          .filter(isText)
          .join('\n\n');
  if (text.trim() === '') return null;

  let urls = objects(message['annotations'])
    .map((annotation) => {
      const citation = annotation['url_citation'];
      return isObject(citation) ? citation['url'] : annotation['url'];
    })
    .filter(isText);
  if (urls.length === 0) {
    urls = (Array.isArray(value['citations']) ? value['citations'] : []).filter(isText);
  }
  if (urls.length === 0) {
    urls = objects(value['search_results'])
      .map((result) => result['url'])
      .filter(isText);
  }

  const usage = value['usage'];
  const cost = isObject(usage) ? usage['cost'] : undefined;
  return {
    text,
    sources: [...new Set(urls)],
    cost: typeof cost === 'number' && Number.isFinite(cost) && cost >= 0 ? cost : null,
  };
}

/** What a refusal by OpenRouter means for the check. */
export function openRouterFailure(status: number): AnswerFailure {
  if (status === 401) return 'unavailable';
  // 403: the input was flagged by a model's moderation.
  if (status === 403) return 'refused';
  if (status === 402) return 'no-balance';
  if (status === 408 || status === 504) return 'timeout';
  if (status === 429) return 'rate-limited';
  if (status >= 500) return 'unavailable';
  return 'error';
}

export class OpenRouterProvider implements AnswerProvider {
  readonly id = 'openrouter';
  readonly label = 'OpenRouter';
  readonly currency = 'USD';
  readonly chargesFailedCalls = false;
  readonly engines: readonly AnswerEngine[];
  /** The levels each engine answers at: Perplexity always searches, so it has no basic check. */
  readonly levels: Readonly<Record<string, readonly CheckLevel[]>>;
  readonly #models: ReadonlyMap<string, OpenRouterModel>;
  readonly #apiKey: string;
  readonly #baseUrl: string;
  readonly #fetch: typeof fetch;
  readonly #timeoutMs: number;
  readonly #limits: { maxTokens: number; maxSearches: number; maxCost: number };
  readonly #onOverspend: (engine: string, cost: number) => void;

  constructor(options: OpenRouterOptions) {
    if (options.apiKey.trim() === '') throw new Error('An OpenRouter API key is needed.');
    const models = openRouterModels(options.models ?? OPENROUTER_MODELS.map((model) => model.id));
    this.#models = new Map(models.map((model) => [model.id, model]));
    this.engines = models.map((model) => ({
      id: model.id,
      label: model.label,
      family: model.family,
      model: model.model,
      pricePerCall: null,
    }));
    this.levels = Object.fromEntries(
      models.map((model) => [model.id, model.search === 'core' ? ['full'] : ['full', 'basic']]),
    );
    this.#apiKey = options.apiKey.trim();
    this.#baseUrl = (options.baseUrl ?? OPENROUTER_API).replace(/\/+$/, '');
    this.#fetch = options.fetch ?? fetch;
    this.#timeoutMs = options.timeoutMs ?? 90_000;
    this.#limits = {
      maxTokens: options.maxTokens ?? 2000,
      maxSearches: options.maxSearches ?? 2,
      maxCost: options.maxCostPerCall ?? DEFAULT_MAX_COST_PER_CALL,
    };
    this.#onOverspend =
      options.onOverspend ??
      ((engine, cost) => {
        process.stderr.write(
          `OpenRouter: a call to ${engine} cost $${cost.toFixed(4)}, more than the cap of $${this.#limits.maxCost.toFixed(2)}.\n`,
        );
      });
  }

  async ask(request: AnswerRequest, signal: AbortSignal): Promise<Answer> {
    const model = this.#models.get(request.engine);
    if (model === undefined) return { ok: false, failure: 'unavailable' };
    const timeout = AbortSignal.timeout(this.#timeoutMs);
    let response: Response;
    try {
      response = await this.#fetch(`${this.#baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          authorization: `Bearer ${this.#apiKey}`,
          'content-type': 'application/json',
          accept: 'application/json',
          'x-title': 'SearchUnveil',
        },
        body: JSON.stringify(openRouterRequest(request, model, this.#limits)),
        signal: AbortSignal.any([signal, timeout]),
      });
    } catch (error) {
      // When the person stops the check, the runner records the call as stopped.
      if (signal.aborted) throw error;
      return { ok: false, failure: timeout.aborted ? 'timeout' : 'unavailable' };
    }
    if (!response.ok) {
      await response.body?.cancel().catch(() => undefined);
      return { ok: false, failure: openRouterFailure(response.status) };
    }
    let json: unknown;
    try {
      json = await response.json();
    } catch (error) {
      if (signal.aborted) throw error;
      return { ok: false, failure: timeout.aborted ? 'timeout' : 'error' };
    }
    const read = readOpenRouterResponse(json);
    if (read === null) return { ok: false, failure: 'error' };
    if (read.cost !== null && read.cost > this.#limits.maxCost) {
      this.#onOverspend(model.id, read.cost);
    }
    return {
      ok: true,
      text: read.text,
      sources: read.sources,
      ...(read.cost === null ? {} : { cost: read.cost }),
    };
  }
}

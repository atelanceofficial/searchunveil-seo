import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import {
  DEFAULT_PRICING,
  resolvePricing,
  type AnswerProvider,
  type CheckLevel,
} from '@searchunveil/core';
import { MemoryAnswerCache } from './memory-cache.ts';
import { DEFAULT_MAX_COST_PER_CALL, OPENROUTER_MODELS, OpenRouterProvider } from './openrouter.ts';
import { PERPLEXITY_MODELS, PerplexityProvider } from './perplexity.ts';
import {
  combineProviders,
  DEFAULT_VISIBILITY_LIMITS,
  VisibilityService,
  type VisibilityLimits,
} from './service.ts';
import { NO_STORE_KEY, storeCipherFrom } from './store-cipher.ts';
import { FileStore } from './store.ts';

/**
 * The AI visibility check's settings, read from the environment. API keys live only there:
 * never in the browser, the skill or the repository.
 *
 *   OPENROUTER_API_KEY                  turns on the four AIs (Perplexity, OpenAI, Claude, Gemini)
 *                                       through OpenRouter, with one key
 *   OPENROUTER_MODELS                   engines offered, from OPENROUTER_MODELS (all by default)
 *   OPENROUTER_MAX_COST_PER_CALL        the cost, in dollars, at which a call stops searching (0.10)
 *   PERPLEXITY_API_KEY                  Perplexity alone, directly; used only without OpenRouter
 *   PERPLEXITY_MODELS                   models offered, cheapest first: sonar, sonar-pro or both
 *   OPENAI_API_KEY, ANTHROPIC_API_KEY,
 *   GEMINI_API_KEY                      not used: these AIs are asked through OpenRouter
 *   AI_CALLS_DISABLED=1                 the emergency switch: no AI service is called
 *   VISIBILITY_STORE_FILE               subscribers and usage (data/visibility-store.json)
 *   VISIBILITY_STORE_KEY                the key that encrypts that file; without it the check stays
 *                                       off (store-cipher.ts lists the settings around it)
 *   PRICING_FILE                        a JSON file of plan, trial and quota overrides
 *   VISIBILITY_GLOBAL_DAILY_CALLS       calls the server may make a day (2000)
 *   VISIBILITY_MAX_CALLS_PER_CHECK      the most AI calls one check may make (100)
 *   VISIBILITY_TRIAL_DAILY_QUESTIONS    free-trial questions all trials may use a day (100)
 *   VISIBILITY_CONCURRENCY              calls a check makes at once (4)
 */

export type Environment = Readonly<Record<string, string | undefined>>;

export interface VisibilitySetup {
  /** `null` when no provider key is set: the endpoints then answer 503. */
  readonly service: VisibilityService | null;
  /** What to tell the operator at start-up. Never a key. */
  readonly notes: readonly string[];
}

const NEXT_PROVIDERS = ['OPENAI_API_KEY', 'ANTHROPIC_API_KEY', 'GEMINI_API_KEY'] as const;

export const isSwitchedOn = (value: string | undefined) =>
  /^(1|true|yes|on)$/i.test((value ?? '').trim());

function whole(env: Environment, name: string, fallback: number): number {
  const value = env[name];
  if (value === undefined || value.trim() === '') return fallback;
  const number = Number(value);
  if (!Number.isInteger(number) || number < 1) {
    throw new Error(`${name} must be a whole number, 1 or more.`);
  }
  return number;
}

function dollars(env: Environment, name: string, fallback: number): number {
  const value = env[name];
  if (value === undefined || value.trim() === '') return fallback;
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) {
    throw new Error(`${name} must be an amount in dollars, more than 0.`);
  }
  return number;
}

function list(value: string | undefined): string[] | null {
  const items = (value ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item !== '');
  return items.length === 0 ? null : items;
}

export async function visibilityFromEnv(
  env: Environment,
  options: { readonly fetch?: typeof fetch; readonly now?: () => Date; readonly cwd?: string } = {},
): Promise<VisibilitySetup> {
  const notes: string[] = [];
  const providers: AnswerProvider[] = [];
  const levels: Record<string, readonly CheckLevel[]> = {};
  const openRouterKey = env['OPENROUTER_API_KEY']?.trim() ?? '';
  const perplexityKey = env['PERPLEXITY_API_KEY']?.trim() ?? '';
  if (openRouterKey !== '') {
    const ids = list(env['OPENROUTER_MODELS']) ?? OPENROUTER_MODELS.map((model) => model.id);
    // The plans are priced for the worst case of the catalogue's models: no other can be offered.
    const unpriced = ids.filter((id) => !OPENROUTER_MODELS.some((model) => model.id === id));
    if (unpriced.length > 0) {
      throw new Error(
        `OPENROUTER_MODELS: ${unpriced.join(', ')} can't be offered. The plans are priced for the worst case of ${OPENROUTER_MODELS.map((model) => model.id).join(', ')}; another model needs its cost checked against the plans first.`,
      );
    }
    const openRouter = new OpenRouterProvider({
      apiKey: openRouterKey,
      models: ids,
      maxCostPerCall: dollars(env, 'OPENROUTER_MAX_COST_PER_CALL', DEFAULT_MAX_COST_PER_CALL),
      ...(options.fetch === undefined ? {} : { fetch: options.fetch }),
    });
    providers.push(openRouter);
    Object.assign(levels, openRouter.levels);
    if (perplexityKey !== '') {
      notes.push(
        'PERPLEXITY_API_KEY is set, but OpenRouter asks Perplexity too: the direct key is used only without OPENROUTER_API_KEY.',
      );
    }
  } else if (perplexityKey !== '') {
    const models = list(env['PERPLEXITY_MODELS']) ?? PERPLEXITY_MODELS;
    // The plans are priced for the worst case of the models below: no other can be offered.
    const unpriced = models.filter((model) => !PERPLEXITY_MODELS.includes(model));
    if (unpriced.length > 0) {
      throw new Error(
        `PERPLEXITY_MODELS: ${unpriced.join(', ')} can't be offered. The plans are priced for the worst case of ${PERPLEXITY_MODELS.join(' and ')}; another model needs its cost checked against the plans first.`,
      );
    }
    const perplexity = new PerplexityProvider({
      apiKey: perplexityKey,
      models,
      ...(options.fetch === undefined ? {} : { fetch: options.fetch }),
    });
    providers.push(perplexity);
    for (const engine of perplexity.engines) levels[engine.id] = ['full'];
  }
  if ((env['VISIBILITY_SUBSCRIBER_DAILY_CALLS'] ?? '').trim() !== '') {
    notes.push(
      'VISIBILITY_SUBSCRIBER_DAILY_CALLS is no longer used: each plan sets its fair-use limit of questions a day in the pricing (dailyQuestions).',
    );
  }
  for (const name of NEXT_PROVIDERS) {
    if ((env[name] ?? '').trim() !== '')
      notes.push(`${name} is set, but not used: this AI is asked through OpenRouter.`);
  }
  if (providers.length === 0) {
    return {
      service: null,
      notes: [...notes, 'AI visibility checks are off: no provider key is set.'],
    };
  }

  const cipher = storeCipherFrom(env);
  if (cipher === undefined) {
    return { service: null, notes: [...notes, `AI visibility checks are off: ${NO_STORE_KEY}`] };
  }
  if (cipher === null) {
    notes.push(
      'VISIBILITY_STORE_PLAIN is on: subscribers are kept readable, for development only.',
    );
  }

  const pricingFile = env['PRICING_FILE'];
  const pricing =
    pricingFile === undefined || pricingFile.trim() === ''
      ? DEFAULT_PRICING
      : resolvePricing(JSON.parse(await readFile(pricingFile, 'utf8')) as unknown);
  const storePath = resolve(
    options.cwd ?? process.cwd(),
    env['VISIBILITY_STORE_FILE'] ?? 'data/visibility-store.json',
  );
  const limits: VisibilityLimits = {
    globalDailyCalls: whole(
      env,
      'VISIBILITY_GLOBAL_DAILY_CALLS',
      DEFAULT_VISIBILITY_LIMITS.globalDailyCalls,
    ),
    maxCallsPerCheck: whole(
      env,
      'VISIBILITY_MAX_CALLS_PER_CHECK',
      DEFAULT_VISIBILITY_LIMITS.maxCallsPerCheck,
    ),
    trialDailyQuestions: whole(
      env,
      'VISIBILITY_TRIAL_DAILY_QUESTIONS',
      DEFAULT_VISIBILITY_LIMITS.trialDailyQuestions,
    ),
    concurrency: whole(env, 'VISIBILITY_CONCURRENCY', DEFAULT_VISIBILITY_LIMITS.concurrency),
  };
  const provider = combineProviders(providers);
  const service = new VisibilityService({
    provider,
    levels,
    store: await FileStore.open(storePath, options.now, cipher),
    cache: new MemoryAnswerCache(),
    pricing,
    limits,
    paused: () => isSwitchedOn(env['AI_CALLS_DISABLED']),
    ...(options.now === undefined ? {} : { now: options.now }),
  });
  notes.push(
    `AI visibility checks are on: ${String(provider.engines.length)} engines; subscribers in ${storePath}.`,
  );
  if (isSwitchedOn(env['AI_CALLS_DISABLED']))
    notes.push('AI_CALLS_DISABLED is on: no AI service will be called.');
  return { service, notes };
}
